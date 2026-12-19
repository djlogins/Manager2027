import { createMatchPreparation, getFormationPositionSlots, validateMatchPreparation } from "./match-preparation.js";

const FIELD = Object.freeze({ width: 1000, height: 640 });
const ROLE_X = Object.freeze({ GOL: 70, DEF: 235, MEI: 440, ATA: 665 });
const MAX_EVENTS = 40;

function role(position) {
  const code = String(position ?? "").toUpperCase();
  if (code === "GOL") return "GOL";
  if (["ZAG", "LE", "LD"].includes(code)) return "DEF";
  if (["VOL", "MC", "MEI"].includes(code)) return "MEI";
  return "ATA";
}
function lanePositions(count) {
  if (count <= 1) return [FIELD.height / 2];
  const margin = count >= 5 ? 112 : 145;
  return Array.from({ length: count }, (_, index) => margin + (FIELD.height - margin * 2) * index / (count - 1));
}
function buildTeam(team, preparation, side) {
  if (!team?.id || !Array.isArray(team.players)) throw new Error("Cada equipe precisa de identificação e elenco.");
  const prep = createMatchPreparation({ players: team.players, formation: preparation?.formation ?? "4-3-3", playerIds: preparation?.playerIds, tactics: preparation?.tactics });
  const validation = validateMatchPreparation(prep, team.players);
  if (!validation.ok) throw new Error("Elenco insuficiente para montar os 11 titulares: " + validation.message);
  const positions = getFormationPositionSlots(prep.formation);
  const roleCounts = {};
  positions.forEach(position => { const key = role(position); roleCounts[key] = (roleCounts[key] ?? 0) + 1; });
  const roleIndexes = {};
  const direction = side === "home" ? 1 : -1;
  const players = validation.players.map((player, index) => {
    const key = role(positions[index]), lane = roleIndexes[key] ?? 0;
    roleIndexes[key] = lane + 1;
    const y = lanePositions(roleCounts[key])[lane];
    const x = side === "home" ? ROLE_X[key] : FIELD.width - ROLE_X[key];
    return {
      id: String(player.id),
      name: player.shirtName || player.popularName || player.displayName || player.name || player.fullName || "Jogador",
      shirtNumber: player.shirtNumber ?? null,
      position: String(player.position ?? positions[index]),
      overall: Number.isFinite(Number(player.overall)) ? Number(player.overall) : 60,
      side, role: key, x, y, targetX: x, targetY: y, baseX: x, baseY: y, direction
    };
  });
  return { id: String(team.id), name: String(team.name ?? team.id), side, direction, formation: prep.formation, tactics: { ...prep.tactics }, players };
}
function cloneState(state) {
  return { ...state, ball: { ...state.ball }, teams: state.teams.map(team => ({ ...team, tactics: { ...team.tactics }, players: team.players.map(player => ({ ...player })) })), events: state.events.map(event => ({ ...event })) };
}

