import { CONMEBOL_ASSOCIATION_BY_CLUB, CONMEBOL_RANKING_2027_COMPLETE } from "../data/conmebol-2027.js";

// Etapa 73 — distribuição e transição das vagas CONMEBOL.
// Os motores nacionais fornecem listas ordenadas; este módulo aplica os limites
// da edição 2027 e conserva a origem de cada vaga para a temporada seguinte.

export const CONMEBOL_ASSOCIATIONS = Object.freeze({
  argentina: Object.freeze({ name: "Argentina", libertadores: 6, sudamericana: 6 }),
  bolivia: Object.freeze({ name: "Bolívia", libertadores: 4, sudamericana: 4 }),
  brazil: Object.freeze({ name: "Brasil", libertadores: 7, sudamericana: 6 }),
  chile: Object.freeze({ name: "Chile", libertadores: 4, sudamericana: 4 }),
  colombia: Object.freeze({ name: "Colômbia", libertadores: 4, sudamericana: 4 }),
  ecuador: Object.freeze({ name: "Equador", libertadores: 4, sudamericana: 4 }),
  paraguay: Object.freeze({ name: "Paraguai", libertadores: 4, sudamericana: 4 }),
  peru: Object.freeze({ name: "Peru", libertadores: 4, sudamericana: 4 }),
  uruguay: Object.freeze({ name: "Uruguai", libertadores: 4, sudamericana: 4 }),
  venezuela: Object.freeze({ name: "Venezuela", libertadores: 4, sudamericana: 4 })
});


// Converte os snapshots dos motores nacionais para o formato central CONMEBOL.
// A função preserva a ordem informada por cada regulamento e nunca preenche
// vagas ausentes com clubes escolhidos artificialmente.
const COUNTRY_ASSOCIATION = Object.freeze({
  "Argentina": "argentina", "Bolívia": "bolivia", "Bolivia": "bolivia",
  "Brasil": "brazil", "Chile": "chile", "Colômbia": "colombia", "Colombia": "colombia",
  "Equador": "ecuador", "Ecuador": "ecuador", "Paraguai": "paraguay", "Paraguay": "paraguay",
  "Peru": "peru", "Uruguai": "uruguay", "Uruguay": "uruguay", "Venezuela": "venezuela"
});

