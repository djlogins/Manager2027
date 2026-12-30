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

export function collectConmebolNationalPlaces(seasonSnapshot = {}, catalog = []) {
  const collected = Object.fromEntries(Object.keys(CONMEBOL_ASSOCIATIONS).map(id => [id, {
    libertadores: [], sudamericana: [], sources: []
  }]));
  for (const competition of catalog) {
    const associationId = competition.countryId
      ? String(competition.countryId).toLowerCase()
      : COUNTRY_ASSOCIATION[competition.country]
        ?? (/^(brasileirao-serie-|copa-do-brasil-|supercopa-do-brasil-)/.test(competition.id ?? "") ? "brazil" : null);
    if (!associationId || !collected[associationId]) continue;
    const saved = seasonSnapshot?.competitions?.[competition.id]?.nationalPlaces;
    const places = saved?.places ?? {};
    const lib = places.copaLibertadores2028?.clubs ?? places.libertadores?.clubs ?? [];
    const sul = places.copaSulAmericana2028?.clubs ?? places.copaSulAmericana?.clubs ?? places.sudamericana?.clubs ?? [];
    if (Array.isArray(lib) && lib.length) {
      collected[associationId].libertadores.push(...normalize(lib));
      collected[associationId].sources.push({ competitionId: competition.id, competition: "libertadores" });
    }
    if (Array.isArray(sul) && sul.length) {
      collected[associationId].sudamericana.push(...normalize(sul));
      collected[associationId].sources.push({ competitionId: competition.id, competition: "sudamericana" });
    }
  }
  for (const value of Object.values(collected)) {
    value.libertadores = unique(value.libertadores);
    value.sudamericana = unique(value.sudamericana);
  }

  // No Brasil, as duas vagas da Copa do Brasil têm prioridade própria.
  // A tabela completa da Série A funciona como fila de repasse quando há
  // sobreposição entre os finalistas da Copa e os classificados pela liga.
  const brazilCup = catalog.find(item => item.id === "copa-do-brasil-2027");
  const brazilLeague = catalog.find(item => item.id === "brasileirao-serie-a-2027");
  const cupPlaces = seasonSnapshot?.competitions?.[brazilCup?.id]?.nationalPlaces?.places?.copaLibertadores2028;
  const leaguePlaces = seasonSnapshot?.competitions?.[brazilLeague?.id]?.nationalPlaces?.places ?? {};
  const cupCandidates = normalize(cupPlaces?.clubs ?? []);
  const leagueRanking = normalize(
    leaguePlaces.brazilianLeagueRanking
      ?? leaguePlaces.copaSulAmericana2028?.clubs
      ?? leaguePlaces.copaLibertadores2028?.clubs
      ?? []
  );
  if (cupCandidates.length || leagueRanking.length) {
    collected.brazil.libertadores = unique([
      cupCandidates[0],
      ...leagueRanking.slice(0, 5),
      cupCandidates[1],
      ...leagueRanking.slice(5)
    ]);
    collected.brazil.sudamericana = unique(leagueRanking);
  }
  return collected;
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
  eligibleByAssociation = {}
} = {}) {
  const libertadores = [];
  const sudamericana = [];
  const missing = [];
  const origins = {};

  for (const [associationId, rules] of Object.entries(CONMEBOL_ASSOCIATIONS)) {
    const places = nationalPlaces[associationId] ?? {};
    const eligible = eligibleByAssociation[associationId] ?? null;
    const libRanking = rankedEligible(places.libertadores, eligible);
    const sulRanking = rankedEligible(places.sudamericana, eligible);
    if (libRanking.length < rules.libertadores) missing.push({ associationId, competition: "libertadores", required: rules.libertadores, available: libRanking.length });
    if (sulRanking.length < rules.sudamericana) missing.push({ associationId, competition: "sudamericana", required: rules.sudamericana, available: sulRanking.length });
    const lib = fillSlots(libRanking, rules.libertadores);
    const sul = fillSlots(sulRanking, rules.sudamericana, lib);
    if (lib.length < rules.libertadores && !missing.some(item => item.associationId === associationId && item.competition === "libertadores")) {
      missing.push({ associationId, competition: "libertadores", required: rules.libertadores, available: lib.length });
    }
    if (sul.length < rules.sudamericana && !missing.some(item => item.associationId === associationId && item.competition === "sudamericana")) {
      missing.push({ associationId, competition: "sudamericana", required: rules.sudamericana, available: sul.length });
    }
    libertadores.push(...lib.map((clubId, index) => ({ clubId, associationId, slot: index + 1, source: "national" })));
    sudamericana.push(...sul.map((clubId, index) => ({ clubId, associationId, slot: index + 1, source: "national" })));
    origins[associationId] = { libertadores: lib, sudamericana: sul };
  }

  const addChampion = (list, clubId, competition) => {
    if (!clubId) return;
    if (list.some(row => row.clubId === clubId)) {
      const row = list.find(item => item.clubId === clubId);
      row.source = "continental-champion-already-qualified";
      row.slot = 1;
      return;
    }
    const associationId = Object.entries(eligibleByAssociation).find(([, ids]) => ids?.includes(clubId))?.[0] ?? null;
    list.push({ clubId, associationId, slot: 0, source: "continental-champion" });
  };
  addChampion(libertadores, libertadoresChampion, "libertadores");
  addChampion(libertadores, sudamericanaChampion, "sudamericana");
  const continentalWinners = new Set([libertadoresChampion, sudamericanaChampion].filter(Boolean));
  for (let index = sudamericana.length - 1; index >= 0; index--) {
    if (continentalWinners.has(sudamericana[index].clubId)) sudamericana.splice(index, 1);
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