export function createLiveMatch({ match, homeTeam, awayTeam, homePreparation = null, awayPreparation = null, seed = 2027 } = {}) {
  if (!match?.id || !homeTeam?.id || !awayTeam?.id || homeTeam.id === awayTeam.id) throw new Error("Partida inválida: informe dois clubes diferentes e um identificador.");
  const home = buildTeam(homeTeam, homePreparation, "home"), away = buildTeam(awayTeam, awayPreparation, "away");
  const kickoffPlayer = home.players.find(player => player.role === "MEI") ?? home.players[0];
  let state = {
    matchId: String(match.id), status: "playing", elapsedSeconds: 0, minute: 0, paused: false,
    possession: home.id, ball: { x: kickoffPlayer.x, y: kickoffPlayer.y, ownerId: kickoffPlayer.id },
    teams: [home, away],
    events: [{ minute: 0, type: "kickoff", teamId: home.id, description: "Bola rolando! " + home.name + " começa com a posse." }]
  };
  let randomSeed = Number(seed) >>> 0, actionCount = 0, nextActionAt = 3.5;
  function random() { randomSeed = (randomSeed * 1664525 + 1013904223) >>> 0; return randomSeed / 4294967296; }
  function findPlayer(id) {
    for (const team of state.teams) { const player = team.players.find(item => item.id === id); if (player) return { player, team }; }
    return null;
  }
  function chooseNextOwner(team, current) {
    const candidates = team.players.filter(player => player.id !== current.id);
    candidates.sort((a, b) => {
      const aProgress = (a.x - current.x) * team.direction, bProgress = (b.x - current.x) * team.direction;
      const aDistance = Math.hypot(a.x - state.ball.x, a.y - state.ball.y), bDistance = Math.hypot(b.x - state.ball.x, b.y - state.ball.y);
      return (bProgress * 0.55 - bDistance * 0.15) - (aProgress * 0.55 - aDistance * 0.15);
    });
    return candidates[0] ?? current;
  }
  function addEvent(type, team, player, description) {
    state.events.push({ minute: state.minute, type, teamId: team.id, playerId: player.id, description });
    if (state.events.length > MAX_EVENTS) state.events.shift();
  }
  function nearestOpponent(team, x = state.ball.x, y = state.ball.y) {
    const opponent = state.teams.find(item => item.id !== team.id);
    if (!opponent) return null;
    return opponent.players.reduce((best, player) =>
      Math.hypot(player.x - x, player.y - y) < Math.hypot(best.x - x, best.y - y) ? player : best
    , opponent.players[0]);
  }
  function goalkeeper(team) {
    return team.players.find(player => player.role === "GOL") ?? team.players[0];
  }
  function performBallAction() {
    const current = findPlayer(state.ball.ownerId);
    if (!current) return;
    actionCount += 1;
    const carrier = current.player, team = current.team;
    const opponent = state.teams.find(item => item.id !== team.id);
    const pressure = nearestOpponent(team);
    const pressureDistance = pressure ? Math.hypot(pressure.x - carrier.x, pressure.y - carrier.y) : 999;
    const goalDistance = team.direction > 0 ? 950 - state.ball.x : state.ball.x - 50;
    const shotChance = Math.max(0.04, Math.min(0.46, 0.07 + (260 - goalDistance) / 260 * 0.34 + (carrier.overall - 60) * 0.003));
    if (goalDistance < 260 && random() < shotChance) {
      const keeper = goalkeeper(opponent);
      const onTargetChance = Math.max(0.28, Math.min(0.82, 0.48 + (carrier.overall - 65) * 0.006 - goalDistance * 0.00045));
      addEvent("shot", team, carrier, carrier.name + " finaliza em direção ao gol!");
      if (random() < onTargetChance) {
        state.ball.ownerId = keeper.id;
        state.possession = opponent.id;
        addEvent("save", opponent, keeper, keeper.name + " defende a finalização!");
      } else {
        state.ball.ownerId = keeper.id;
        state.possession = opponent.id;
        addEvent("miss", opponent, keeper, "A finalização de " + carrier.name + " vai para fora.");
      }
      nextActionAt += 3.4 + random() * 2.4;
      return;
    }
    if (pressure && pressureDistance < 105 && random() < 0.48) {
      const dribbleChance = Math.max(0.2, Math.min(0.82, 0.48 + (carrier.overall - pressure.overall) * 0.009));
      if (random() < dribbleChance) {
        state.ball.x = Math.max(35, Math.min(FIELD.width - 35, carrier.x + team.direction * 48));
        addEvent("dribble", team, carrier, carrier.name + " dribla o marcador e avança.");
      } else {
        state.ball.ownerId = pressure.id;
        state.possession = opponent.id;
        addEvent("tackle", opponent, pressure, pressure.name + " desarma " + carrier.name + ".");
      }
      nextActionAt += 2.8 + random() * 2.1;
      return;
    }
    const next = chooseNextOwner(team, carrier);
    const receiverPressure = nearestOpponent(team, next.x, next.y);
    const interceptionChance = Math.max(0.06, Math.min(0.34, 0.1 + (receiverPressure ? (125 - Math.hypot(receiverPressure.x - next.x, receiverPressure.y - next.y)) / 500 : 0)));
    if (random() < interceptionChance) {
      state.ball.ownerId = pressure?.id ?? goalkeeper(opponent).id;
      state.possession = opponent.id;
      addEvent("turnover", opponent, findPlayer(state.ball.ownerId).player, findPlayer(state.ball.ownerId).player.name + " intercepta o passe para " + next.name + ".");
    } else {
      state.ball.ownerId = next.id;
      state.possession = team.id;
      addEvent("pass", team, next, carrier.name + " toca para " + next.name + ".");
    }
    nextActionAt += 3.0 + random() * 2.4;
  }
  function updateTargets() {
    const owner = findPlayer(state.ball.ownerId);
    if (!owner) return;
    const carrier = owner.player, teamWithBall = owner.team;
    for (const team of state.teams) for (const player of team.players) {
      let targetX = player.baseX, targetY = player.baseY;
      if (player.id === carrier.id) {
        targetX = Math.max(45, Math.min(FIELD.width - 45, carrier.x + team.direction * 72));
        targetY = Math.max(65, Math.min(FIELD.height - 65, carrier.y + (FIELD.height / 2 - carrier.y) * 0.12));
      } else if (team.id === teamWithBall.id) {
        const support = player.role === "ATA" ? 0.24 : player.role === "MEI" ? 0.17 : 0.08;
        targetX += (state.ball.x - FIELD.width / 2) * support * team.direction;
        targetY += (state.ball.y - FIELD.height / 2) * support;
      } else {
        const distanceToBall = Math.hypot(player.x - state.ball.x, player.y - state.ball.y);
        if (distanceToBall < 310) {
          const pressure = player.role === "DEF" || player.role === "MEI" ? 0.36 : 0.25;
          targetX += (state.ball.x - player.x) * pressure;
          targetY += (state.ball.y - player.y) * pressure;
        } else {
          const nearestAttacker = teamWithBall.players
            .filter(attacker => attacker.id !== carrier.id)
            .reduce((best, attacker) =>
              Math.hypot(attacker.x - player.x, attacker.y - player.y) < Math.hypot(best.x - player.x, best.y - player.y) ? attacker : best
            , teamWithBall.players[0]);
          if (nearestAttacker) {
            targetX += (nearestAttacker.x - player.x) * 0.08;
            targetY += (nearestAttacker.y - player.y) * 0.08;
          }
        }
      }
      player.targetX = Math.max(35, Math.min(FIELD.width - 35, targetX));
      player.targetY = Math.max(45, Math.min(FIELD.height - 45, targetY));
    }
  }
  function movePlayers(delta) {
    const smoothing = Math.min(1, delta * 1.8);
    for (const team of state.teams) for (const player of team.players) {
      player.x += (player.targetX - player.x) * smoothing;
      player.y += (player.targetY - player.y) * smoothing;
    }
    const owner = findPlayer(state.ball.ownerId)?.player;
    if (owner) { state.ball.x = owner.x; state.ball.y = owner.y; }
  }
  function advance(deltaSeconds = 0.25) {
    const delta = Number(deltaSeconds);
    if (!Number.isFinite(delta) || delta < 0) throw new Error("O avanço do relógio precisa ser um número não negativo.");
    if (state.status !== "playing" || state.paused || delta === 0) return getState();
    let remaining = Math.min(delta, 90);
    while (remaining > 0 && state.status === "playing") {
      const untilAction = Math.max(0.01, nextActionAt - state.elapsedSeconds);
      const step = Math.min(0.25, remaining, untilAction, 90 - state.elapsedSeconds);
      if (step <= 0) break;
      state.elapsedSeconds += step;
      remaining -= step;
      state.minute = Math.min(90, Math.floor(state.elapsedSeconds));
      if (state.elapsedSeconds + 1e-9 >= nextActionAt) performBallAction();
      updateTargets();
      movePlayers(step);
      if (state.elapsedSeconds >= 90) {
        state.status = "finished"; state.minute = 90;
        state.events.push({ minute: 90, type: "full-time", teamId: null, description: "Fim do tempo regulamentar." });
      }
    }
    return getState();
  }
  function getState() { return cloneState(state); }
  function setPaused(paused) { state.paused = Boolean(paused); return getState(); }
  return Object.freeze({ advance, getState, setPaused });
}
export const LIVE_MATCH_FIELD = FIELD;