export function collectConmebolNationalPlaces(seasonSnapshot = {}, catalog = [], { eligibleByAssociation = {} } = {}) {
  const collected = Object.fromEntries(Object.keys(CONMEBOL_ASSOCIATIONS).map(id => [id, {
    libertadores: [], sudamericana: [], sources: []
  }]));
  // Usa os snapshots consolidados de cada associação, sem misturar vagas de
  // uma copa isolada com a classificação final da liga. Bolívia é a exceção:
  // a copa fornece as vagas nacionais 3 e 4 da Libertadores, após a liga.
  const primaryCompetitions = {
    argentina: ["liga-profesional-argentina-2027"],
    bolivia: ["division-profesional-bolivia-2027","copa-division-profesional-bolivia-2027"],
    brazil: [],
    chile: ["chile-primera-2027"],
    colombia: ["liga-betplay-colombia-2027"],
    ecuador: ["liga-pro-ecuador-2027"],
    paraguay: ["paraguay-primera-2027"],
    peru: ["peru-liga-1-2027"],
    uruguay: ["uruguay-primera-2027"],
    venezuela: ["venezuela-liga-futve-2027"]
  };
  for (const [associationId, competitionIds] of Object.entries(primaryCompetitions)) {
    const canonicalPresent = competitionIds.some(id => catalog.some(item => item.id === id));
    const selected = canonicalPresent
      ? competitionIds.map(id => catalog.find(item => item.id === id)).filter(Boolean)
      : catalog.filter(item => {
          const detected = item.countryId
            ? String(item.countryId).toLowerCase()
            : COUNTRY_ASSOCIATION[item.country]
              ?? (/^(brasileirao-serie-|copa-do-brasil-|supercopa-do-brasil-)/.test(item.id ?? "") ? "brazil" : null);
          return detected === associationId && associationId !== "brazil";
        });
    for (const competition of selected) {
      const competitionId = competition.id;
      const saved = seasonSnapshot?.competitions?.[competitionId]?.nationalPlaces;
      if (!saved) continue;
      const places = saved.places ?? {};
      const lib = places.copaLibertadores2028?.clubs ?? places.libertadores?.clubs ?? [];
      const sul = places.copaSulAmericana2028?.clubs ?? places.copaSulAmericana?.clubs ?? places.sudamericana?.clubs ?? [];
      if (Array.isArray(lib) && lib.length) {
        collected[associationId].libertadores.push(...normalize(lib));
        collected[associationId].sources.push({ competitionId, competition: "libertadores" });
      }
      if (Array.isArray(sul) && sul.length) {
        collected[associationId].sudamericana.push(...normalize(sul));
        collected[associationId].sources.push({ competitionId, competition: "sudamericana" });
      }
    }
  }
  for (const value of Object.values(collected)) {
    value.libertadores = unique(value.libertadores);
    value.sudamericana = unique(value.sudamericana);
  }

  // Brasil: aplica a ordem e os repasses específicos do REC da Série A 2027.
  const brazilCup = catalog.find(item => item.id === "copa-do-brasil-2027");
  const brazilLeague = catalog.find(item => item.id === "brasileirao-serie-a-2027");
  const cupSnapshot = seasonSnapshot?.competitions?.[brazilCup?.id];
  const leaguePlaces = seasonSnapshot?.competitions?.[brazilLeague?.id]?.nationalPlaces?.places ?? {};
  const cupPlaces = cupSnapshot?.nationalPlaces?.places?.copaLibertadores2028;
  const cupProgress = cupSnapshot?.progressSnapshot ?? {};
  const cupCandidates = normalize(cupPlaces?.clubs ?? []);
  // Mantém a classificação parcial da liga enquanto a Copa do Brasil não
  // terminar; as sete vagas só são fechadas quando campeão e vice existirem.
  collected.brazil.libertadores = normalize(leaguePlaces.copaLibertadores2028?.clubs ?? []);
  collected.brazil.sudamericana = normalize(leaguePlaces.copaSulAmericana2028?.clubs ?? []);
  const leagueRanking = normalize(
    leaguePlaces.brazilianLeagueRanking
      ?? seasonSnapshot?.competitions?.[brazilLeague?.id]?.finalRanking
      ?? leaguePlaces.copaSulAmericana2028?.clubs
      ?? leaguePlaces.copaLibertadores2028?.clubs
      ?? []
  );
  if (cupCandidates.length >= 2 && leagueRanking.length) {
    const brazil = buildBrazilianContinentalPlaces2028({
      leagueRanking,
      cupChampion: cupProgress.champion ?? cupCandidates[0] ?? null,
      cupRunnerUp: cupProgress.runnerUp ?? cupCandidates[1] ?? null,
      continentalChampions: seasonSnapshot?.continentalChampions ?? [],
      eligibleSerieA2028: eligibleByAssociation.brazil ?? null
    });
    collected.brazil.libertadoresEntries = brazil.libertadores.map(row => ({ ...row }));
    collected.brazil.sudamericanaEntries = brazil.sudamericana.map(row => ({ ...row }));
    collected.brazil.leagueRanking = leagueRanking;
    collected.brazil.cupChampion = cupProgress.champion ?? cupCandidates[0] ?? null;
    collected.brazil.cupRunnerUp = cupProgress.runnerUp ?? cupCandidates[1] ?? null;
    collected.brazil.eligibleSerieA2028 = eligibleByAssociation.brazil ?? null;
    collected.brazil.libertadores = unique(brazil.libertadores.map(row => row.clubId));
    collected.brazil.sudamericana = unique(brazil.sudamericana.map(row => row.clubId));
  }
  return collected;
}

/**
 * Distribui as sete vagas brasileiras à Libertadores 2028 conforme o art. 6º
 * do REC da Série A 2027. Mantém a fase de entrada e repassa duplicidades
 * pela classificação do Brasileirão, sem promover clubes inelegíveis.
 */
