// Motor de simulação de partidas do Manager2027.
// A carreira fornece a força calculada a partir dos elencos; 70 permanece como padrão para chamadas sem força explícita.
function hashSeed(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0 || 1;
}

function createRandom(seed) {
  let state = hashSeed(seed);
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14) >>> 0) >>> 0) / 4294967296;
  };
}

function validStrength(value) {
  return Number.isFinite(value) && value >= 1 && value <= 100;
}

export function simulateMatch({
  match,
  homeName = match?.home ?? "Mandante",
  awayName = match?.away ?? "Visitante",
  homeStrength = 70,
  awayStrength = 70,
  seed,
  teamStrengths = null
} = {}) {
  if (!match?.id || !match.home || !match.away || match.home === match.away) {
    return { ok: false, reason: "invalid-match" };
  }
  if (!validStrength(homeStrength) || !validStrength(awayStrength)) {
    return { ok: false, reason: "invalid-team-strength" };
  }

  const random = createRandom(seed ?? `${match.id}:${Date.now()}:${Math.random()}`);
  const events = [];
  const stats = {
    homeShots: 0, awayShots: 0,
    homeShotsOnTarget: 0, awayShotsOnTarget: 0,
    homeCorners: 0, awayCorners: 0,
    homeFouls: 0, awayFouls: 0
  };
  const cards = {
    homeYellowCards: 0, awayYellowCards: 0,
    homeRedCards: 0, awayRedCards: 0
  };
  let homeGoals = 0;
  let awayGoals = 0;

  const homePower = homeStrength * 1.06;
  const awayPower = awayStrength;
  const homeAttackShare = homePower / (homePower + awayPower);

  function addEvent(minute, team, type, description) {
    events.push({ minute, teamId: team.id, teamName: team.name, type, description });
  }

  for (let minute = 1; minute <= 90; minute++) {
    if (random() > 0.27) continue;
    const isHome = random() < homeAttackShare;
    const team = isHome
      ? { id: match.home, name: homeName }
      : { id: match.away, name: awayName };
    const prefix = isHome ? "home" : "away";
    const action = random();

    if (action < 0.34) {
      stats[`${prefix}Fouls`] += 1;
      addEvent(minute, team, "falta", `Falta cometida por ${team.name}.`);
      if (random() < 0.13) {
        cards[`${prefix}YellowCards`] += 1;
        addEvent(minute, team, "cartao-amarelo", `Cartão amarelo para ${team.name}.`);
      } else if (random() < 0.012) {
        cards[`${prefix}RedCards`] += 1;
        addEvent(minute, team, "cartao-vermelho", `Cartão vermelho para ${team.name}.`);
      }
      continue;
    }

    if (action < 0.48) {
      stats[`${prefix}Corners`] += 1;
      addEvent(minute, team, "escanteio", `Escanteio para ${team.name}.`);
      continue;
    }

    stats[`${prefix}Shots`] += 1;
    const onTarget = random() < 0.43;
    if (onTarget) stats[`${prefix}ShotsOnTarget`] += 1;
    if (onTarget && random() < 0.22) {
      if (isHome) homeGoals += 1;
      else awayGoals += 1;
      addEvent(minute, team, "gol", `GOL do ${team.name}!`);
    } else if (onTarget) {
      addEvent(minute, team, "defesa", `Finalização defendida contra ${team.name}.`);
    } else {
      addEvent(minute, team, "finalizacao", `Finalização para fora de ${team.name}.`);
    }
  }

  events.sort((a, b) => a.minute - b.minute);
  return {
    ok: true,
    homeGoals,
    awayGoals,
    ...cards,
    simulation: {
      version: "0.2.0",
      duration: 90,
      teamStrengths: teamStrengths ? structuredClone(teamStrengths) : { home: { strength: homeStrength, source: "provided" }, away: { strength: awayStrength, source: "provided" } },
      events,
      stats
    }
  };
}
