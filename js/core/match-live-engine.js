import { createMatchPreparation, getFormationPositionSlots, getMatchPreparationFormations, validateMatchPreparation } from "./match-preparation.js";
import { createPlayerPerformance, recordPlayerPerformanceEvent } from "./player-match-ratings.js";
import { attachMatchAttributes, matchAttribute, matchAttributeAverage } from "./match-player-attributes.js";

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
function attackingRoleFactor(position) {
  const code = String(position ?? "").toUpperCase();
  if (["ATA", "CA", "ST", "PE", "PD", "RW", "LW"].includes(code)) return 1.18;
  if (["VOL", "MC", "MEI", "CAM", "CM", "CDM"].includes(code)) return 1;
  if (["ZAG", "LE", "LD", "CB", "LB", "RB", "DEF"].includes(code)) return 0.72;
  return 0.9;
}
function lanePositions(count) {
  if (count <= 1) return [FIELD.height / 2];
  const margin = count >= 5 ? 112 : 145;
  return Array.from({ length: count }, (_, index) => margin + (FIELD.height - margin * 2) * index / (count - 1));
}
function buildTeam(team, preparation, side) {
  if (!team?.id || !Array.isArray(team.players)) throw new Error("Cada equipe precisa de identificação e elenco.");
  const suggested = createMatchPreparation({ players: team.players, formation: preparation?.formation ?? "4-3-3", tactics: preparation?.tactics });
  // A escalação confirmada é uma decisão do treinador: não reordenar por posição natural.
  const prep = preparation
    ? {
        ...suggested,
        formation: preparation.formation ?? suggested.formation,
        playerIds: Array.isArray(preparation.playerIds) ? [...preparation.playerIds] : [],
        tactics: { ...suggested.tactics, ...(preparation.tactics ?? {}) }
      }
    : suggested;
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
      physicalCondition: Number.isFinite(Number(player.physicalCondition)) ? Math.max(0,Math.min(100,Number(player.physicalCondition))) : 100,
      matchAttributes: attachMatchAttributes(player).matchAttributes ?? null,
      stamina: Math.max(35,Math.min(100,Number(player.physicalCondition ?? 100))), yellowCards: 0, performance: createPlayerPerformance(player, { started: true }), rating: 6,
      side, role: key, x, y, targetX: x, targetY: y, baseX: x, baseY: y, direction
    };
  });
  const starterIds = new Set(players.map(player => player.id));
  const bench = team.players.filter(player => !starterIds.has(String(player.id))).map(player => ({
    id: String(player.id), name: player.shirtName || player.popularName || player.displayName || player.name || player.fullName || "Jogador",
    shirtNumber: player.shirtNumber ?? null, position: String(player.position ?? "RES"),
    overall: Number.isFinite(Number(player.overall)) ? Number(player.overall) : 60, physicalCondition: Number.isFinite(Number(player.physicalCondition)) ? Math.max(0,Math.min(100,Number(player.physicalCondition))) : 100, matchAttributes: attachMatchAttributes(player).matchAttributes ?? null, stamina: Math.max(35,Math.min(100,Number(player.physicalCondition ?? 100))), yellowCards: 0, performance: createPlayerPerformance(player), rating: null
  }));
  const matchRoster = [...players, ...bench].map(player => ({ id: player.id, name: player.name, shirtNumber: player.shirtNumber, position: player.position, overall: player.overall, performance: { ...player.performance, stats: { ...player.performance.stats } } }));
  return { id: String(team.id), name: String(team.name ?? team.id), side, direction, formation: prep.formation, tactics: { ...prep.tactics }, players, bench, matchRoster, sentOff: [], substitutionsUsed: 0, substitutionWindowsUsed: 0, pendingSubstitutions: [], substitutedOut: [] };
}
function cloneState(state) {
  return { ...state, score: { ...state.score }, stats: Object.fromEntries(Object.entries(state.stats ?? {}).map(([side, values]) => [side, { ...values }])), ball: { ...state.ball, flight: state.ball.flight ? { ...state.ball.flight } : null }, teams: state.teams.map(team => ({ ...team, tactics: { ...team.tactics }, players: team.players.map(player => ({ ...player, performance: player.performance ? { ...player.performance, stats: { ...player.performance.stats } } : null })), bench: (team.bench ?? []).map(player => ({ ...player, performance: player.performance ? { ...player.performance, stats: { ...player.performance.stats } } : null })), matchRoster: (team.matchRoster ?? []).map(player => ({ ...player, performance: player.performance ? { ...player.performance, stats: { ...player.performance.stats } } : null })), substitutedOut: [...(team.substitutedOut ?? [])], sentOff: (team.sentOff ?? []).map(player => ({ ...player })), pendingSubstitutions: (team.pendingSubstitutions ?? []).map(item => ({ ...item })) })), events: state.events.map(event => ({ ...event })), matchHighlights: (state.matchHighlights ?? []).map(event => ({ ...event })) };
}