export function buildBrazilianContinentalPlaces2028({
  leagueRanking = [], cupChampion = null, cupRunnerUp = null,
  continentalChampions = [], eligibleSerieA2028 = null
} = {}) {
  const ranking = unique(normalize(leagueRanking));
  const eligible = eligibleSerieA2028 ? new Set(eligibleSerieA2028) : new Set(ranking);
  const isEligible = id => Boolean(id && eligible.has(id));
  const holders = new Set(unique(continentalChampions));
  const group = [];
  const preliminary = [];
  const add = (list, id) => {
    if (isEligible(id) && !holders.has(id) && !group.includes(id) && !preliminary.includes(id) && !list.includes(id)) list.push(id);
  };

  // As quatro primeiras posições da Série A entram na fase de grupos.
  ranking.slice(0, 4).forEach(id => add(group, id));

  // O campeão da Copa tem vaga de grupos. Se também for campeão continental,
  // o art. 6º, §5º redireciona a vaga direta ao vice da Copa.
  const cupWinnerIsContinental = holders.has(cupChampion);
  if (cupWinnerIsContinental) add(group, cupRunnerUp);
  else add(group, cupChampion);

  // Completa as cinco vagas nacionais de grupos com a classificação da Série A
  // quando houver duplicidade, inelegibilidade ou vaga ocupada por campeão continental.
  for (const id of ranking) {
    if (group.length >= 5) break;
    add(group, id);
  }

  // A quinta posição da Série A e o vice da Copa dão as duas vagas preliminares.
  // Quando o vice já ocupa uma vaga de grupos, a vaga retorna à Série A.
  if (!cupWinnerIsContinental) add(preliminary, cupRunnerUp);
  for (const id of ranking.slice(4)) {
    if (preliminary.length >= 2) break;
    add(preliminary, id);
  }
  // Em cenários com finalistas inelegíveis ou campeões continentais, a fila
  // permanece na tabela do Brasileirão e não inventa substitutos.
  const libertadores = [
    ...group.map((clubId, index) => ({ clubId, associationId: "brazil", slot: index + 1, phase: "group", source: "national" })),
    ...preliminary.map((clubId, index) => ({ clubId, associationId: "brazil", slot: index + 6, phase: "preliminary", source: "national" }))
  ];
  const sudamericana = ranking.filter(id => isEligible(id) && !holders.has(id) &&
    !group.includes(id) && !preliminary.includes(id)).slice(0, 6);
  return {
    libertadores,
    sudamericana: sudamericana.map((clubId, index) => ({ clubId, associationId: "brazil", slot: index + 1, source: "national" })),
    complete: libertadores.length === 7 && sudamericana.length === 6,
    missing: [
      ...(libertadores.length < 7 ? [{ competition: "libertadores", required: 7, available: libertadores.length }] : []),
      ...(sudamericana.length < 6 ? [{ competition: "sudamericana", required: 6, available: sudamericana.length }] : [])
    ]
  };
}

const unique = values => [...new Set(values.filter(Boolean))];
const normalize = value => Array.isArray(value) ? value.map(item =>
  typeof item === "string" ? item : item?.clubId ?? item?.id
).filter(Boolean) : [];

function rankedEligible(rows, eligibleClubIds) {
  const allowed = eligibleClubIds ? new Set(eligibleClubIds) : null;
  return unique(normalize(rows)).filter(id => !allowed || allowed.has(id));
}

function fillSlots(primary, count, excluded = []) {
  const selected = [];
  const seen = new Set(excluded);
  for (const clubId of primary) {
    if (seen.has(clubId)) continue;
    seen.add(clubId);
    selected.push(clubId);
    if (selected.length === count) break;
  }
  return selected;
}

/**
 * nationalPlaces: { associationId: { libertadores: [clubIds], sudamericana: [clubIds] } }
 * championIds: campeões continentais da edição anterior.
 * eligibleByAssociation: clubes que pertencem à primeira divisão na temporada-alvo.
 */
export function allocateConmebolSeason({
  seasonYear = 2028,
  nationalPlaces = {},
  libertadoresChampion = null,
  sudamericanaChampion = null,
  eligibleByAssociation = {},
  requireContinentalChampions = false
} = {}) {
  const libertadores = [];
  const sudamericana = [];
  const missing = [];
  const origins = {};
  const continentalWinners = unique([libertadoresChampion, sudamericanaChampion]);
  if (requireContinentalChampions && !libertadoresChampion) {
    missing.push({ competition:"libertadores", source:"continental-champion", required:1, available:0 });
  }
  if (requireContinentalChampions && !sudamericanaChampion) {
    missing.push({ competition:"sudamericana", source:"continental-champion", required:1, available:0 });
  }

  const associationForChampion = clubId => {
    if (!clubId) return null;
    return Object.entries(eligibleByAssociation).find(([, ids]) => ids?.includes(clubId))?.[0]
      ?? Object.entries(nationalPlaces).find(([, places]) =>
        unique([...normalize(places?.libertadores), ...normalize(places?.sudamericana)]).includes(clubId)
      )?.[0]
      ?? null;
  };

  for (const [associationId, rules] of Object.entries(CONMEBOL_ASSOCIATIONS)) {
    const places = nationalPlaces[associationId] ?? {};
    const eligible = eligibleByAssociation[associationId] ?? null;
    const libRanking = rankedEligible(places.libertadores, eligible);
    const sulRanking = rankedEligible(places.sudamericana, eligible);

    // Brasil possui fases de entrada diferentes para as vagas nacionais:
    // cinco vagas de grupos e duas preliminares, conforme o REC 2027.
    if (associationId === "brazil" && Array.isArray(places.leagueRanking)) {
      const brazil = buildBrazilianContinentalPlaces2028({
        leagueRanking: places.leagueRanking,
        cupChampion: places.cupChampion,
        cupRunnerUp: places.cupRunnerUp,
        continentalChampions: continentalWinners,
        eligibleSerieA2028: places.eligibleSerieA2028 ?? eligible
      });
      libertadores.push(...brazil.libertadores);
      sudamericana.push(...brazil.sudamericana);
      if (!brazil.complete) missing.push(...brazil.missing.map(item => ({ associationId, ...item })));
      origins[associationId] = {
        libertadores: brazil.libertadores.map(row => row.clubId),
        sudamericana: brazil.sudamericana.map(row => row.clubId)
      };
      continue;
    }

    // Os campeões continentais ocupam vagas próprias. Se também estiverem
    // classificados pela associação, a vaga nacional é repassada ao próximo
    // clube elegível da lista — sem contar o mesmo clube duas vezes.
    const lib = fillSlots(libRanking, rules.libertadores, continentalWinners);
    const sul = fillSlots(sulRanking, rules.sudamericana, [...lib, ...continentalWinners]);

    if (lib.length < rules.libertadores) {
      missing.push({ associationId, competition: "libertadores", required: rules.libertadores, available: lib.length });
    }
    if (sul.length < rules.sudamericana) {
      missing.push({ associationId, competition: "sudamericana", required: rules.sudamericana, available: sul.length });
    }

    libertadores.push(...lib.map((clubId, index) => ({ clubId, associationId, slot: index + 1, source: "national" })));
    sudamericana.push(...sul.map((clubId, index) => ({ clubId, associationId, slot: index + 1, source: "national" })));
    origins[associationId] = { libertadores: lib, sudamericana: sul };
  }

  for (const clubId of continentalWinners) {
    libertadores.push({
      clubId,
      associationId: associationForChampion(clubId),
      slot: 0,
      source: "continental-champion"
    });
  }

  return {
    seasonYear,
    competitions: {
      libertadores: libertadores.map(row => ({ ...row })),
      sudamericana: sudamericana.map(row => ({ ...row }))
    },
    nationalOrigins: origins,
    missing,
    complete: missing.length === 0
  };
}

