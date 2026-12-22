const clamp = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const clone = value => JSON.parse(JSON.stringify(value));

export function applyPlayerMorale(player, value) {
  if (!player || typeof player !== "object") return player;
  const score = clamp(value), base = Number.isFinite(Number(player.overall)) ? Number(player.overall) : 60;
  return { ...player, morale: score, overall: Math.max(1, Math.min(99, Math.round(base + (score - 70) * 0.08))) };
}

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
    const deltas = { accepted: 5, counteroffer: 1, refused: -3, dissatisfied: -7, angry: -12, "no-renewal": -5, resumed: 4 };
    if (!(reaction in deltas)) return { ok: false, reason: "invalid-reaction" };
    return adjust({ playerId, delta: deltas[reaction], reason: "Negociação contratual: " + reaction, date });
  }
  function evaluateContext({ date, players = [] } = {}) {
    if (!validDate(date) || !Array.isArray(players)) return { ok: false, reason: "invalid-context" };
    const latest = read(), state = clone(latest.playerMorale && typeof latest.playerMorale === "object" ? latest.playerMorale : {});
    const checked = clone(latest.playerMoraleContextDates && typeof latest.playerMoraleContextDates === "object" ? latest.playerMoraleContextDates : {});
    let changed = false, checkedChanged = false;
    for (const item of players) {
      if (!item?.playerId) continue;
      const previousDate = checked[item.playerId];
      if (validDate(previousDate) && (Date.parse(date + "T00:00:00Z") - Date.parse(previousDate + "T00:00:00Z")) < 7 * 86400000) continue;
      checked[item.playerId] = date;
      checkedChanged = true;
      let delta = 0;
      const endDate = item.contract?.endDate;
      if (validDate(endDate) && endDate >= date && (Date.parse(endDate + "T00:00:00Z") - Date.parse(date + "T00:00:00Z")) <= 183 * 86400000 && !item.hasPendingOffer) delta -= 1;
      const expectedWage = Number(item.player?.expectedMonthlyWage ?? item.player?.wageExpectation ?? item.contract?.expectedMonthlyWage);
      if (Number.isFinite(expectedWage) && expectedWage > 0 && Number(item.contract?.monthlyWage) < expectedWage * 0.85) delta -= 1;
      if (item.player?.expectedRole && item.player?.squadRole && item.player.expectedRole !== item.player.squadRole) delta -= 1;
      if (!delta) continue;
      const previous = Number.isFinite(state[item.playerId]?.value) ? clamp(state[item.playerId].value) : 70;
      const value = clamp(previous + delta), history = Array.isArray(state[item.playerId]?.history) ? state[item.playerId].history.slice(-19) : [];
      state[item.playerId] = { value, lastReason: "Situação contratual e expectativas", lastUpdatedAt: date, history: [...history, { date, delta: value - previous, reason: "Situação contratual e expectativas", value }] };
      changed = true;
    }
    if (!changed && !checkedChanged) return { ok: true, changed: false, career: clone(latest) };
    const saved = storage.save({ ...latest, playerMorale: state, playerMoraleContextDates: checked, updatedAt: new Date().toISOString() });
    if (!saved.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, changed, career: clone(current) };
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
      if (item.teamOutcome === "win") delta += 2; else if (item.teamOutcome === "draw") delta += 1; else if (item.teamOutcome === "loss") delta -= 2;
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
  return Object.freeze({ get, getProfile, adjust, recordParticipation, recordMatch, evaluateContext, recordContractReaction, getAll: () => clone(all()) });
}
