const clamp = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const clone = value => JSON.parse(JSON.stringify(value));

export function getMoraleLabel(value) {
  const score = clamp(value);
  if (score >= 90) return { key: "excellent", label: "Excelente", tone: "success" };
  if (score >= 75) return { key: "good", label: "Boa", tone: "success" };
  if (score >= 55) return { key: "neutral", label: "Neutra", tone: "neutral" };
  if (score >= 35) return { key: "low", label: "Baixa", tone: "warning" };
  if (score >= 15) return { key: "very-low", label: "Muito baixa", tone: "warning" };
  return { key: "critical", label: "Crítica", tone: "danger" };
}

export function createCareerPlayerMorale({ career, storage } = {}) {
  if (!career?.id || typeof storage?.get !== "function" || typeof storage?.save !== "function") {
    throw new TypeError("Carreira e armazenamento são obrigatórios para a moral dos atletas.");
  }
  let current = clone(career);
  const read = () => { current = clone(storage.get(current.id) ?? current); return current; };
  const all = () => {
    const state = read().playerMorale;
    return state && typeof state === "object" ? state : {};
  };
  const get = (playerId, player = null) => {
    const entry = all()[playerId];
    if (Number.isFinite(entry?.value)) return clamp(entry.value);
    const base = Number.isFinite(Number(player?.morale)) ? Number(player.morale) : 70;
    return clamp(base);
  };
  function adjust({ playerId, delta, reason = "Atualização de moral", date = null } = {}) {
    if (!playerId || !Number.isFinite(delta) || (date !== null && !validDate(date))) return { ok: false, reason: "invalid-adjustment" };
    const latest = read(), state = clone(latest.playerMorale && typeof latest.playerMorale === "object" ? latest.playerMorale : {});
    const previous = Number.isFinite(state[playerId]?.value) ? clamp(state[playerId].value) : 70;
    const next = clamp(previous + delta);
    const history = Array.isArray(state[playerId]?.history) ? state[playerId].history.slice(-19) : [];
    state[playerId] = { value: next, lastReason: reason, lastUpdatedAt: date, history: [...history, { date, delta: next - previous, reason, value: next }] };
    const saved = storage.save({ ...latest, playerMorale: state, updatedAt: new Date().toISOString() });
    if (!saved.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, playerId, previous, value: next, change: next - previous, level: getMoraleLabel(next), career: clone(current) };
  }
  function recordParticipation({ playerId, minutes = 0, rating = null, date } = {}) {
    if (!playerId || !validDate(date) || !Number.isFinite(minutes) || minutes < 0) return { ok: false, reason: "invalid-participation" };
    let delta = minutes >= 60 ? 3 : minutes >= 20 ? 1 : minutes > 0 ? 0 : -2;
    if (Number.isFinite(rating)) delta += rating >= 8 ? 2 : rating <= 5 ? -2 : 0;
    return adjust({ playerId, delta, reason: minutes > 0 ? "Participação em partida" : "Ficou sem minutos em campo", date });
  }
  function recordContractReaction({ playerId, reaction, date } = {}) {
    const deltas = { accepted: 5, counteroffer: 1, refused: -3, dissatisfied: -7, angry: -12, no-renewal: -5, resumed: 4 };
    if (!(reaction in deltas)) return { ok: false, reason: "invalid-reaction" };
    return adjust({ playerId, delta: deltas[reaction], reason: "Negociação contratual: " + reaction, date });
  }
  function recordMatch({ matchId, date, players = [] } = {}) {
    if (!matchId || !validDate(date) || !Array.isArray(players)) return { ok: false, reason: "invalid-match" };
    const latest = read(), processed = Array.isArray(latest.playerMoraleProcessedMatchIds) ? latest.playerMoraleProcessedMatchIds : [];
    if (processed.includes(matchId)) return { ok: true, alreadyProcessed: true, career: clone(latest) };
    const state = clone(latest.playerMorale && typeof latest.playerMorale === "object" ? latest.playerMorale : {});
    for (const item of players) {
      if (!item?.playerId || !Number.isFinite(item.minutes)) continue;
      const previous = Number.isFinite(state[item.playerId]?.value) ? clamp(state[item.playerId].value) : 70;
      let delta = item.minutes >= 60 ? 3 : item.minutes >= 20 ? 1 : item.minutes > 0 ? 0 : -2;
      if (Number.isFinite(item.rating)) delta += item.rating >= 8 ? 2 : item.rating <= 5 ? -2 : 0;
      const value = clamp(previous + delta), history = Array.isArray(state[item.playerId]?.history) ? state[item.playerId].history.slice(-19) : [];
      state[item.playerId] = { value, lastReason: item.minutes > 0 ? "Participação em partida" : "Ficou sem minutos em campo", lastUpdatedAt: date, history: [...history, { date, delta: value - previous, reason: item.minutes > 0 ? "Participação em partida" : "Ficou sem minutos em campo", value }] };
    }
    const saved = storage.save({ ...latest, playerMorale: state, playerMoraleProcessedMatchIds: [...processed, matchId], updatedAt: new Date().toISOString() });
    if (!saved.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, career: clone(current), playersUpdated: players.length };
  }
  function getProfile(playerId, player = null) {
    const state = all(), entry = state[playerId] ?? {};
    const value = get(playerId, player);
    return { value, ...getMoraleLabel(value), lastReason: entry.lastReason ?? null, lastUpdatedAt: entry.lastUpdatedAt ?? null, history: clone(entry.history ?? []) };
  }
  return Object.freeze({ get, getProfile, adjust, recordParticipation, recordMatch, recordContractReaction, getAll: () => clone(all()) });
}

test("moral é atualizada em lote após a partida e o processamento é idempotente",()=>{const x=fixture();const first=x.engine.recordMatch({matchId:"match-1",date:"2027-01-02",players:[{playerId:"starter",minutes:90,rating:8.2},{playerId:"unused",minutes:0,rating:null}]});assert.equal(first.ok,true);assert.equal(x.engine.get("starter"),75);assert.equal(x.engine.get("unused"),68);const again=x.engine.recordMatch({matchId:"match-1",date:"2027-01-02",players:[{playerId:"starter",minutes:90,rating:8.2}]});assert.equal(again.alreadyProcessed,true);assert.equal(x.engine.get("starter"),75);});

test("prazo curto de contrato e salário abaixo da expectativa reduzem a moral gradualmente",()=>{const x=fixture();const first=x.engine.evaluateContext({date:"2027-01-01",players:[{playerId:"p1",contract:{endDate:"2027-05-01",monthlyWage:5000},player:{expectedMonthlyWage:10000},hasPendingOffer:false}]});assert.equal(first.ok,true);assert.equal(x.engine.get("p1"),68);const second=x.engine.evaluateContext({date:"2027-01-05",players:[{playerId:"p1",contract:{endDate:"2027-05-01",monthlyWage:5000},player:{expectedMonthlyWage:10000},hasPendingOffer:false}]});assert.equal(second.changed,false);assert.equal(x.engine.get("p1"),68);});

test("moral altera discretamente a força efetiva do atleta sem modificar o cadastro original",()=>{const player={id:"p1",overall:80};const low=applyPlayerMorale(player,20),high=applyPlayerMorale(player,100);assert.ok(low.overall<player.overall);assert.ok(high.overall>player.overall);assert.equal(player.overall,80);});