/**
 * Monta o caminho da Sul-Americana 2027: 32 clubes de oito associações na
 * fase preliminar; Argentina e Brasil entram diretamente na fase de grupos.
 */
export function buildSudamericana2027Entry({ nationalPlaces = {}, libertadoresThirdQualifyingLosers = [] } = {}) {
  const preliminary = [];
  const directGroups = [];
  const missing = [];
  for (const associationId of Object.keys(CONMEBOL_ASSOCIATIONS)) {
    const ids = rankedEligible(nationalPlaces[associationId]?.sudamericana);
    if (associationId === "argentina" || associationId === "brazil") {
      const required = CONMEBOL_ASSOCIATIONS[associationId].sudamericana;
      if (ids.length < required) missing.push({ associationId, required, available: ids.length });
      directGroups.push(...ids.slice(0, required).map((clubId, index) => ({ clubId, associationId, slot: index + 1, entry: "group" })));
    } else {
      if (ids.length < 4) missing.push({ associationId, required: 4, available: ids.length });
      preliminary.push(...ids.slice(0, 4).map((clubId, index) => ({ clubId, associationId, slot: index + 1, entry: "preliminary" })));
    }
  }
  return {
    seasonYear: 2027,
    preliminary,
    directGroups,
    libertadoresThirdQualifyingLosers: unique(libertadoresThirdQualifyingLosers).map(clubId => ({ clubId, associationId: null, entry: "group", source: "libertadores-phase-3-elimination" })),
    preliminaryClubCount: preliminary.length,
    directGroupClubCount: directGroups.length,
    missing,
    complete: missing.length === 0 && preliminary.length === 32 && directGroups.length === 12
  };
}

/** Vencedores da preliminar e clubes que descem da Libertadores completam os grupos. */
export function buildSudamericanaGroupEntrants({ preliminaryWinners = [], directGroups = [], libertadoresThirdQualifyingLosers = [] } = {}) {
  const winners = unique(preliminaryWinners);
  const direct = normalize(directGroups);
  const transferred = unique(libertadoresThirdQualifyingLosers);
  const clubs = unique([...winners, ...direct, ...transferred]);
  return {
    clubs,
    expected: 32,
    complete: winners.length === 16 && direct.length === 12 && transferred.length === 4 && clubs.length === 32,
    counts: { preliminaryWinners: winners.length, directGroups: direct.length, transferred: transferred.length, unique: clubs.length }
  };
}

/** Terceiros dos grupos da Libertadores disputam os playoffs da Sul-Americana. */
export function buildSudamericanaPlayoffEntrants(libertadoresGroupStandings = []) {
  const clubs = [];
  for (const group of libertadoresGroupStandings) {
    const third = group?.rows?.[2] ?? group?.[2] ?? null;
    const clubId = typeof third === "string" ? third : third?.clubId ?? third?.id;
    if (clubId) clubs.push(clubId);
  }
  return unique(clubs);
}


