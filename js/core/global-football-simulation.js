// Simulação autônoma de temporadas consecutivas em todas as competições cadastradas.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { getClubById, getClubsForCompetition } from "../data/clubs.js";
import { createSeasonEngine } from "./season-engine.js";
import { buildGlobalFixtureSchedule } from "./global-fixture-scheduler.js";
import { getBrazilianSeasonParticipants } from "./national-season-transition.js";
import { getItalianSeasonParticipants, getItalianSupercoppaParticipants } from "./italian-season-transition.js";
import { getSpanishSeasonParticipants, getSpanishSupercopaParticipants, getSpanishCopaDelReyParticipants } from "./spanish-season-transition.js";
import { getGermanPlayoffParticipants, getGermanSeasonParticipants } from "./german-season-transition.js";
import { getFrenchPlayoffParticipants, getFrenchSeasonParticipants } from "./french-season-transition.js";
import { getPortugalPlayoffParticipants, getPortugalSeasonParticipants } from "./portugal-season-transition.js";
import { getNetherlandsPlayoffParticipants, getNetherlandsSeasonParticipants } from "./netherlands-season-transition.js";
import { getSupercopaParticipants } from "./supercopa-do-brasil-engine.js";
import { getRecopaParticipants } from "./recopa-sul-americana-engine.js";
import { allocateConmebolSeason, collectConmebolNationalPlaces } from "./conmebol-qualification.js";
import { getParaguayContinentalPlaces } from "./paraguay-engine.js";
import { getColombiaContinentalPlaces } from "./colombia-engine.js";
import { getArgentinaContinentalPlaces } from "./argentina-engine.js";
import { getUruguayContinentalPlaces } from "./uruguay-engine.js";
import { getChilePlayoffSetup, getChileContinentalPlaces } from "./chile-qualification.js";
import { getEcuadorContinentalPlaces } from "./ecuador-engine.js";
import { simulateMatch } from "./match-simulation.js";
import { calculateCbfLeaguePoints, calculateCbfCupPoints, calculateConmebolCompetitionSeasonRecords, createCareerRankingsState, recordCareerRankingSeason } from "./club-rankings-engine.js";
function getChilePlayoffParticipantsForYear(state, year) {
  const comps = state?.seasons?.[String(year)]?.competitions ?? {};
  const setup = getChilePlayoffSetup({
    leagueProgress: comps["chile-primera-2027"]?.progressSnapshot,
    copaLigaProgress: comps["copa-de-la-liga-chile-2027"]?.progressSnapshot,
    copaChileProgress: comps["copa-chile-2027"]?.progressSnapshot,
    teams: getClubsForCompetition("chile-primera-2027")
  });
  return setup.status === "playoff-required" ? setup.participants : null;
}
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function addDay(value) {
  const date = new Date(value + "T12:00:00Z"); date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  return value;
}
function normalizeResults(results = []) {
  return Array.isArray(results) ? results.filter(item => item && typeof item.matchId === "string" && Number.isInteger(item.homeGoals) && Number.isInteger(item.awayGoals)) : [];
}
function strengthValue(value) {
  const strength = typeof value === "number" ? value : Number(value?.strength);
  return Number.isFinite(strength) && strength >= 1 && strength <= 100 ? strength : 70;
}
function yearFromMatchId(matchId, fallback) {
  const match = String(matchId).match(/(?:^|\D)(20\d{2})(?:\D|$)/);
  return match ? Number(match[1]) : fallback;
}
function dateForMatch(competitionId, matchId, seasonYear, participants = null) {
  try {
    return createSeasonEngine(competitionId, [], { seasonYear, participants }).getAvailableMatches().find(match => match.id === matchId) ?? null;
  } catch {
    return null;
  }
}
function recordSimulatedMatch(engine, match, simulated) {
  let recorded = engine.recordMatchResult(match.id, simulated);
  if (!recorded.ok && recorded.reason === "extra-time-required") {
    let hash = 0;
    for (const character of String(match.id)) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
    const extraTimeHomeGoals = hash % 3;
    const extraTimeAwayGoals = (hash >>> 4) % 3;
    simulated = { ...simulated, extraTimeHomeGoals, extraTimeAwayGoals };
    recorded = engine.recordMatchResult(match.id, simulated);
  }
  if (!recorded.ok && ["penalties-required","aggregate-tie-requires-penalties","draw-requires-penalties","extra-time-tie-requires-penalties"].includes(recorded.reason)) {
    let hash = 0;
    for (const character of String(match.id)) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
    const homePenalties = 4 + (hash % 3);
    let awayPenalties = 4 + ((hash >>> 3) % 3);
    if (awayPenalties === homePenalties) awayPenalties = awayPenalties === 6 ? 4 : awayPenalties + 1;
    recorded = engine.recordMatchResult(match.id, { ...simulated, homePenalties, awayPenalties });
  }
  if (!recorded.ok && recorded.reason === "penalties-not-required") {
    const { homePenalties: _homePenalties, awayPenalties: _awayPenalties, ...withoutPenalties } = simulated;
    recorded = engine.recordMatchResult(match.id, withoutPenalties);
  }
  return recorded;
}
function resultsForSeason(results, seasonYear) {
  return normalizeResults(results).filter(result => {
    if (Number(result.seasonYear) === seasonYear || String(result.date ?? "").startsWith(String(seasonYear) + "-")) return true;
    const matchId = String(result.matchId ?? "");
    return matchId.includes("-" + seasonYear + "-") || matchId.endsWith("-" + seasonYear);
  });
}
function mergeResults(existing, incoming) {
  const byId = new Map(existing.map(item => [item.matchId, item]));
  for (const item of incoming) byId.set(item.matchId, { ...(byId.get(item.matchId) ?? {}), ...item });
  return [...byId.values()];
}
export function simulateGlobalFootball(career, {
  fromDate, toDate, competitionIds = competitionCatalog.map(item => item.id),
  getPlayers = () => [], getTeamStrength = () => 70
} = {}) {
  if (!career || typeof career.id !== "string" || !career.id || !career.clubId ||
      !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      !Array.isArray(competitionIds) || typeof getPlayers !== "function" || typeof getTeamStrength !== "function") {
    return { ok: false, reason: "invalid-global-simulation-context" };
  }
  if (competitionIds.some(id => ["chile-primera-2027", "copa-de-la-liga-chile-2027", "copa-chile-2027"].includes(id)) &&
      !competitionIds.includes("chile4-playoff-2027")) {
    competitionIds = [...competitionIds, "chile4-playoff-2027"];
  }
  const frenchCompetitionIds = ["france-coupe-de-france-2026-27","france-ligue-3-2026-27","france-ligue-2-2026-27","france-ligue-3-ligue-2-barrage-2026-27","france-ligue-1-2026-27"];
  const portugalCompetitionIds = ["portugal-taca-de-portugal-2026-27","portugal-liga-1-2026-27","portugal-liga-2-2026-27","portugal-promotion-playoff-2026-27"];
  const netherlandsCompetitionIds = ["netherlands-knvb-beker-2026-27","netherlands-eredivisie-2026-27","netherlands-eerste-divisie-2026-27","netherlands-promotion-playoff-2026-27"];
  if (competitionIds.some(id => frenchCompetitionIds.includes(id))) {
    competitionIds = [...new Set([...competitionIds, ...frenchCompetitionIds])];
  }
  if (competitionIds.some(id => portugalCompetitionIds.includes(id))) {
    competitionIds = [...new Set([...competitionIds, ...portugalCompetitionIds])];
  }
  if (competitionIds.some(id => netherlandsCompetitionIds.includes(id))) {
    competitionIds = [...new Set([...competitionIds, ...netherlandsCompetitionIds])];
  }
  const previousState = career.globalFootballState?.version >= 1 && career.globalFootballState.competitions
    ? clone(career.globalFootballState)
    : { version: 2, createdAt: fromDate, updatedAt: fromDate, lastProcessedDate: null, competitions: {}, seasons: {}, lastSummary: null };
  previousState.version = 2;
  previousState.competitions ??= {};
  previousState.seasons ??= {};
  previousState.seasonParticipants ??= {};
  const summary = { fromDate, toDate, simulatedMatches: 0, backfilledMatches: 0, competitions: [], results: [] };
  // Um clube aparece em muitas partidas; calcular elenco e força uma única vez por avanço.
  const teamStrengthCache = new Map();
  const teamPlayersCache = new Map();
  const clubNameCache = new Map();
  const getCachedTeamStrength = clubId => {
    if (!teamStrengthCache.has(clubId)) teamStrengthCache.set(clubId, strengthValue(getTeamStrength(clubId)));
    return teamStrengthCache.get(clubId);
  };
  const getCachedPlayers = clubId => {
    if (!teamPlayersCache.has(clubId)) teamPlayersCache.set(clubId, getPlayers(clubId) ?? []);
    return teamPlayersCache.get(clubId);
  };
  const getCachedClubName = clubId => {
    if (!clubNameCache.has(clubId)) clubNameCache.set(clubId, getClubById(clubId)?.name ?? clubId);
    return clubNameCache.get(clubId);
  };
  const firstYear = Number(fromDate.slice(0, 4)), lastYear = Number(toDate.slice(0, 4));
  // Temporadas divididas (ex.: 2026/27) começam antes do ano civil da temporada.
  // Inclui a temporada catalogada quando sua janela cruza o período avançado, mesmo
  // que o ano da carreira ainda seja 2026.
  const splitYearSeasonYears = competitionCatalog
    .filter(item => competitionIds.includes(item.id) && item.calendarType === "split-year" &&
      Number(item.season) >= 2027 && validDate(item.startDate) && validDate(item.endDate) &&
      item.startDate <= toDate && item.endDate >= fromDate)
    .map(item => Number(item.season));
  const years = [...new Set([
    ...Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index),
    ...splitYearSeasonYears
  ])].sort((a, b) => a - b);

  // Completa temporadas anteriores ao ano atual quando um save antigo ainda não
  // contém as fases de acesso/rebaixamento necessárias para montar a nova temporada.
  for (let historicalYear = 2027; historicalYear < firstYear; historicalYear++) {
    const participants = getBrazilianSeasonParticipants(previousState, historicalYear);
    if (participants) previousState.seasonParticipants[String(historicalYear)] ??= clone(participants);
    const historicalFrench = getFrenchSeasonParticipants(previousState, historicalYear);
    if (historicalFrench) previousState.seasonParticipants[String(historicalYear)] = { ...(previousState.seasonParticipants[String(historicalYear)] ?? {}), ...clone(historicalFrench) };
    const historicalNetherlands = getNetherlandsSeasonParticipants(previousState, historicalYear);
    if (historicalNetherlands) previousState.seasonParticipants[String(historicalYear)] = { ...(previousState.seasonParticipants[String(historicalYear)] ?? {}), ...clone(historicalNetherlands) };
    const historicalPortugal = getPortugalSeasonParticipants(previousState, historicalYear);
    if (historicalPortugal) previousState.seasonParticipants[String(historicalYear)] = { ...(previousState.seasonParticipants[String(historicalYear)] ?? {}), ...clone(historicalPortugal) };
    for (const competition of competitionCatalog) {
      const competitionId = competition.id;
      const snapshot = previousState.seasons[String(historicalYear)]?.competitions?.[competitionId];
      const national = ["brasileirao-serie-a-2027","brasileirao-serie-b-2027","brasileirao-serie-c-2027","brasileirao-serie-d-2027"].includes(competitionId);
      const needsNationalRefresh = national && (
        !Array.isArray(snapshot?.finalRanking) ||
        (competitionId !== "brasileirao-serie-a-2027" && !Array.isArray(snapshot?.promoted)) ||
        (competitionId === "brasileirao-serie-d-2027" && !Array.isArray(snapshot?.qualifiedForNextSeason))
      );
      const needsContinentalSnapshot = [
        "germany-bundesliga-2026-27", "germany-2-bundesliga-2026-27", "germany-3-liga-2026-27", "germany-bundesliga-playoff-2026-27", "germany-2-bundesliga-playoff-2026-27",
        "france-coupe-de-france-2026-27", "france-ligue-3-2026-27", "france-ligue-3-ligue-2-barrage-2026-27", "france-ligue-2-2026-27", "france-ligue-1-2026-27",
        "portugal-taca-de-portugal-2026-27", "portugal-liga-1-2026-27", "portugal-liga-2-2026-27", "portugal-promotion-playoff-2026-27",
        "netherlands-knvb-beker-2026-27", "netherlands-eredivisie-2026-27", "netherlands-eerste-divisie-2026-27", "netherlands-promotion-playoff-2026-27",
        "paraguay-primera-2027", "copa-paraguay-2027",
        "liga-betplay-colombia-2027", "copa-betplay-colombia-2027",
        "liga-profesional-argentina-2027", "copa-argentina-2027",
        "uruguay-primera-2027", "copa-auf-uruguay-2027", "chile-primera-2027", "copa-de-la-liga-chile-2027", "copa-chile-2027", "chile4-playoff-2027",
        "liga-pro-ecuador-2027", "copa-ecuador-2027", "copa-intermedia-ecuador-2027"
      ].includes(competitionId) && !snapshot?.progressSnapshot;
      if (snapshot?.competitionComplete === true && Array.isArray(snapshot.finalRanking) &&
          !needsNationalRefresh && !needsContinentalSnapshot) continue;

      const allStoredHistoricalResults = normalizeResults(previousState.competitions[competitionId]?.results);
      let historicalResults = resultsForSeason(allStoredHistoricalResults, historicalYear);
      if (competitionId === career.competitionId) {
        historicalResults = mergeResults(historicalResults, resultsForSeason(career.matchResults, historicalYear));
      }
      if (competitionId === "copa-verde-2027") {
        historicalResults = mergeResults(
          mergeResults(historicalResults, resultsForSeason(previousState.competitions["copa-norte-2027"]?.results, historicalYear)),
          resultsForSeason(previousState.competitions["copa-centro-oeste-2027"]?.results, historicalYear)
        );
      }
      let historicalEngine;
      try {
        const historicalLibertadores = previousState.seasons[String(historicalYear)]?.competitions?.["libertadores-2027"]?.progressSnapshot;
        const historicalGermanPlayoff = getGermanPlayoffParticipants(previousState, historicalYear, competitionId);
        const historicalFrench = getFrenchSeasonParticipants(previousState, historicalYear);
        const historicalFrenchPlayoffs = getFrenchPlayoffParticipants(previousState, historicalYear, competitionId);
      const historicalParticipants = {
          ...(getBrazilianSeasonParticipants(previousState, historicalYear) ?? {}),
          ...(competitionId === "italy-supercoppa-2026-27" && getItalianSupercoppaParticipants(previousState, historicalYear) ? { italySupercoppa: getItalianSupercoppaParticipants(previousState, historicalYear) } : {}),
          ...(competitionId === "supercopa-do-brasil-2027" && getSupercopaParticipants(previousState, historicalYear)
            ? { supercopa: getSupercopaParticipants(previousState, historicalYear) } : {}),
          ...(competitionId === "italy-supercoppa-2026-27" && getItalianSupercoppaParticipants(previousState, historicalYear)
            ? { italySupercoppa: getItalianSupercoppaParticipants(previousState, historicalYear) } : {}),
          ...(competitionId === "recopa-sul-americana-2027" && getRecopaParticipants(previousState, historicalYear)
            ? { recopa: getRecopaParticipants(previousState, historicalYear) } : {}),
          ...(getChilePlayoffParticipantsForYear(previousState, historicalYear)
            ? { chile4Playoff: getChilePlayoffParticipantsForYear(previousState, historicalYear) } : {}),
          ...(historicalFrench ?? {}), ...(historicalFrenchPlayoffs ?? {}),
          ...(historicalPortugal ?? {}), ...(getPortugalPlayoffParticipants(previousState, historicalYear, competitionId) ?? {}),
          ...(competitionId === "germany-bundesliga-playoff-2026-27" && historicalGermanPlayoff ? { germanyBundesligaPlayoff: historicalGermanPlayoff } : {}),
          ...(competitionId === "germany-2-bundesliga-playoff-2026-27" && historicalGermanPlayoff ? { germany2BundesligaPlayoff: historicalGermanPlayoff } : {}),
          ...(competitionId === "sul-americana-2027" ? {
            libertadoresPhase3Losers: historicalLibertadores?.libertadoresPhase3Losers ?? [],
            libertadoresThirds: historicalLibertadores?.libertadoresThirds ?? []
          } : {})
        };
        historicalEngine = createSeasonEngine(competitionId, historicalResults, {
          seasonYear: historicalYear,
          participants: historicalParticipants
        });
      } catch {
        continue;
      }
      let guard = 0;
      while (guard++ < 30) {
        const pending = historicalEngine.getAvailableMatches()
          .filter(match => match.status !== "played" && validDate(previousState.fixtureSchedule?.[match.id] ?? match.date))
          .map(match => ({ ...match, date: previousState.fixtureSchedule?.[match.id] ?? match.date }))
          .sort((a, b) => a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id)));
        if (!pending.length) break;
        let recordedAny = false;
        for (const match of pending) {
          const homeStrength = getCachedTeamStrength(match.home);
          const awayStrength = getCachedTeamStrength(match.away);
          const simulated = simulateMatch({
            match,
            homeName: getCachedClubName(match.home),
            awayName: getCachedClubName(match.away),
            homeStrength, awayStrength,
            teamStrengths: { home: { clubId: match.home, strength: homeStrength }, away: { clubId: match.away, strength: awayStrength } },
            homePlayers: getCachedPlayers(match.home), awayPlayers: getCachedPlayers(match.away),
            seed: career.id + ":" + competitionId + ":" + match.id + ":history-" + historicalYear
          });
          if (!simulated.ok) continue;
          const recorded = recordSimulatedMatch(historicalEngine, match, simulated);
          if (!recorded.ok) continue;
          recordedAny = true;
          summary.backfilledMatches++;
        }
        if (!recordedAny) break;
      }
      const historicalFixturesById = new Map(historicalEngine.getAvailableMatches().map(match => [match.id, match]));
      const historicalResultsById = new Map(historicalResults.map(result => [result.matchId, result]));
      const allHistoricalResults = historicalEngine.getResults().map(result => {
        const fixture = historicalFixturesById.get(result.matchId);
        const priorResult = historicalResultsById.get(result.matchId);
        return {
          ...result,
          competitionId,
          seasonYear: historicalYear,
          date: previousState.fixtureSchedule?.[result.matchId] ?? fixture?.date ?? result.date ?? priorResult?.date ?? null,
          home: fixture?.home ?? result.home ?? priorResult?.home ?? null,
          away: fixture?.away ?? result.away ?? priorResult?.away ?? null,
          source: result.source ?? priorResult?.source ?? "global-history"
        };
      });
      previousState.competitions[competitionId] = {
        ...(previousState.competitions[competitionId] ?? {}),
        results: mergeResults(allStoredHistoricalResults, allHistoricalResults)
      };
      const progress = historicalEngine.getProgress();
      const promoted = Array.isArray(progress.promoted) ? progress.promoted :
        competitionId === "brasileirao-serie-b-2027" && progress.competitionComplete
          ? (progress.finalRanking ?? []).slice(0, 4) : null;
      previousState.seasons[String(historicalYear)] ??= { seasonYear: historicalYear, competitions: {} };
      previousState.seasons[String(historicalYear)].competitions[competitionId] = {
        competitionId,
        seasonYear: historicalYear,
        matchesWithResults: allHistoricalResults.length,
        standings: historicalEngine.getGroups().map(group => ({ groupId: group.id, name: group.name, rows: historicalEngine.getStandings(group.id) })),
        champion: progress.champion ?? null,
        relegated: progress.relegated ?? null,
        promoted,
        qualifiedForNextSeason: progress.qualifiedForNextSeason ?? progress.qualifiedFor2028D ?? null,
        finalRanking: progress.finalRanking ?? null,
        nationalPlaces: typeof historicalEngine.getNationalPlaces === "function" ? historicalEngine.getNationalPlaces() : null,
        ...(["paraguay-primera-2027", "copa-paraguay-2027", "liga-betplay-colombia-2027", "copa-betplay-colombia-2027", "liga-profesional-argentina-2027", "copa-argentina-2027", "uruguay-primera-2027", "copa-auf-uruguay-2027", "chile-primera-2027", "copa-de-la-liga-chile-2027", "copa-chile-2027", "chile4-playoff-2027", "liga-pro-ecuador-2027", "copa-ecuador-2027", "copa-intermedia-ecuador-2027", "germany-bundesliga-2026-27", "germany-2-bundesliga-2026-27", "germany-3-liga-2026-27", "germany-bundesliga-playoff-2026-27", "germany-2-bundesliga-playoff-2026-27", "france-coupe-de-france-2026-27", "france-ligue-1-2026-27", "france-ligue-2-2026-27", "france-ligue-3-2026-27", "france-ligue-3-ligue-2-barrage-2026-27", "portugal-taca-de-portugal-2026-27", "portugal-liga-1-2026-27", "portugal-liga-2-2026-27", "portugal-promotion-playoff-2026-27", "italy-serie-b-2026-27", "italy-serie-c-2026-27", "italy-coppa-italia-2026-27", "italy-supercoppa-2026-27", "copa-do-brasil-2027", "libertadores-2027", "sul-americana-2027", "recopa-sul-americana-2027"].includes(competitionId) ? { progressSnapshot: clone(progress) } : {}),
        competitionComplete: progress.competitionComplete === true,
        updatedAt: historicalYear + "-12-31"
      };
    }
    const nextParticipants = getBrazilianSeasonParticipants(previousState, historicalYear + 1);
    if (nextParticipants) previousState.seasonParticipants[String(historicalYear + 1)] = { ...(previousState.seasonParticipants[String(historicalYear + 1)] ?? {}), ...clone(nextParticipants) };
    const nextFrench = getFrenchSeasonParticipants(previousState, historicalYear + 1);
    if (nextFrench) previousState.seasonParticipants[String(historicalYear + 1)] = { ...(previousState.seasonParticipants[String(historicalYear + 1)] ?? {}), ...clone(nextFrench) };
    const nextPortugal = getPortugalSeasonParticipants(previousState, historicalYear + 1);
    if (nextPortugal) previousState.seasonParticipants[String(historicalYear + 1)] = { ...(previousState.seasonParticipants[String(historicalYear + 1)] ?? {}), ...clone(nextPortugal) };
  }
  const selectedCompetitionResults = [];
  const participantsByYear = new Map();
  const getParticipantsForYear = (year, competitionId = null) => {
    const base = participantsByYear.has(year)
      ? participantsByYear.get(year)
      : getBrazilianSeasonParticipants(previousState, year);
    const italian = getItalianSeasonParticipants(previousState, year);
    const german = getGermanSeasonParticipants(previousState, year);
    const germanBundesligaPlayoff = getGermanPlayoffParticipants(previousState, year, "germany-bundesliga-playoff-2026-27");
    const germanSecondPlayoff = getGermanPlayoffParticipants(previousState, year, "germany-2-bundesliga-playoff-2026-27");
    const spanish = getSpanishSeasonParticipants(previousState, year);
    const french = getFrenchSeasonParticipants(previousState, year);
    const netherlands = getNetherlandsSeasonParticipants(previousState, year);
    const netherlandsPlayoffs = getNetherlandsPlayoffParticipants(previousState, year);
    if (netherlands && !previousState.seasonParticipants[String(year)]) previousState.seasonParticipants[String(year)] = clone(netherlands);
    const portugal = getPortugalSeasonParticipants(previousState, year);
    const portugalPlayoffs = getPortugalPlayoffParticipants(previousState, year, competitionId);
    if (french) { previousState.seasonParticipants ??= {}; previousState.seasonParticipants[String(year)] = { ...(previousState.seasonParticipants[String(year)] ?? {}), ...clone(french) }; }
    const frenchPlayoffs = getFrenchPlayoffParticipants(previousState, year, competitionId);
    if (spanish) { previousState.seasonParticipants ??= {}; previousState.seasonParticipants[String(year)] ??= clone(spanish); }
    const spanishSupercopa = getSpanishSupercopaParticipants(previousState, year);
    const spanishCopa = getSpanishCopaDelReyParticipants(previousState, year);
    const combinedBase = { ...(base ?? {}), ...(french ?? {}), ...(netherlands ?? {}), ...(portugal ?? {}), ...(german ? { germanyBundesliga:german.germanyBundesliga, germany2Bundesliga:german.germany2Bundesliga, germany3Liga:german.germany3Liga } : {}), ...(italian ? { italySerieB: italian.serieB, ...(italian.serieC ? { italySerieC: italian.serieC } : {}) } : {}), ...(spanish ? { spainLaLiga: spanish.spainLaLiga, spainSegunda: spanish.spainSegunda, spainPrimeraFederacion: spanish.spainPrimeraFederacion } : {}) };
    if (Object.keys(combinedBase).length) participantsByYear.set(year, combinedBase);
    if (portugal && !previousState.seasonParticipants[String(year)]) previousState.seasonParticipants[String(year)] = clone(portugal);
    const supercopa = getSupercopaParticipants(previousState, year);
    const italianSupercoppa = getItalianSupercoppaParticipants(previousState, year);
    const recopa = getRecopaParticipants(previousState, year);
    const chile4Playoff = getChilePlayoffParticipantsForYear(previousState, year);
    const previousSeason = previousState.seasons[String(year - 1)];
    const conmebolAllocation = previousSeason?.conmebolAllocationNextSeason
      ?? previousSeason?.conmebolAllocation2028;
    const conmebol = conmebolAllocation?.competitions ? {
      libertadores: conmebolAllocation.competitions.libertadores ?? [],
      sudamericana: conmebolAllocation.competitions.sudamericana ?? [],
      complete: conmebolAllocation.complete,
      missing: conmebolAllocation.missing ?? []
    } : null;
    const participants = {
      ...combinedBase, ...(supercopa ? { supercopa } : {}), ...(italianSupercoppa ? { italySupercoppa: italianSupercoppa } : {}),
      ...(recopa ? { recopa } : {}), ...(portugalPlayoffs ?? {}), ...(netherlandsPlayoffs ?? {}),
      ...(germanBundesligaPlayoff ? { germanyBundesligaPlayoff:germanBundesligaPlayoff } : {}),
      ...(germanSecondPlayoff ? { germany2BundesligaPlayoff:germanSecondPlayoff } : {}),
      ...(spanishSupercopa ? { spainSupercoppa: spanishSupercopa } : {}),
      ...(spanishCopa ? { spainCopaDelRey: spanishCopa } : {}),
      ...(chile4Playoff ? { chile4Playoff } : {}), ...(frenchPlayoffs ?? {}),
      ...(conmebol ? { conmebol } : {})
    };
    return Object.keys(participants).length ? participants : null;
  };
  const scheduleOptions = {
    catalog: competitionCatalog.filter(item => competitionIds.includes(item.id)),
    futureSeasonYears: Math.max(0, lastYear - firstYear)
  };
  let pendingCompetitionYears = new Set();
  previousState.updatedAt ??= fromDate;
  previousState.scheduleRevision = Number(previousState.scheduleRevision) || 0;
  const refreshGlobalSchedule = () => {
    previousState.scheduleRevision++;
    const schedule = buildGlobalFixtureSchedule({ ...career, currentDate: validDate(career.currentDate) ? career.currentDate : fromDate, globalFootballState: previousState }, scheduleOptions);
    scheduledMatchById = new Map(schedule.fixtures.map(match => [match.id, match]));
    pendingCompetitionYears = new Set();
    const managerDismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
    for (const match of schedule.fixtures) {
      const isManagerMatch = !managerDismissed && match.competitionId !== "chile4-playoff-2027" &&
        (match.home === career.clubId || match.away === career.clubId);
      if (!isManagerMatch && match.status !== "played" && match.date <= toDate) {
        pendingCompetitionYears.add(match.competitionId + ":" + match.seasonYear);
      }
    }
    previousState.fixtureSchedule = {
      ...(previousState.fixtureSchedule ?? {}),
      ...schedule.scheduleByMatchId
    };
    previousState.fixtureScheduleConflicts = schedule.conflicts;
  };
  let scheduledMatchById = new Map();
  const refreshedParticipantYears = new Set();
  const refreshedSupercopaYears = new Set();
  const refreshedPhaseMatchIds = new Set();
  refreshGlobalSchedule();
  for (const competitionId of [...new Set(competitionIds)]) {
    const competition = competitionCatalog.find(item => item.id === competitionId);
    if (!competition) continue;
    const savedCompetition = previousState.competitions[competitionId] ?? {};
    let storedResults = normalizeResults(savedCompetition.results);
    if (competitionId === "copa-verde-2027") {
      storedResults = mergeResults(
        mergeResults(storedResults, normalizeResults(previousState.competitions["copa-norte-2027"]?.results)),
        normalizeResults(previousState.competitions["copa-centro-oeste-2027"]?.results)
      );
    }
    const metadataById = new Map(storedResults.map(result => [result.matchId, {
      competitionId, seasonYear: Number(result.seasonYear) || yearFromMatchId(result.matchId, firstYear),
      date: result.date ?? null, home: result.home ?? null, away: result.away ?? null,
      source: result.source ?? "global-ai"
    }]));
    if (competitionId === career.competitionId) {
      for (const result of normalizeResults(career.matchResults)) {
        const year = yearFromMatchId(result.matchId, Number(career.currentDate?.slice(0, 4)) || firstYear);
        const participants = getParticipantsForYear(year);
        const match = scheduledMatchById.get(result.matchId) ?? dateForMatch(competitionId, result.matchId, year, participants);
        metadataById.set(result.matchId, {
          competitionId, seasonYear: year, date: match?.date ?? result.date ?? null,
          home: match?.home ?? result.home ?? null, away: match?.away ?? result.away ?? null,
          source: "career-result"
        });
        storedResults = mergeResults(storedResults, [result]);
      }
    }
    for (const seasonYear of years) {
      if (seasonYear < 2027 || seasonYear > 2100) continue;
      const participants = getParticipantsForYear(seasonYear, competitionId);
      const continentalSnapshot = previousState.seasons[String(seasonYear)]?.competitions?.["libertadores-2027"]?.progressSnapshot;
      const competitionParticipants = {
        ...(participants ?? {}),
        ...(competitionId === "sul-americana-2027" ? {
          libertadoresPhase3Losers: continentalSnapshot?.libertadoresPhase3Losers ?? [],
          libertadoresThirds: continentalSnapshot?.libertadoresThirds ?? []
        } : {})
      };
      const hasNationalParticipants = participants &&
        ["serieA", "serieB", "serieC", "serieD"].every(key => Array.isArray(participants[key]));
      const hasSupercopaParticipants = Array.isArray(participants?.supercopa) || Array.isArray(participants?.italySupercoppa);
      const hasPortugalParticipants = Array.isArray(participants?.portugalPrimeiraLiga) && Array.isArray(participants?.portugalSegundaLiga);
      const existingSnapshot = previousState.seasons[String(seasonYear)]?.competitions?.[competitionId];
      let seasonResultFingerprint = JSON.stringify(resultsForSeason(storedResults, seasonYear).map(result => [
        result.matchId, result.homeGoals, result.awayGoals, result.homePenalties, result.awayPenalties
      ]));
      const participantsFingerprint = JSON.stringify(competitionParticipants);
      const pendingKey = competitionId + ":" + seasonYear;
      if (existingSnapshot?.resultsFingerprint === seasonResultFingerprint &&
          existingSnapshot?.participantsFingerprint === participantsFingerprint &&
          !pendingCompetitionYears.has(pendingKey)) continue;
      if (seasonYear >= 2028 &&
          ((hasNationalParticipants && !refreshedParticipantYears.has(seasonYear)) ||
           (hasSupercopaParticipants && !refreshedSupercopaYears.has(seasonYear)) ||
           (hasPortugalParticipants && !refreshedParticipantYears.has(seasonYear)))) {
        refreshGlobalSchedule();
        if (hasNationalParticipants) refreshedParticipantYears.add(seasonYear);
        if (hasSupercopaParticipants) refreshedSupercopaYears.add(seasonYear);
        if (hasPortugalParticipants) refreshedParticipantYears.add(seasonYear);
      }
      let engine;
      try {
        engine = createSeasonEngine(competitionId, storedResults, { seasonYear, participants: competitionParticipants });
      } catch {
        continue;
      }
      if (participants && ["serieA", "serieB", "serieC", "serieD"].every(key => Array.isArray(participants[key])) &&
          !previousState.seasonParticipants[String(seasonYear)]) {
        previousState.seasonParticipants[String(seasonYear)] = clone(participants);
      }
      const yearStart = `${seasonYear}-01-01`, yearEnd = `${seasonYear}-12-31`;
      const splitSeason = competition.calendarType === "split-year" &&
        validDate(competition.startDate) && validDate(competition.endDate);
      const seasonStart = splitSeason ? competition.startDate : yearStart;
      const seasonEnd = splitSeason ? competition.endDate : yearEnd;
      const rangeStart = fromDate > seasonStart ? fromDate : seasonStart;
      const rangeEnd = toDate < seasonEnd ? toDate : seasonEnd;
      if (rangeStart <= rangeEnd) {
        let cursor = rangeStart;
        while (cursor <= rangeEnd) {
          const dueMatches = engine.getAvailableMatches().map(match => {
            const scheduled = scheduledMatchById.get(match.id);
            return scheduled ? { ...match, date: scheduled.date, dateSource: scheduled.dateSource } : match;
          }).filter(match => validDate(match.date) && match.date <= cursor && match.status !== "played")
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
          for (const match of dueMatches) {
            const dismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
            if (!dismissed && competitionId !== "chile4-playoff-2027" && (match.home === career.clubId || match.away === career.clubId)) continue;
            const homeStrength = strengthValue(getTeamStrength(match.home));
            const awayStrength = strengthValue(getTeamStrength(match.away));
            const simulated = simulateMatch({
              match, homeName: getClubById(match.home)?.name ?? match.home,
              awayName: getClubById(match.away)?.name ?? match.away,
              homeStrength, awayStrength,
              teamStrengths: { home: { clubId: match.home, strength: homeStrength }, away: { clubId: match.away, strength: awayStrength } },
              homePlayers: getPlayers(match.home) ?? [], awayPlayers: getPlayers(match.away) ?? [],
              seed: career.id + ":" + competitionId + ":" + match.id + ":global-v2"
            });
            if (!simulated.ok) return { ok: false, reason: "global-match-simulation-failed", matchId: match.id };
            const recorded = recordSimulatedMatch(engine, match, simulated);
            if (!recorded.ok) return { ok: false, reason: recorded.reason ?? "global-match-record-failed", matchId: match.id };
            const resultWithMetadata = {
              ...engine.getResults().find(result => result.matchId === match.id),
              competitionId, seasonYear, date: match.date, home: match.home, away: match.away, source: "global-ai"
            };
            metadataById.set(match.id, { competitionId, seasonYear, date: match.date, home: match.home, away: match.away, source: "global-ai" });
            const liveCompetition = previousState.competitions[competitionId] ?? savedCompetition;
            previousState.competitions[competitionId] = {
              ...liveCompetition,
              results: mergeResults(normalizeResults(liveCompetition.results), [resultWithMetadata])
            };
            summary.simulatedMatches++;
            summary.results.push({ matchId: match.id, competitionId, seasonYear, date: match.date, home: match.home, away: match.away, homeGoals: simulated.homeGoals, awayGoals: simulated.awayGoals });
            const newlyUnlocked = engine.getAvailableMatches().filter(item =>
              item.status !== "played" && validDate(item.date) && !scheduledMatchById.has(item.id) &&
              !refreshedPhaseMatchIds.has(item.id)
            );
            if (newlyUnlocked.length) {
              newlyUnlocked.forEach(item => refreshedPhaseMatchIds.add(item.id));
              refreshGlobalSchedule();
            }
          }
          cursor = addDay(cursor);
        }
      }
      const allResults = engine.getResults().map(result => ({
        ...result, ...(metadataById.get(result.matchId) ?? {
          competitionId, seasonYear: yearFromMatchId(result.matchId, seasonYear), source: "career-result"
        })
      }));
      storedResults = allResults;
      seasonResultFingerprint = JSON.stringify(resultsForSeason(storedResults, seasonYear).map(result => [
        result.matchId, result.homeGoals, result.awayGoals, result.homePenalties, result.awayPenalties
      ]));
      const seasonResults = allResults.filter(result => Number(result.seasonYear) === seasonYear);
      const progress = engine.getProgress();
      // Alguns motores de competições eliminatórias ou legadas não expõem grupos/classificação.
      // O avanço global não pode falhar por uma API opcional ausente.
      const groupsResult = typeof engine.getGroups === "function" ? engine.getGroups() : [];
      const groups = Array.isArray(groupsResult) ? groupsResult : [];
      const standings = typeof engine.getStandings === "function"
        ? groups.map(group => ({ groupId: group.id, name: group.name, rows: engine.getStandings(group.id) ?? [] }))
        : [];
      previousState.seasons[String(seasonYear)] ??= { seasonYear, competitions: {} };
      const promoted = Array.isArray(progress.promoted) ? progress.promoted :
        competitionId === "brasileirao-serie-b-2027" && progress.competitionComplete
          ? (progress.finalRanking ?? []).slice(0, 4) : null;
      const qualifiedForNextSeason = progress.qualifiedForNextSeason ?? progress.qualifiedFor2028D ?? null;
      const nationalPlaces = typeof engine.getNationalPlaces === "function" ? engine.getNationalPlaces() : null;
      previousState.seasons[String(seasonYear)].competitions[competitionId] = {
        competitionId, seasonYear, matchesWithResults: seasonResults.length, standings,
        champion: progress.champion ?? null, relegated: progress.relegated ?? null,
        promoted, qualifiedForNextSeason, nationalPlaces,
        finalRanking: progress.finalRanking ?? null, competitionComplete: progress.competitionComplete === true,
        ...(["paraguay-primera-2027", "copa-paraguay-2027", "liga-betplay-colombia-2027", "copa-betplay-colombia-2027", "liga-profesional-argentina-2027", "copa-argentina-2027", "uruguay-primera-2027", "copa-auf-uruguay-2027", "chile-primera-2027", "copa-de-la-liga-chile-2027", "copa-chile-2027", "chile4-playoff-2027", "liga-pro-ecuador-2027", "copa-ecuador-2027", "copa-intermedia-ecuador-2027", "germany-bundesliga-2026-27", "germany-2-bundesliga-2026-27", "germany-3-liga-2026-27", "germany-bundesliga-playoff-2026-27", "germany-2-bundesliga-playoff-2026-27", "france-coupe-de-france-2026-27", "france-ligue-1-2026-27", "france-ligue-2-2026-27", "france-ligue-3-2026-27", "france-ligue-3-ligue-2-barrage-2026-27", "portugal-taca-de-portugal-2026-27", "portugal-liga-1-2026-27", "portugal-liga-2-2026-27", "portugal-promotion-playoff-2026-27", "italy-serie-b-2026-27", "italy-serie-c-2026-27", "italy-coppa-italia-2026-27", "italy-supercoppa-2026-27", "copa-do-brasil-2027", "libertadores-2027", "sul-americana-2027", "recopa-sul-americana-2027"].includes(competitionId) ? { progressSnapshot: clone(progress) } : {}),
        resultsFingerprint: seasonResultFingerprint,
        participantsFingerprint,
        updatedAt: rangeStart <= rangeEnd ? rangeEnd : null
      };
      if (["chile-primera-2027", "copa-de-la-liga-chile-2027", "copa-chile-2027", "libertadores-2027"].includes(competitionId)) refreshGlobalSchedule();
      if (competitionId === career.competitionId && seasonYear === lastYear) {
        selectedCompetitionResults.splice(0, selectedCompetitionResults.length,
          ...seasonResults.map(({ competitionId: _c, seasonYear: _y, date: _d, home: _h, away: _a, source: _s, ...result }) => result));
      }
    }
    previousState.competitions[competitionId] = { ...savedCompetition, results: storedResults };
    summary.competitions.push({
      competitionId, matchesSimulated: summary.results.filter(result => result.competitionId === competitionId).length,
      matchesWithResults: storedResults.length
    });
  }
  previousState.updatedAt = toDate;
  previousState.lastProcessedDate = !previousState.lastProcessedDate || toDate > previousState.lastProcessedDate ? toDate : previousState.lastProcessedDate;
  // Consolida as vagas nacionais depois que todos os motores do ano foram
  // processados; isso permite reunir classificações de liga e copa sem
  // presumir que um único campeonato fornece todas as vagas da associação.
  for (const year of years) {
    const season = previousState.seasons[String(year)];
    if (!season?.competitions) continue;
    const paraguayLeague = season.competitions["paraguay-primera-2027"];
    const paraguayCup = season.competitions["copa-paraguay-2027"];
    if (paraguayLeague?.progressSnapshot && paraguayCup?.progressSnapshot) {
      const paraguayPlaces = getParaguayContinentalPlaces({
        leagueProgress: paraguayLeague.progressSnapshot,
        cupProgress: paraguayCup.progressSnapshot,
        teams: getClubsForCompetition("paraguay-primera-2027")
      });
      if (paraguayPlaces.status === "completed") paraguayLeague.nationalPlaces = paraguayPlaces;
    }
    const colombiaLeague = season.competitions["liga-betplay-colombia-2027"];
    const colombiaCup = season.competitions["copa-betplay-colombia-2027"];
    if (colombiaLeague?.progressSnapshot && colombiaCup?.progressSnapshot) {
      const colombiaPlaces = getColombiaContinentalPlaces({
        leagueProgress: colombiaLeague.progressSnapshot,
        cupProgress: colombiaCup.progressSnapshot,
        teams: getClubsForCompetition("liga-betplay-colombia-2027")
      });
      if (colombiaPlaces.status === "completed") colombiaLeague.nationalPlaces = colombiaPlaces;
    }
    const argentinaLeague = season.competitions["liga-profesional-argentina-2027"];
    const argentinaCup = season.competitions["copa-argentina-2027"];
    if (argentinaLeague?.progressSnapshot && argentinaCup?.progressSnapshot) {
      const argentinaPlaces = getArgentinaContinentalPlaces({
        leagueProgress: argentinaLeague.progressSnapshot,
        cupProgress: argentinaCup.progressSnapshot,
        teams: getClubsForCompetition("liga-profesional-argentina-2027")
      });
      if (argentinaPlaces.status === "completed") argentinaLeague.nationalPlaces = argentinaPlaces;
    }
    const ecuadorLeague = season.competitions["liga-pro-ecuador-2027"];
    const ecuadorCup = season.competitions["copa-ecuador-2027"];
    const ecuadorIntermedia = season.competitions["copa-intermedia-ecuador-2027"];
    if (ecuadorLeague?.progressSnapshot && ecuadorCup?.progressSnapshot && ecuadorIntermedia?.progressSnapshot) {
      const ecuadorPlaces = getEcuadorContinentalPlaces({
        leagueProgress: ecuadorLeague.progressSnapshot,
        copaEcuadorProgress: ecuadorCup.progressSnapshot,
        copaIntermediaProgress: ecuadorIntermedia.progressSnapshot,
        teams: getClubsForCompetition("liga-pro-ecuador-2027")
      });
      if (ecuadorPlaces.status === "completed") ecuadorLeague.nationalPlaces = ecuadorPlaces;
    }
    const chileLeague = season.competitions["chile-primera-2027"];
    const chileLigaCup = season.competitions["copa-de-la-liga-chile-2027"];
    const chileCup = season.competitions["copa-chile-2027"];
    const chilePlayoff = season.competitions["chile4-playoff-2027"];
    if (chileLeague?.progressSnapshot && chileLigaCup?.progressSnapshot && chileCup?.progressSnapshot) {
      const chilePlaces = getChileContinentalPlaces({
        leagueProgress: chileLeague.progressSnapshot,
        copaLigaProgress: chileLigaCup.progressSnapshot,
        copaChileProgress: chileCup.progressSnapshot,
        playoffProgress: chilePlayoff?.progressSnapshot,
        teams: getClubsForCompetition("chile-primera-2027")
      });
      if (chilePlaces.status === "completed") chileLeague.nationalPlaces = chilePlaces;
    }
    const uruguayLeague = season.competitions["uruguay-primera-2027"];
    const uruguayCup = season.competitions["copa-auf-uruguay-2027"];
    if (uruguayLeague?.progressSnapshot && uruguayCup?.progressSnapshot) {
      const uruguayPlaces = getUruguayContinentalPlaces({
        leagueProgress: uruguayLeague.progressSnapshot,
        cupProgress: uruguayCup.progressSnapshot,
        teams: getClubsForCompetition("uruguay-primera-2027")
      });
      if (uruguayPlaces.status === "completed") uruguayLeague.nationalPlaces = uruguayPlaces;
    }
    const brazilianA = season.competitions["brasileirao-serie-a-2027"];
    const serieARanking = Array.isArray(brazilianA?.finalRanking) ? brazilianA.finalRanking : [];
    const relegatedFromA = brazilianA?.relegated ?? serieARanking.slice(-4);
    const eligibleBrazilianClubs = serieARanking.length === 20 && relegatedFromA.length === 4
      ? serieARanking.filter(id => !relegatedFromA.includes(id))
      : null;
    const eligibleByAssociation = eligibleBrazilianClubs ? { brazil: eligibleBrazilianClubs } : {};
    season.conmebolNationalPlaces = collectConmebolNationalPlaces(season, competitionCatalog, {
      eligibleByAssociation
    });
    const libertadoresChampion = season.competitions["libertadores-2027"]?.progressSnapshot?.champion ?? null;
    const sudamericanaChampion = season.competitions["sul-americana-2027"]?.progressSnapshot?.champion ?? null;
    season.continentalChampions = [libertadoresChampion, sudamericanaChampion].filter(Boolean);
    season.conmebolAllocationNextSeason = allocateConmebolSeason({
      seasonYear: year + 1,
      nationalPlaces: season.conmebolNationalPlaces,
      libertadoresChampion,
      sudamericanaChampion,
      eligibleByAssociation,
      requireContinentalChampions: true
    });
    if (year === 2027) season.conmebolAllocation2028 = clone(season.conmebolAllocationNextSeason);
  }
  // Registra pontos CBF de ligas e Copa do Brasil apenas com temporadas concluídas.
  // Cada competição gera um registro próprio para permitir somar as duas sem duplicar reprocessamentos.
  let rankingsState = career.rankingsState?.baselineYear === 2027
    ? clone(career.rankingsState)
    : createCareerRankingsState();
  const divisionByCompetition = {
    "brasileirao-serie-a-2027": "A",
    "brasileirao-serie-b-2027": "B",
    "brasileirao-serie-c-2027": "C",
    "brasileirao-serie-d-2027": "D"
  };
  for (const year of years) {
    const season = previousState.seasons[String(year)];
    if (!season?.competitions) continue;
    const cbfBySource = new Map(
      (rankingsState.cbfSeasonRecords ?? []).filter(row => row.year === year)
        .map(row => [row.clubId + ":" + (row.source ?? "legacy"), { ...row }])
    );

    for (const [competitionId, division] of Object.entries(divisionByCompetition)) {
      const snapshot = season.competitions[competitionId];
      if (!snapshot) continue;
      const complete = snapshot.competitionComplete === true;
      let rankingRows = null;
      if (complete && Array.isArray(snapshot.finalRanking) && snapshot.finalRanking.length) {
        rankingRows = snapshot.finalRanking.map(clubId => ({ clubId, played: 1 }));
      } else if (!complete && Array.isArray(snapshot.standings) && snapshot.standings.length === 1 &&
          Array.isArray(snapshot.standings[0]?.rows) &&
          snapshot.standings[0].rows.some(row => Number(row.played) > 0)) {
        rankingRows = snapshot.standings[0].rows;
      }
      if (!rankingRows?.length) continue;
      rankingRows.forEach((row, index) => {
        const clubId = typeof row === "string" ? row : row?.clubId;
        if (typeof clubId !== "string" || !clubId) return;
        if (!complete && Number(row.played) <= 0) return;
        const points = calculateCbfLeaguePoints({
          division, position: index + 1, participantCount: rankingRows.length
        });
        cbfBySource.set(clubId + ":" + competitionId, {
          clubId, points, source: competitionId, provisional: !complete
        });
      });
    }

    const cupSnapshot = season.competitions["copa-do-brasil-2027"];
    const cupProgress = cupSnapshot?.progressSnapshot;
    const cupComplete = cupSnapshot?.competitionComplete === true;
    const cupHasPlayedMatch = Array.isArray(cupProgress?.phases) && cupProgress.phases.some(phase =>
      (phase.matches ?? []).some(match => Number.isInteger(match.homeGoals) && Number.isInteger(match.awayGoals))
    );
    if (cupHasPlayedMatch) {
      const highestPhaseByClub = new Map();
      for (const phase of cupProgress.phases) {
        const phaseNumber = Number(String(phase.id ?? "").match(/phase-(\d+)/)?.[1]);
        if (!Number.isInteger(phaseNumber)) continue;
        for (const match of phase.matches ?? []) {
          for (const clubId of [match.home, match.away]) {
            if (typeof clubId !== "string" || !clubId) continue;
            highestPhaseByClub.set(clubId, Math.max(highestPhaseByClub.get(clubId) ?? 0, phaseNumber));
          }
        }
      }
      const champion = cupProgress.champion ?? cupSnapshot.champion ?? null;
      const runnerUp = cupProgress.runnerUp ?? null;
      for (const [clubId, phaseNumber] of highestPhaseByClub) {
        const stage = phaseNumber === 9
          ? (cupComplete ? (clubId === champion ? "champion" : clubId === runnerUp ? "runnerUp" : "phase-8") : "phase-8")
          : "phase-" + phaseNumber;
        const points = calculateCbfCupPoints(stage);
        cbfBySource.set(clubId + ":copa-do-brasil-2027", {
          clubId, points, source: "copa-do-brasil-2027", provisional: !cupComplete
        });
      }
    }

    const existingConmebol = (rankingsState.conmebolSeasonRecords ?? []).filter(row => row.year === year);
    const conmebolBySource = new Map(existingConmebol.map(row =>
      [row.clubId + ":" + (row.source ?? "legacy"), { ...row }]
    ));
    for (const [competitionId, competition] of [
      ["libertadores-2027", "libertadores"],
      ["sul-americana-2027", "sudamericana"]
    ]) {
      const progress = season.competitions[competitionId]?.progressSnapshot;
      if (!progress || !Array.isArray(progress.phases)) continue;
      for (const [key, row] of conmebolBySource) {
        if (row.source === competitionId) conmebolBySource.delete(key);
      }
      const records = calculateConmebolCompetitionSeasonRecords({
        competition, progress, source: competitionId
      });
      for (const row of records) {
        conmebolBySource.set(row.clubId + ":" + competitionId, row);
      }
    }

    // A convenção CONMEBOL concede 50 pontos anuais ao campeão da liga nacional.
    const domesticLeagueIds = [
      "brasileirao-serie-a-2027", "liga-profesional-argentina-2027",
      "division-profesional-bolivia-2027", "chile-primera-2027",
      "liga-betplay-colombia-2027", "liga-pro-ecuador-2027",
      "paraguay-primera-2027", "peru-liga-1-2027",
      "uruguay-primera-2027", "venezuela-liga-futve-2027"
    ];
    for (const competitionId of domesticLeagueIds) {
      const snapshot = season.competitions[competitionId];
      if (snapshot?.competitionComplete !== true) continue;
      const source = "domestic-league-champion:" + competitionId;
      for (const [key, row] of conmebolBySource) {
        if (row.source === source) conmebolBySource.delete(key);
      }
      if (typeof snapshot.champion === "string" && snapshot.champion) {
        conmebolBySource.set(snapshot.champion + ":" + source, {
          clubId: snapshot.champion, points: 50, source
        });
      }
    }

    if (!cbfBySource.size && !conmebolBySource.size) continue;
    const recorded = recordCareerRankingSeason(rankingsState, {
      year,
      cbfRecords: [...cbfBySource.values()],
      conmebolRecords: [...conmebolBySource.values()]
    });
    if (recorded.ok) rankingsState = recorded.state;
  }
  previousState.lastSummary = { fromDate, toDate, simulatedMatches: summary.simulatedMatches, competitions: summary.competitions, results: summary.results.slice(-40) };
  return {
    ok: true,
    career: {
      ...career, globalFootballState: previousState, rankingsState,
      ...(competitionIds.includes(career.competitionId) ? { matchResults: selectedCompetitionResults } : {}),
      season: lastYear, updatedAt: new Date().toISOString()
    },
    summary
  };
}