export function createLiveMatch({ match, homeTeam, awayTeam, homePreparation = null, awayPreparation = null, seed = 2027 } = {}) {
  if (!match?.id || !homeTeam?.id || !awayTeam?.id || homeTeam.id === awayTeam.id) throw new Error("Partida inválida: informe dois clubes diferentes e um identificador.");
  const home = buildTeam(homeTeam, homePreparation, "home"), away = buildTeam(awayTeam, awayPreparation, "away");
  const kickoffPlayer = home.players.find(player => player.role === "MEI") ?? home.players[0];
  let state = {
    matchId: String(match.id), status: "playing", half: 1, elapsedSeconds: 0, minute: 0, paused: false,
    possession: home.id, score: { home: 0, away: 0 },
    stats: { home: { shots: 0, shotsOnTarget: 0, goals: 0, passes: 0, tackles: 0, fouls: 0, yellowCards: 0, redCards: 0 }, away: { shots: 0, shotsOnTarget: 0, goals: 0, passes: 0, tackles: 0, fouls: 0, yellowCards: 0, redCards: 0 } }, ball: { x: kickoffPlayer.x, y: kickoffPlayer.y, ownerId: kickoffPlayer.id },
    teams: [home, away],
    events: [{ minute: 0, type: "kickoff", teamId: home.id, description: "Bola rolando! " + home.name + " começa com a posse." }], matchHighlights: []
  };
  const initialState = cloneState(state);
  let randomSeed = Number(seed) >>> 0, actionCount = 0, nextActionAt = 3.5;
  function random() { randomSeed = (randomSeed * 1664525 + 1013904223) >>> 0; return randomSeed / 4294967296; }
  function findPlayer(id) {
    for (const team of state.teams) { const player = team.players.find(item => item.id === id); if (player) return { player, team }; }
    return null;
  }
  function chooseNextOwner(team, current) {
    const opponent = state.teams.find(item => item.id !== team.id);
    const candidates = team.players.filter(player => player.id !== current.id && player.role !== "GOL");
    const score = player => {
      const progress = (player.x - current.x) * team.direction;
      const distance = Math.hypot(player.x - state.ball.x, player.y - state.ball.y);
      const nearest = opponent.players.reduce((best, rival) =>
        Math.hypot(rival.x - player.x, rival.y - player.y) < Math.hypot(best.x - player.x, best.y - player.y) ? rival : best
      , opponent.players[0]);
      const separation = Math.hypot(nearest.x - player.x, nearest.y - player.y);
      const wide = ["LE", "LD", "PE", "PD"].includes(String(player.position).toUpperCase());
      const laneBonus = wide && Math.abs(player.y - FIELD.height / 2) > 115 ? 24 : 0;
      const style = team.tactics?.style ?? "balanced";
      const passingPreference = style === "possession" ? -distance * 0.2 + Math.min(180, separation) * 0.12 : style === "direct" ? progress * 0.34 + (player.role === "ATA" ? 24 : 0) : 0;
      return progress * 0.34 - distance * 0.13 + Math.min(150, separation) * 0.19 + laneBonus + passingPreference;
    };
    candidates.sort((a, b) => score(b) - score(a));
    return candidates[0] ?? current;
  }
  function setBallOwner(player, team, duration = 0.62) {
    const fromX = state.ball.x, fromY = state.ball.y;
    state.ball.ownerId = player.id;
    state.possession = team.id;
    state.ball.flight = { fromX, fromY, progress: 0, duration };
  }
  function syncPerformance(team, player) { const record = team.matchRoster?.find(item => item.id === player.id); if (record) { record.performance = { ...player.performance, stats: { ...player.performance.stats } }; record.name = player.name; record.position = player.position; } }
  function addEvent(type, team, player, description, details = {}) {
    const totals = state.stats[team.side];
    if (type === "shot") totals.shots += 1;
    if (type === "goal" || type === "penalty-goal") { totals.shotsOnTarget += 1; totals.goals += 1; }
    if (type === "save") { const attackingTeam = state.teams.find(item => item.id !== team.id); if (attackingTeam) state.stats[attackingTeam.side].shotsOnTarget += 1; }
    if (type === "pass") totals.passes += 1;
    if (type === "tackle") totals.tackles += 1;
    if (type === "foul") totals.fouls += 1;
    if (type === "yellow-card") totals.yellowCards += 1;
    if (type === "red-card") totals.redCards += 1;
    if (player?.performance) { recordPlayerPerformanceEvent(player.performance, type, player.position); if (type === "turnover") recordPlayerPerformanceEvent(player.performance, "interception", player.position); if (type === "miss" || type === "post") recordPlayerPerformanceEvent(player.performance, "shot-off-target", player.position); player.rating = player.performance.rating; syncPerformance(team, player); }
    if (type === "save" && details.shotById) { const attacking = state.teams.find(item => item.id !== team.id); const shooter = attacking?.players.find(item => item.id === details.shotById); if (shooter?.performance) { recordPlayerPerformanceEvent(shooter.performance, "shot-on-target", shooter.position); shooter.rating = shooter.performance.rating; syncPerformance(attacking, shooter); } }
    const event = { minute: state.minute, type, teamId: team.id, teamName: team.name, playerId: player.id, playerName: player.name, description, ...details };
    state.events.push(event);
    if (["goal", "penalty-goal", "yellow-card", "red-card"].includes(type)) state.matchHighlights.push({ ...event });
    if (state.events.length > MAX_EVENTS) state.events.shift();
  }
  const tacticValues = {
    mentality: ["defensive", "balanced", "attacking"],
    pressing: ["low", "medium", "high"],
    style: ["possession", "balanced", "direct"],
    tempo: ["slow", "normal", "fast"]
  };
  function actionDelay(team, base, spread) {
    const tempo = team.tactics?.tempo === "fast" ? 0.82 : team.tactics?.tempo === "slow" ? 1.2 : 1;
    return (base + random() * spread) * tempo;
  }
  function nearestOpponent(team, x = state.ball.x, y = state.ball.y) {
    const opponent = state.teams.find(item => item.id !== team.id);
    if (!opponent) return null;
    const fieldPlayers = opponent.players.filter(player => player.role !== "GOL");
    return fieldPlayers.reduce((best, player) =>
      Math.hypot(player.x - x, player.y - y) < Math.hypot(best.x - x, best.y - y) ? player : best
    , fieldPlayers[0] ?? null);
  }
  function goalkeeper(team) {
    return team.players.find(player => player.role === "GOL") ?? team.players[0];
  }
  function nearestFieldPlayer(team, x, y) {
    const candidates = team.players.filter(player => player.role !== "GOL");
    return candidates.reduce((best, player) =>
      Math.hypot(player.x - x, player.y - y) < Math.hypot(best.x - x, best.y - y) ? player : best
    , candidates[0] ?? goalkeeper(team));
  }
  function restartFor(type, team, x, y, description) {
    const restartX = Math.max(18, Math.min(FIELD.width - 18, x));
    const restartY = Math.max(18, Math.min(FIELD.height - 18, y));
    const taker = nearestFieldPlayer(team, restartX, restartY);
    state.ball.x = restartX; state.ball.y = restartY;
    setBallOwner(taker, team, 0.48);
    addEvent(type, team, taker, description);
    registerStoppage(type);
    return taker;
  }
  function restartForGoalKick(team, keeper, description) {
    const goalX = team.direction > 0 ? 42 : FIELD.width - 42;
    const goalY = FIELD.height / 2;
    state.ball.x = goalX;
    state.ball.y = goalY;
    setBallOwner(keeper, team, 0.55);
    addEvent("goal-kick", team, keeper, description);
    registerStoppage("goal-kick");
    return keeper;
  }
  function isPenaltyArea(team, player) {
    const closeToGoal = team.direction > 0 ? player.x >= 790 : player.x <= 210;
    return closeToGoal && player.y >= 130 && player.y <= 510;
  }
  function sendOffPlayer(team, player, description) {
    const index = team.players.findIndex(item => item.id === player.id);
    if (index < 0) return false;
    const [dismissed] = team.players.splice(index, 1);
    team.sentOff.push({ ...dismissed, sentOffMinute: state.minute });
    team.pendingSubstitutions = (team.pendingSubstitutions ?? []).filter(item => item.outgoingId !== player.id && item.incomingId !== player.id);
    addEvent("red-card", team, dismissed, description);
    return true;
  }
  function applyDisciplinaryDecision(team, player) {
    const decision = random();
    if (decision < 0.025) {
      sendOffPlayer(team, player, player.name + " é expulso diretamente após uma infração grave.");
      return;
    }
    if (decision >= 0.40) return;
    player.yellowCards = (player.yellowCards ?? 0) + 1;
    addEvent("yellow-card", team, player, player.name + " recebe cartão amarelo (" + player.yellowCards + "º aviso).");
    if (player.yellowCards >= 2) sendOffPlayer(team, player, player.name + " recebe o segundo cartão amarelo e é expulso.");
  }
  function resolvePenalty(attackingTeam, taker) {
    addEvent("penalty", attackingTeam, taker, "Pênalti para " + attackingTeam.name + " após falta dentro da área.");
    registerStoppage("penalty");
    const defendingTeam = state.teams.find(item => item.id !== attackingTeam.id);
    const keeper = goalkeeper(defendingTeam);
    const activeTaker = attackingTeam.players.find(player => player.id === taker.id) ?? nearestFieldPlayer(attackingTeam, taker.x, taker.y);
    addEvent("shot", attackingTeam, activeTaker, activeTaker.name + " parte para a cobrança de pênalti.");
    const penaltySkill = matchAttribute(activeTaker, "penalties", activeTaker.overall);
    const keeperSkill = matchAttributeAverage(keeper, ["reflexes", "diving", "positioning"], keeper.overall);
    const conversionChance = Math.max(0.55, Math.min(0.88, 0.74 + (penaltySkill - keeperSkill) * 0.0035));
    if (random() < conversionChance) {
      state.score[attackingTeam.side] += 1;
      const restart = defendingTeam.players.find(player => player.role === "MEI") ?? nearestFieldPlayer(defendingTeam, FIELD.width / 2, FIELD.height / 2);
      state.ball.x = FIELD.width / 2; state.ball.y = FIELD.height / 2;
      setBallOwner(restart, defendingTeam, 0.75);
      addEvent("penalty-goal", attackingTeam, activeTaker, "Pênalti convertido por " + activeTaker.name + "! Gol para " + attackingTeam.name + ".");
      addEvent("kickoff", defendingTeam, restart, defendingTeam.name + " reinicia a partida no meio-campo.");
      registerStoppage("kickoff");
    } else if (random() < 0.62) {
      setBallOwner(keeper, defendingTeam, 0.62);
      addEvent("save", defendingTeam, keeper, keeper.name + " defende a cobrança de pênalti.");
      addEvent("penalty-missed", attackingTeam, activeTaker, "Pênalti defendido por " + keeper.name + ".");
    } else {
      addEvent("penalty-missed", attackingTeam, activeTaker, "Pênalti desperdiçado por " + activeTaker.name + ".");
      restartForGoalKick(defendingTeam, keeper, defendingTeam.name + " repõe a bola com tiro de meta após a cobrança para fora.");
    }
  }
  function performBallAction() {
    const current = findPlayer(state.ball.ownerId);
    if (!current) return;
    actionCount += 1;
    const carrier = current.player, team = current.team;
    const opponent = state.teams.find(item => item.id !== team.id);
    if (carrier.role === "GOL") {
      const outlet = chooseNextOwner(team, carrier);
      setBallOwner(outlet, team, 0.72);
      addEvent("pass", team, carrier, carrier.name + " repõe a bola em jogo para " + outlet.name + ".", { receiverId: outlet.id });
      nextActionAt += actionDelay(team, 2.8, 1.8);
      return;
    }
    const pressure = nearestOpponent(team);
    const pressureDistance = pressure ? Math.hypot(pressure.x - carrier.x, pressure.y - carrier.y) : 999;
    const goalDistance = team.direction > 0 ? 950 - state.ball.x : state.ball.x - 50;
    const mentalityFactor = team.tactics?.mentality === "attacking" ? 1.22 : team.tactics?.mentality === "defensive" ? 0.78 : 1;
    const attackingPosition = matchAttribute(carrier, "attackingPosition", carrier.overall);
    const finishing = matchAttribute(carrier, "finishing", carrier.overall);
    const positionalShotFactor = attackingRoleFactor(carrier.position);
     const shotChance = Math.max(0.04, Math.min(0.68, (0.12 + (320 - goalDistance) / 320 * 0.42 + (attackingPosition - 60) * 0.0025 + (finishing - 60) * 0.0015) * mentalityFactor * positionalShotFactor));
    if (goalDistance < 320 && random() < shotChance) {
      const keeper = goalkeeper(opponent);
      const shotPower = matchAttribute(carrier, goalDistance > 190 ? "longShots" : "shotPower", carrier.overall);
      const keeperReflexes = matchAttributeAverage(keeper, ["reflexes", "diving", "positioning"], keeper.overall);
      const onTargetChance = Math.max(0.28, Math.min(0.90, 0.56 + (finishing - 65) * 0.004 + (shotPower - 60) * 0.0015 - (keeperReflexes - 60) * 0.002 - goalDistance * 0.00035));
      addEvent("shot", team, carrier, carrier.name + " finaliza em direção ao gol!");
      if (random() < onTargetChance) {
        const keeperHandling = matchAttribute(keeper, "handling", keeper.overall);
        const goalChance = Math.max(0.12, Math.min(0.76, 0.40 + (finishing - 60) * 0.004 + (shotPower - 60) * 0.0015 - (keeperReflexes - 60) * 0.003 - (keeperHandling - 60) * 0.0015 - goalDistance * 0.00015));
        if (random() < goalChance) {
          state.score[team.side] += 1;
          state.ball.x = FIELD.width / 2;
          state.ball.y = FIELD.height / 2;
          const restart = opponent.players.find(player => player.role === "MEI") ?? opponent.players.find(player => player.role !== "GOL") ?? goalkeeper(opponent);
          setBallOwner(restart, opponent, 0.9);
          addEvent("goal", team, carrier, "GOOOOL! " + carrier.name + " marca para " + team.name + "!");
          addEvent("kickoff", opponent, restart, opponent.name + " reinicia a partida no meio-campo.");
          registerStoppage("kickoff");
        } else if (random() < 0.22) {
          const cornerY = random() < 0.5 ? 18 : FIELD.height - 18;
          restartFor("corner", team, team.direction > 0 ? FIELD.width - 18 : 18, cornerY, keeper.name + " espalma a finalização para escanteio. Escanteio para " + team.name + ".");
        } else {
          setBallOwner(keeper, opponent, 0.82);
          addEvent("save", opponent, keeper, keeper.name + " defende a finalização!", { shotById: carrier.id });
        }
      } else {
        if (random() < 0.25) {
          addEvent("post", team, carrier, carrier.name + " acerta a trave!");
          setBallOwner(keeper, opponent, 0.9);
        } else {
          addEvent("miss", team, carrier, "A finalização de " + carrier.name + " vai para fora.");
          restartForGoalKick(opponent, keeper, opponent.name + " cobra o tiro de meta.");
        }
      }
      nextActionAt += actionDelay(team, 3.4, 2.4);
      return;
    }
    const pressingBoost = opponent.tactics?.pressing === "high" ? 0.25 : opponent.tactics?.pressing === "low" ? -0.18 : 0;
    const pressingReadiness = pressure ? 0.72 + (pressure.stamina ?? 100) / 360 : 1;
    if (pressure && pressureDistance < 125 && random() < Math.max(0.16, Math.min(0.78, (0.46 + pressingBoost) * pressingReadiness))) {
      const inPenaltyArea = isPenaltyArea(team, carrier);
      const foulChance = inPenaltyArea ? 0.38 : 0.22;
      if (random() < foulChance) {
        addEvent("foul", opponent, pressure, pressure.name + " comete falta em " + carrier.name + ".");
        applyDisciplinaryDecision(opponent, pressure);
        if (inPenaltyArea) {
          resolvePenalty(team, carrier);
        } else {
          restartFor("free-kick", team, carrier.x, carrier.y, "Tiro livre para " + team.name + " após falta de " + pressure.name + " em " + carrier.name + ".");
        }
      } else {
        const dribbling = matchAttributeAverage(carrier, ["dribbling", "ballControl", "agility"], carrier.overall);
        const tackling = matchAttributeAverage(pressure, ["standingTackle", "defensiveAwareness", "reactions"], pressure.overall);
        const dribbleChance = Math.max(0.16, Math.min(0.86, 0.48 + (dribbling - tackling) * 0.006));
        if (random() < dribbleChance) {
          state.ball.x = Math.max(35, Math.min(FIELD.width - 35, carrier.x + team.direction * 48));
          addEvent("dribble", team, carrier, carrier.name + " dribla o marcador e avança.");
        } else {
          setBallOwner(pressure, opponent, 0.48);
          addEvent("tackle", opponent, pressure, pressure.name + " desarma " + carrier.name + ".");
        }
      }
      nextActionAt += actionDelay(team, 2.8, 2.1);
      return;
    }
    const next = chooseNextOwner(team, carrier);
    const nearTouchline = next.y < 210 || next.y > FIELD.height - 210;
    if (nearTouchline && random() < 0.28) {
      const restartTeam = opponent;
      const restartY = next.y < FIELD.height / 2 ? 18 : FIELD.height - 18;
      restartFor("throw-in", restartTeam, next.x, restartY, "A bola sai pela linha lateral. Arremesso lateral para " + restartTeam.name + ".");
      nextActionAt += actionDelay(team, 2.8, 2.1);
      return;
    }
    const receiverPressure = nearestOpponent(team, next.x, next.y);
    const interceptionChance = Math.max(0.06, Math.min(0.34, 0.1 + (receiverPressure ? (125 - Math.hypot(receiverPressure.x - next.x, receiverPressure.y - next.y)) / 500 : 0)));
    if (random() < interceptionChance) {
      const interceptor = receiverPressure ?? pressure ?? opponent.players.find(player => player.role !== "GOL") ?? null;
      if (interceptor) {
        setBallOwner(interceptor, opponent, 0.58);
        addEvent("turnover", opponent, interceptor, interceptor.name + " intercepta o passe para " + next.name + ".");
      } else {
        setBallOwner(next, team, 0.62);
        addEvent("pass", team, carrier, carrier.name + " toca para " + next.name + ".", { receiverId: next.id });
      }
    } else {
      setBallOwner(next, team, 0.62);
      addEvent("pass", team, next, carrier.name + " toca para " + next.name + ".");
    }
    nextActionAt += actionDelay(team, 3.0, 2.4);
  }
  function updateTargets() {
    const owner = findPlayer(state.ball.ownerId);
    if (!owner) return;
    const carrier = owner.player, teamWithBall = owner.team;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    for (const team of state.teams) {
      const attacking = team.id === teamWithBall.id;
      const ballProgress = (state.ball.x - FIELD.width / 2) * team.direction;
      const advanceShape = clamp(ballProgress * 0.16, -65, 105);
      const mentalityShift = team.tactics?.mentality === "attacking" ? 42 : team.tactics?.mentality === "defensive" ? -38 : 0;
      const pressingShift = team.tactics?.pressing === "high" ? 30 : team.tactics?.pressing === "low" ? -22 : 0;
      const style = team.tactics?.style ?? "balanced";
      const styleAdvance = style === "direct" ? 38 : style === "possession" ? -16 : 0;
      const nearestDefenders = team.players
        .filter(player => player.role !== "GOL")
        .map(player => ({ player, distance: Math.hypot(player.x - state.ball.x, player.y - state.ball.y) }))
        .sort((left, right) => left.distance - right.distance)
        .slice(0, 3)
        .map(item => item.player.id);
      for (const player of team.players) {
        const position = String(player.position).toUpperCase();
        const wide = ["LE", "LD", "PE", "PD"].includes(position);
        const upperLane = player.baseY < FIELD.height / 2;
        const flankOffset = wide ? (upperLane ? -58 : 58) : 0;
        let targetX = player.baseX;
        let targetY = player.baseY;
        if (player.role === "GOL") {
          targetX = player.baseX + (state.ball.x - player.baseX) * 0.025;
          targetY = FIELD.height / 2 + (state.ball.y - FIELD.height / 2) * 0.04;
        } else if (player.id === carrier.id) {
          targetX = clamp(player.x + team.direction * 92, 45, FIELD.width - 45);
          targetY = clamp(player.y + (FIELD.height / 2 - player.y) * 0.08, 48, FIELD.height - 48);
        } else if (attacking) {
          const ballOffsetX = clamp((state.ball.x - player.x) * (style === "possession" ? 0.28 : style === "direct" ? 0.12 : 0.18), -70, 95);
          if (player.role === "ATA") {
            targetX += team.direction * (advanceShape + 48 + styleAdvance + ballOffsetX * 0.45);
            targetY += (state.ball.y - player.baseY) * 0.2 + flankOffset;
          } else if (player.role === "MEI") {
            targetX += team.direction * (advanceShape * 0.72 + styleAdvance * 0.45 + ballOffsetX);
            targetY += (state.ball.y - player.baseY) * 0.3 + flankOffset * 0.65;
          } else if (player.role === "DEF") {
            targetX += team.direction * (advanceShape * 0.42 + styleAdvance * 0.2 + ballOffsetX * 0.45);
            targetY += (state.ball.y - player.baseY) * 0.18 + flankOffset * 0.75;
          } else {
            targetX += team.direction * clamp((state.ball.x - player.baseX) * 0.035, -18, 24);
            targetY += (state.ball.y - player.baseY) * 0.12;
          }
        } else {
          const ballShiftX = clamp((state.ball.x - FIELD.width / 2) * 0.13, -82, 82);
          targetX += ballShiftX;
          targetY += (state.ball.y - FIELD.height / 2) * (player.role === "DEF" ? 0.25 : 0.19);
          if (player.role === "GOL") {
            targetX += (state.ball.x - player.baseX) * 0.035;
            targetY = FIELD.height / 2 + (state.ball.y - FIELD.height / 2) * 0.13;
          } else if (nearestDefenders.includes(player.id)) {
            targetX += (state.ball.x - player.x) * 0.2;
            targetY += (state.ball.y - player.y) * 0.2;
          }
          if (wide && player.role !== "GOL") targetY += flankOffset * 0.45;
        }
        if (player.role !== "GOL") {
          targetX += team.direction * (mentalityShift + pressingShift + (attacking ? styleAdvance * 0.35 : 0));
          if (!attacking && team.tactics?.pressing === "high" && nearestDefenders.includes(player.id)) {
            targetX += (state.ball.x - player.x) * 0.12;
            targetY += (state.ball.y - player.y) * 0.1;
          }
        }
        player.targetX = clamp(targetX, 35, FIELD.width - 35);
        player.targetY = clamp(targetY, 42, FIELD.height - 42);
      }
    }
  }
  function movePlayers(delta) {
    for (const team of state.teams) {
      const defending = team.id !== state.possession;
      const tactics = team.tactics ?? {};
      const mentalityFactor = tactics.mentality === "attacking" ? 1.16 : tactics.mentality === "defensive" ? 0.88 : 1;
      const pressingFactor = tactics.pressing === "high"
        ? (defending ? 1.48 : 1.08)
        : tactics.pressing === "low"
          ? (defending ? 0.76 : 0.93)
          : 1;
      const styleFactor = tactics.style === "direct" ? 1.12 : tactics.style === "possession" ? 0.94 : 1;
      const tempoFactor = tactics.tempo === "fast" ? 1.22 : tactics.tempo === "slow" ? 0.82 : 1;
      // Cada fator representa uma decisão tática independente. A combinação multiplicativa
      // permite que mudanças durante a partida alterem apenas o esforço dos próximos minutos.
      const tacticalLoad = mentalityFactor * pressingFactor * styleFactor * tempoFactor;
      for (const player of team.players) {
        const effortDistance = Math.hypot(player.targetX - player.x, player.targetY - player.y);
        const positionFactor = player.role === "GOL" ? 0.18
          : player.role === "DEF" ? 0.90
            : player.role === "MEI" ? 1.18 : 1.08;
        const movementFactor = 1 + Math.min(0.30, effortDistance / 350);
        const pressingEffort = tactics.pressing === "high" && defending && player.role !== "GOL" ? 1.08 : 1;
        const drainPerGameMinute = 0.105 * tacticalLoad * positionFactor * movementFactor * pressingEffort;
        player.stamina = Math.max(35, Math.min(100, (player.stamina ?? 100) - drainPerGameMinute * delta));
        const staminaFactor = 0.55 + player.stamina / 220;
        const movementTempoFactor = tempoFactor;
        const smoothing = Math.min(1, delta * 2.5 * movementTempoFactor * staminaFactor);
        player.x += (player.targetX - player.x) * smoothing;
        player.y += (player.targetY - player.y) * smoothing;
      }
    }
    const owner = findPlayer(state.ball.ownerId)?.player;
    if (owner && state.ball.flight) {
      const flight = state.ball.flight;
      flight.progress = Math.min(1, flight.progress + delta / flight.duration);
      const eased = flight.progress * flight.progress * (3 - 2 * flight.progress);
      state.ball.x = flight.fromX + (owner.x - flight.fromX) * eased;
      state.ball.y = flight.fromY + (owner.y - flight.fromY) * eased;
      if (flight.progress >= 1) state.ball.flight = null;
    } else if (owner) {
      state.ball.x = owner.x;
      state.ball.y = owner.y;
    }
  }
  function advance(deltaSeconds = 0.25) {
    const delta = Number(deltaSeconds);
    if (!Number.isFinite(delta) || delta < 0) throw new Error("O avanço do relógio precisa ser um número não negativo.");
    if (state.status !== "playing" || state.paused || delta === 0) return getState();
    let remaining = Math.min(delta, 90);
    while (remaining > 0 && state.status === "playing") {
      const halfEnd = state.half === 1 ? 45 : 90;
      if (state.elapsedSeconds >= halfEnd - 1e-6) {
        state.elapsedSeconds = halfEnd;
        state.minute = halfEnd;
        if (state.half === 1) {
          applyPendingAtHalftime(); state.status = "halftime"; state.paused = true;
          state.events.push({ minute: 45, type: "halftime", teamId: null, description: "Fim do primeiro tempo. O jogo está no intervalo." });
        } else {
          state.status = "finished";
          state.events.push({ minute: 90, type: "full-time", teamId: null, description: "Fim do tempo regulamentar." });
        }
        break;
      }
      const untilAction = Math.max(0.01, nextActionAt - state.elapsedSeconds);
      const step = Math.min(0.25, remaining, untilAction, halfEnd - state.elapsedSeconds);
      if (step <= 0) break;
      state.elapsedSeconds += step; remaining -= step;
      for (const team of state.teams) for (const player of team.players) if (player.performance?.played) { player.performance.minutesPlayed = Math.round((player.performance.minutesPlayed + step) * 1000) / 1000; syncPerformance(team, player); }
      state.minute = Math.min(90, Math.floor(state.elapsedSeconds));
      if (state.elapsedSeconds + 1e-9 >= nextActionAt) performBallAction();
      updateTargets(); movePlayers(step);
      if (state.half === 1 && state.elapsedSeconds >= 45 - 1e-6) {
        state.elapsedSeconds = 45;
        applyPendingAtHalftime(); state.status = "halftime"; state.minute = 45; state.paused = true;
        state.events.push({ minute: 45, type: "halftime", teamId: null, description: "Fim do primeiro tempo. O jogo está no intervalo." });
      } else if (state.half === 2 && state.elapsedSeconds >= 90 - 1e-6) {
        state.elapsedSeconds = 90;
        state.status = "finished"; state.minute = 90;
        state.events.push({ minute: 90, type: "full-time", teamId: null, description: "Fim do tempo regulamentar." });
      }
    }
    return getState();
  }
  function startSecondHalf() {
    if (state.status !== "halftime" || state.half !== 1) throw new Error("O segundo tempo só pode começar após o intervalo.");
    state.half = 2; state.status = "playing"; state.paused = false;
    state.events.push({ minute: 45, type: "second-half", teamId: null, description: "Começa o segundo tempo!" });
    return getState();
  }
  function restart() {
    state = cloneState(initialState);
    randomSeed = Number(seed) >>> 0; actionCount = 0; nextActionAt = 3.5;
    return getState();
  }
  function applySubstitution(team, outgoingId, incomingId) {
    const oi=team.players.findIndex(p=>p.id===String(outgoingId)), ii=team.bench.findIndex(p=>p.id===String(incomingId));
    if(oi<0||ii<0) throw new Error("Selecione um titular em campo e um reserva disponível.");
    const outgoing=team.players[oi], incoming=team.bench[ii];
    const replacement={...incoming,side:team.side,direction:team.direction,role:outgoing.role,position:outgoing.position,x:outgoing.x,y:outgoing.y,targetX:outgoing.targetX,targetY:outgoing.targetY,baseX:outgoing.baseX,baseY:outgoing.baseY,stamina:Math.max(0,Math.min(100,Number(incoming.stamina??100))),performance:createPlayerPerformance(incoming,{started:true,minute:state.elapsedSeconds}),rating:6};
    const rosterRecord = team.matchRoster?.find(item => item.id === replacement.id); if (rosterRecord) { rosterRecord.performance = { ...replacement.performance, stats: { ...replacement.performance.stats } }; rosterRecord.position = replacement.position; }
    if(state.ball.ownerId===outgoing.id){const receiver=team.players.find(p=>p.id!==outgoing.id&&p.role!=="GOL");if(receiver){state.ball.ownerId=receiver.id;state.possession=team.id;state.ball.flight=null;state.ball.x=receiver.x;state.ball.y=receiver.y;}}
    team.players.splice(oi,1,replacement);team.bench.splice(ii,1);team.substitutedOut.push(outgoing.id);team.substitutionsUsed++;
    addEvent("substitution",team,replacement,team.name+" substitui "+outgoing.name+" por "+replacement.name+".");
  }
  function substitute(teamId,outgoingId,incomingId){
    if(state.status!=="halftime") throw new Error("Durante o jogo, a substituição deve ser solicitada e aguardar uma paralisação oficial. No intervalo, ela é imediata.");
    const team=state.teams.find(item=>item.id===String(teamId));if(!team)throw new Error("Equipe não encontrada.");
    if(team.substitutionsUsed>=5)throw new Error("Limite de cinco substituições atingido.");
    applySubstitution(team,outgoingId,incomingId);return getState();
  }
  function queueSubstitution(teamId,outgoingId,incomingId){
    if(state.status!=="playing")throw new Error("Solicitações durante o jogo só podem ser feitas com a partida em andamento.");
    const team=state.teams.find(item=>item.id===String(teamId));if(!team)throw new Error("Equipe não encontrada.");
    const pending=team.pendingSubstitutions??(team.pendingSubstitutions=[]);
    if(team.substitutionWindowsUsed>=3)throw new Error("Limite de três oportunidades de substituição atingido.");
    if(team.substitutionsUsed+pending.length>=5)throw new Error("Limite de cinco substituições atingido.");
    const outgoing=String(outgoingId),incoming=String(incomingId);
    if(!team.players.some(p=>p.id===outgoing)||!team.bench.some(p=>p.id===incoming))throw new Error("Selecione um titular em campo e um reserva disponível.");
    if(pending.some(item=>item.outgoingId===outgoing||item.incomingId===incoming))throw new Error("Esse titular ou reserva já está em uma substituição pendente.");
    pending.push({outgoingId:outgoing,incomingId:incoming});return getState();
  }
  function registerStoppage(type){
    if(!new Set(["throw-in","free-kick","corner","goal-kick","kickoff","penalty"]).has(type))throw new Error("Tipo de paralisação oficial inválido.");
    const applied=[];
    for(const team of state.teams){const pending=team.pendingSubstitutions??[];if(!pending.length)continue;
      if(team.substitutionWindowsUsed>=3||team.substitutionsUsed+pending.length>5){team.pendingSubstitutions=[];continue;}
      for(const item of pending)applySubstitution(team,item.outgoingId,item.incomingId);
      team.pendingSubstitutions=[];team.substitutionWindowsUsed++;applied.push(team.id);
      state.events.push({minute:state.minute,type:"substitution-window",teamId:team.id,description:team.name+" utiliza uma oportunidade de substituição na paralisação ("+type+")."});
    }
    return {state:getState(),appliedTeamIds:applied};
  }
  function applyPendingAtHalftime(){
    for(const team of state.teams){for(const item of team.pendingSubstitutions??[])applySubstitution(team,item.outgoingId,item.incomingId);team.pendingSubstitutions=[];}
  }
  function swapPlayers(teamId, firstId, secondId) {
    if (!["playing", "halftime"].includes(state.status)) throw new Error("A escalação só pode ser ajustada durante a partida ou no intervalo.");
    const team = state.teams.find(item => item.id === String(teamId));
    if (!team) throw new Error("Equipe não encontrada.");
    const first = team.players.find(player => player.id === String(firstId));
    const second = team.players.find(player => player.id === String(secondId));
    if (!first || !second || first === second) throw new Error("Selecione dois titulares diferentes.");
    for (const key of ["position", "role", "x", "y", "targetX", "targetY", "baseX", "baseY"]) { const value = first[key]; first[key] = second[key]; second[key] = value; }
    updateTargets(); addEvent("tactic", team, first, team.name + " troca as posições de " + first.name + " e " + second.name + ".");
    return getState();
  }
  function setFormation(teamId, formation) {
    if (!["playing", "halftime"].includes(state.status)) throw new Error("A formação só pode ser alterada durante a partida ou no intervalo.");
    const team = state.teams.find(item => item.id === String(teamId));
    if (!team) throw new Error("Equipe não encontrada para alterar a formação.");
    if (!getMatchPreparationFormations().includes(formation)) throw new Error("Formação não disponível.");
    const positions = getFormationPositionSlots(formation);
    const counts = {};
    positions.forEach(position => { const key = role(position); counts[key] = (counts[key] ?? 0) + 1; });
    const indexes = {};
    team.players.forEach((player, index) => {
      const key = role(positions[index]);
      const lane = indexes[key] ?? 0;
      indexes[key] = lane + 1;
      const x = team.side === "home" ? ROLE_X[key] : FIELD.width - ROLE_X[key];
      const y = lanePositions(counts[key])[lane];
      player.position = positions[index];
      player.role = key;
      player.baseX = x; player.baseY = y;
      player.targetX = x; player.targetY = y;
      player.x = x; player.y = y;
    });
    team.formation = formation;
    updateTargets();
    const coach = team.players.find(player => player.role === "MEI") ?? team.players[0];
    addEvent("tactic", team, coach, team.name + " altera a formação para " + formation + ".");
    return getState();
  }
  function getState() { return cloneState(state); }
  function setPaused(paused) { state.paused = Boolean(paused); return getState(); }
  function setTactics(teamId, changes = {}) {
    if (!["playing", "halftime"].includes(state.status)) throw new Error("As instruções táticas só podem ser alteradas durante a partida ou no intervalo.");
    const team = state.teams.find(item => item.id === String(teamId));
    if (!team) throw new Error("Equipe não encontrada para aplicar as instruções táticas.");
    for (const [key, allowed] of Object.entries(tacticValues)) {
      if (Object.hasOwn(changes, key) && allowed.includes(changes[key])) team.tactics[key] = changes[key];
    }
    const coach = team.players.find(player => player.role === "MEI") ?? team.players[0];
    addEvent("tactic", team, coach, team.name + " altera suas instruções táticas.");
    return getState();
  }
  return Object.freeze({ advance, getState, setPaused, setTactics, setFormation, swapPlayers, substitute, queueSubstitution, registerStoppage, startSecondHalf, restart });
}
export const LIVE_MATCH_FIELD = FIELD;