const CONMEBOL_GROUP_IDS = Object.freeze(["A","B","C","D","E","F","G","H"]);
const rankingPosition = clubId => CONMEBOL_RANKING_2027_COMPLETE[clubId] ?? Number.MAX_SAFE_INTEGER;
const rankClubs = clubs => [...clubs].sort((a,b) => rankingPosition(a)-rankingPosition(b) || String(a).localeCompare(String(b)));

export function buildLibertadoresGroupPots({
  directTeams = [], phase3Winners = [], libertadoresChampion, sudamericanaChampion
} = {}) {
  const direct = unique(directTeams);
  const qualifiers = unique(phase3Winners);
  if (direct.length !== 28 || qualifiers.length !== 4) {
    throw new RangeError("A fase de grupos da Libertadores exige 28 clubes diretos e quatro vencedores da Fase 3.");
  }
  if (!direct.includes(libertadoresChampion) || !direct.includes(sudamericanaChampion)) {
    throw new Error("Os campeões de 2026 precisam estar entre os 28 classificados diretos.");
  }
  const ranked = rankClubs(direct.filter(id => id !== libertadoresChampion));
  const pot1 = [libertadoresChampion, ...ranked.slice(0, 7)];
  const remaining = ranked.slice(7);
  const sudamericanaInPot1 = pot1.includes(sudamericanaChampion);
  const pot2 = sudamericanaInPot1
    ? remaining.slice(0, 8)
    : [sudamericanaChampion, ...remaining.filter(id => id !== sudamericanaChampion).slice(0, 7)];
  const used = new Set([...pot1, ...pot2]);
  const next = remaining.filter(id => !used.has(id));
  const pot3 = next.slice(0, 8);
  const pot4Direct = next.slice(8);
  if (pot1.length !== 8 || pot2.length !== 8 || pot3.length !== 8 || pot4Direct.length !== 4) {
    throw new Error("Não foi possível formar os quatro potes oficiais da Libertadores.");
  }
  return [
    pot1.map(clubId => ({ clubId, source: "direct" })),
    pot2.map(clubId => ({ clubId, source: "direct" })),
    pot3.map(clubId => ({ clubId, source: "direct" })),
    [...pot4Direct.map(clubId => ({ clubId, source: "direct" })),
      ...qualifiers.map(clubId => ({ clubId, source: "libertadores-phase3" }))]
  ];
}

export function buildSudamericanaGroupPots({
  directAndPreliminaryWinners = [], libertadoresPhase3Losers = []
} = {}) {
  const qualified = unique(directAndPreliminaryWinners);
  const losers = unique(libertadoresPhase3Losers);
  if (qualified.length !== 28 || losers.length !== 4) {
    throw new RangeError("A fase de grupos da Sul-Americana exige 28 classificados nacionais e quatro perdedores da Fase 3 da Libertadores.");
  }
  const ranked = rankClubs(qualified);
  return [
    ranked.slice(0, 8).map(clubId => ({ clubId, source: "national" })),
    ranked.slice(8, 16).map(clubId => ({ clubId, source: "national" })),
    ranked.slice(16, 24).map(clubId => ({ clubId, source: "national" })),
    [...ranked.slice(24, 28).map(clubId => ({ clubId, source: "national" })),
      ...losers.map(clubId => ({ clubId, source: "libertadores-phase3" }))]
  ];
}

function stableHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function drawConmebolGroups({
  pots = [], teamsById = {}, seed = "manager2027",
  allowSameCountryWithPhase3 = false, fixedGroupA = null
} = {}) {
  if (pots.length !== 4 || pots.some(pot => !Array.isArray(pot) || pot.length !== 8)) {
    throw new RangeError("O sorteio exige quatro potes com oito clubes cada.");
  }
  const groups = Object.fromEntries(CONMEBOL_GROUP_IDS.map(id => [id, { id, teams: [] }]));
  if (fixedGroupA) {
    const champion = pots[0].find(entry => (typeof entry === "string" ? entry : entry.clubId) === fixedGroupA);
    if (!champion) throw new Error("O campeão da Libertadores precisa estar no Pote 1 para ocupar o Grupo A.");
    groups.A.teams.push({ ...(typeof champion === "string" ? { clubId: champion } : champion), position: 1 });
  }
  const associationFor = clubId => {
    const team = teamsById[clubId] ?? {};
    return team.countryId || team.country || team.associationId || CONMEBOL_ASSOCIATION_BY_CLUB[clubId] || null;
  };
  const canPlace = (group, entry) => {
    const association = associationFor(entry.clubId);
    if (!association) return false;
    const same = group.teams.filter(item => associationFor(item.clubId) === association);
    if (!same.length) return true;
    if (!allowSameCountryWithPhase3 || same.length !== 1) return false;
    return entry.source === "libertadores-phase3" || same[0].source === "libertadores-phase3";
  };
  for (let potIndex = 0; potIndex < 4; potIndex += 1) {
    const pot = pots[potIndex].map(entry => typeof entry === "string" ? { clubId: entry, source: "direct" } : { ...entry });
    const ordered = pot
      .filter(entry => !(potIndex === 0 && fixedGroupA && entry.clubId === fixedGroupA))
      .sort((a,b) => stableHash(seed + a.clubId) - stableHash(seed + b.clubId));
    const groupOrder = [...CONMEBOL_GROUP_IDS].sort((a,b) => stableHash(seed + potIndex + a) - stableHash(seed + potIndex + b));
    const search = (index, usedGroups) => {
      if (index === ordered.length) return true;
      const entry = ordered[index];
      for (const groupId of groupOrder) {
        if (usedGroups.has(groupId)) continue;
        const group = groups[groupId];
        if (!canPlace(group, entry)) continue;
        group.teams.push({ ...entry, position: potIndex + 1 });
        usedGroups.add(groupId);
        if (search(index + 1, usedGroups)) return true;
        usedGroups.delete(groupId);
        group.teams.pop();
      }
      return false;
    };
    const occupied = potIndex === 0 && fixedGroupA ? new Set(["A"]) : new Set();
    if (!search(0, occupied)) {
      const missing = ordered.filter(entry => !associationFor(entry.clubId)).map(entry => entry.clubId);
      throw new Error(`Não foi possível concluir o sorteio no pote ${potIndex + 1}; associações ausentes: ${missing.join(", ") || "nenhuma"}.`);
    }
  }
  return Object.fromEntries(CONMEBOL_GROUP_IDS.map(id => [
    id, { id, teams: groups[id].teams.sort((a,b) => a.position-b.position) }
  ]));
}

const CONMEBOL_GROUP_DATES_2027 = Object.freeze([
  "2027-04-07", "2027-04-13", "2027-04-27",
  "2027-05-04", "2027-05-18", "2027-05-25"
]);
const CONMEBOL_GROUP_ROUNDS = Object.freeze([
  [[4,2],[3,1]], [[2,3],[1,4]], [[2,1],[4,3]],
  [[3,2],[4,1]], [[1,2],[3,4]], [[1,3],[2,4]]
]);

export function generateConmebolGroupFixtures({ competitionId, groups, dates = CONMEBOL_GROUP_DATES_2027 } = {}) {
  if (!competitionId || !groups || dates.length !== 6) throw new TypeError("Dados da fase de grupos inválidos.");
  const fixtures = [];
  for (const groupId of CONMEBOL_GROUP_IDS) {
    const group = groups[groupId];
    if (!group || group.teams?.length !== 4) throw new RangeError("Cada grupo precisa ter quatro clubes.");
    const byPosition = Object.fromEntries(group.teams.map(team => [team.position, team.clubId]));
    for (let round = 0; round < 6; round += 1) {
      CONMEBOL_GROUP_ROUNDS[round].forEach(([homePosition, awayPosition], index) => {
        fixtures.push({
          id: `${competitionId}-group-${groupId}-r${round + 1}-m${index + 1}`,
          competitionId, phase: "group", groupId, round: round + 1,
          home: byPosition[homePosition], away: byPosition[awayPosition],
          date: dates[round], status: "scheduled"
        });
      });
    }
  }
  return fixtures;
}


function readMatchGoals(result, side) {
  return Number(result?.[`${side}Goals`] ?? result?.[`${side}Score`] ?? result?.score?.[side] ?? 0);
}
function readCardCount(result, side, card) {
  const direct = result?.[`${side}${card}Cards`];
  const nested = result?.cards?.[side]?.[card.toLowerCase()];
  return Number(direct ?? nested ?? 0);
}
function groupResultMap(results) {
  if (Array.isArray(results)) return new Map(results.map(result => [result.matchId ?? result.id, result]));
  return new Map(Object.entries(results ?? {}));
}

export function calculateConmebolGroupStandings({ group, fixtures = [], results = {}, seed = "conmebol-2027" } = {}) {
  if (!group?.teams || group.teams.length !== 4) throw new RangeError("A tabela CONMEBOL exige um grupo com quatro clubes.");
  const resultMap = groupResultMap(results);
  const rows = new Map(group.teams.map(entry => {
    const clubId = typeof entry === "string" ? entry : entry.clubId;
    return [clubId, {
      clubId, played: 0, wins: 0, draws: 0, losses: 0,
      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0,
      redCards: 0, yellowCards: 0
    }];
  }));
  const completed = [];
  for (const fixture of fixtures) {
    const result = resultMap.get(fixture.id);
    if (!result || !rows.has(fixture.home) || !rows.has(fixture.away)) continue;
    const homeGoals = readMatchGoals(result, "home");
    const awayGoals = readMatchGoals(result, "away");
    if (!Number.isFinite(homeGoals) || !Number.isFinite(awayGoals)) continue;
    const home = rows.get(fixture.home), away = rows.get(fixture.away);
    home.played += 1; away.played += 1;
    home.goalsFor += homeGoals; home.goalsAgainst += awayGoals;
    away.goalsFor += awayGoals; away.goalsAgainst += homeGoals;
    home.redCards += readCardCount(result, "home", "Red");
    away.redCards += readCardCount(result, "away", "Red");
    home.yellowCards += readCardCount(result, "home", "Yellow");
    away.yellowCards += readCardCount(result, "away", "Yellow");
    if (homeGoals > awayGoals) { home.wins += 1; away.losses += 1; home.points += 3; }
    else if (homeGoals < awayGoals) { away.wins += 1; home.losses += 1; away.points += 3; }
    else { home.draws += 1; away.draws += 1; home.points += 1; away.points += 1; }
    completed.push({ fixture, homeGoals, awayGoals });
  }
  for (const row of rows.values()) row.goalDifference = row.goalsFor - row.goalsAgainst;

  const headToHead = (clubIds, targetId) => {
    const stats = { points: 0, goalDifference: 0, goalsFor: 0 };
    for (const match of completed) {
      const { fixture, homeGoals, awayGoals } = match;
      if (!clubIds.has(fixture.home) || !clubIds.has(fixture.away)) continue;
      if (fixture.home === targetId) {
        stats.goalsFor += homeGoals;
        stats.goalDifference += homeGoals - awayGoals;
        stats.points += homeGoals > awayGoals ? 3 : homeGoals === awayGoals ? 1 : 0;
      } else if (fixture.away === targetId) {
        stats.goalsFor += awayGoals;
        stats.goalDifference += awayGoals - homeGoals;
        stats.points += awayGoals > homeGoals ? 3 : awayGoals === homeGoals ? 1 : 0;
      }
    }
    return stats;
  };

  let tiedGroups = [];
  const byPoints = new Map();
  for (const row of rows.values()) byPoints.set(row.points, [...(byPoints.get(row.points) ?? []), row]);
  tiedGroups = [...byPoints.entries()].sort((a,b) => b[0]-a[0]).map(([,items]) => items);

  const refine = (groups, score, direction = "desc") => groups.flatMap(items => {
    if (items.length < 2) return [items];
    const keyed = new Map();
    const ids = new Set(items.map(row => row.clubId));
    for (const row of items) {
      const value = score(row, ids);
      keyed.set(value, [...(keyed.get(value) ?? []), row]);
    }
    const values = [...keyed.keys()].sort((a,b) => direction === "desc" ? b-a : a-b);
    return values.map(value => keyed.get(value));
  });

  tiedGroups = refine(tiedGroups, (row, ids) => headToHead(ids, row.clubId).points);
  // A cada novo empate, os critérios seguintes consideram somente os clubes ainda empatados.
  tiedGroups = refine(tiedGroups, (row, ids) => headToHead(ids, row.clubId).goalDifference);
  tiedGroups = refine(tiedGroups, (row, ids) => headToHead(ids, row.clubId).goalsFor);
  tiedGroups = refine(tiedGroups, row => row.goalDifference);
  tiedGroups = refine(tiedGroups, row => row.goalsFor);
  tiedGroups = refine(tiedGroups, row => row.redCards, "asc");
  tiedGroups = refine(tiedGroups, row => row.yellowCards, "asc");
  tiedGroups = tiedGroups.map(items => items.length > 1
    ? [...items].sort((a,b) => stableHash(seed + a.clubId)-stableHash(seed + b.clubId))
    : items);
  return tiedGroups.flat().map((row, index) => ({ ...row, rank: index + 1 }));
}


export function resolveConmebolTwoLegTie({ firstLeg, secondLeg } = {}) {
  if (!firstLeg?.home || !firstLeg?.away || !secondLeg?.home || !secondLeg?.away ||
      !firstLeg.result || !secondLeg.result) {
    throw new TypeError("A definição exige os resultados das duas partidas.");
  }
  if (firstLeg.home === firstLeg.away ||
      ![firstLeg.home, firstLeg.away].every(id => id === secondLeg.home || id === secondLeg.away)) {
    throw new Error("As duas partidas precisam envolver os mesmos dois clubes.");
  }
  const goals = new Map([[firstLeg.home,0],[firstLeg.away,0]]);
  goals.set(firstLeg.home, goals.get(firstLeg.home) + readMatchGoals(firstLeg.result, "home"));
  goals.set(firstLeg.away, goals.get(firstLeg.away) + readMatchGoals(firstLeg.result, "away"));
  goals.set(secondLeg.home, (goals.get(secondLeg.home) ?? 0) + readMatchGoals(secondLeg.result, "home"));
  goals.set(secondLeg.away, (goals.get(secondLeg.away) ?? 0) + readMatchGoals(secondLeg.result, "away"));
  const [home, away] = [...goals.entries()].sort((a,b) => b[1]-a[1]);
  const homePens = secondLeg.result.homePenalties ?? secondLeg.result.homePenaltiesScore ?? null;
  const awayPens = secondLeg.result.awayPenalties ?? secondLeg.result.awayPenaltiesScore ?? null;
  if (home[1] !== away[1]) {
    if (homePens !== null || awayPens !== null) throw new Error("Pênaltis só podem ser registrados com empate no agregado.");
    return { winner: home[0], loser: away[0], aggregate: Object.fromEntries(goals), decidedBy: "aggregate" };
  }
  if ((homePens === null) !== (awayPens === null)) throw new Error("O placar de pênaltis precisa informar os dois clubes.");
  if (homePens === null) {
    return { winner: null, loser: null, aggregate: Object.fromEntries(goals), decidedBy: null, requiresPenalties: true };
  }
  if (Number(homePens) === Number(awayPens)) throw new Error("A disputa de pênaltis precisa ter um vencedor.");
  const winner = Number(homePens) > Number(awayPens) ? secondLeg.home : secondLeg.away;
  const loser = winner === secondLeg.home ? secondLeg.away : secondLeg.home;
  return { winner, loser, aggregate: Object.fromEntries(goals), decidedBy: "penalties", requiresPenalties: false };
}


export function buildSudamericanaPlayoffFixtures({
  sudamericanaRunnerUps = [], libertadoresThirds = [],
  firstLegDate, secondLegDate
} = {}) {
  if (sudamericanaRunnerUps.length !== 8 || libertadoresThirds.length !== 8) {
    throw new RangeError("O playoff da Sul-Americana exige oito segundos colocados e oito terceiros da Libertadores.");
  }
  if (!firstLegDate || !secondLegDate) throw new TypeError("As datas dos dois jogos do playoff são obrigatórias.");
  const clubId = value => typeof value === "string" ? value : value.clubId;
  const runners = sudamericanaRunnerUps.map(clubId);
  const thirds = libertadoresThirds.map(clubId);
  if (new Set([...runners, ...thirds]).size !== 16) throw new Error("Os 16 clubes do playoff precisam ser únicos.");
  return runners.map((runnerUp, index) => {
    const libertadoresThird = thirds[7-index];
    const tie = String.fromCharCode(65 + index);
    return {
      tieId: `SUD-PLAYOFF-${tie}`,
      firstLeg: {
        id: `sul-americana-2027-playoff-${tie}-1`,
        competitionId: "sul-americana-2027", phase: "playoff",
        home: libertadoresThird, away: runnerUp, date: firstLegDate, status: "scheduled"
      },
      secondLeg: {
        id: `sul-americana-2027-playoff-${tie}-2`,
        competitionId: "sul-americana-2027", phase: "playoff",
        home: runnerUp, away: libertadoresThird, date: secondLegDate, status: "scheduled"
      }
    };
  });
}


export function rankConmebolGroupPlacements({ groups = {}, position, seed = "conmebol-performance", rankOffset = 0 } = {}) {
  if (![1,2,3].includes(position)) throw new RangeError("A posição deve ser primeiro, segundo ou terceiro lugar do grupo.");
  const rows = Object.values(groups).map(group => {
    const standings = group.standings ?? group.table ?? [];
    const row = standings.find(item => item.rank === position) ?? standings[position - 1] ?? null;
    return row ? { ...row, groupId: group.id } : null;
  }).filter(Boolean);
  if (rows.length !== 8) throw new RangeError("A classificação comparativa exige oito grupos completos.");
  return [...rows].sort((a,b) =>
    (b.points ?? 0)-(a.points ?? 0) ||
    (b.goalDifference ?? 0)-(a.goalDifference ?? 0) ||
    (b.goalsFor ?? 0)-(a.goalsFor ?? 0) ||
    (a.redCards ?? 0)-(b.redCards ?? 0) ||
    (a.yellowCards ?? 0)-(b.yellowCards ?? 0) ||
    stableHash(seed + a.clubId)-stableHash(seed + b.clubId)
  ).map((row,index) => ({ ...row, performanceRank: rankOffset + index + 1 }));
}
