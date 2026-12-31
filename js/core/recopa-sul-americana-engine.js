import { createMatchEngine } from "./match-engine.js";
import { getClubById } from "../data/clubs.js";

const COMPETITION_ID = "recopa-sul-americana-2027";
const OFFICIAL_2027 = Object.freeze([
  { id: "boca-juniors", name: "Boca Juniors" },
  { id: "palmeiras", name: "Palmeiras" }
]);

export function getRecopaParticipants(globalFootballState, seasonYear) {
  if (seasonYear === 2027) return OFFICIAL_2027.map(club => ({ ...club }));
  if (!Number.isInteger(seasonYear) || seasonYear < 2028 || seasonYear > 2100) return null;
  const previous = globalFootballState?.seasons?.[String(seasonYear - 1)]?.competitions ?? {};
  const libertadores = previous["libertadores-2027"]?.progressSnapshot;
  const sudamericana = previous["sul-americana-2027"]?.progressSnapshot;
  if (libertadores?.competitionComplete !== true || sudamericana?.competitionComplete !== true) return null;
  const libertadoresChampion = libertadores.finalRanking?.[0] ?? libertadores.champion;
  const sudamericanaChampion = sudamericana.finalRanking?.[0] ?? sudamericana.champion;
  if (!libertadoresChampion || !sudamericanaChampion || libertadoresChampion === sudamericanaChampion) return null;
  return [
    { id: sudamericanaChampion, name: getClubById(sudamericanaChampion)?.name ?? sudamericanaChampion },
    { id: libertadoresChampion, name: getClubById(libertadoresChampion)?.name ?? libertadoresChampion }
  ];
}

function normalizeParticipants(value) {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const clubs = value.map(item => {
    const id = typeof item === "string" ? item : item?.id;
    return { ...(typeof item === "string" ? {} : item), id, name: (typeof item === "object" && item?.name) || getClubById(id)?.name || id };
  });
  if (clubs.some(club => !club?.id) || clubs[0].id === clubs[1].id) return null;
  return clubs;
}

export function createRecopaSeasonEngine({ seasonYear = 2027, savedResults = [], participants = null } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const clubs = seasonYear === 2027 ? OFFICIAL_2027 : normalizeParticipants(participants);
  if (!clubs) throw new Error("A Recopa aguarda a conclusão da Libertadores e da Sul-Americana da temporada anterior.");
  const names = new Map(clubs.map(club => [club.id, club.name ?? club.id]));
  const official = seasonYear === 2027;
  const fixtures = [
    Object.freeze({
      id: `${COMPETITION_ID}-${seasonYear}-ida`, competitionId: COMPETITION_ID,
      phase: "final", round: 1, leg: 1, tieId: `recopa-${seasonYear}`,
      home: clubs[0].id, away: clubs[1].id,
      homeName: names.get(clubs[0].id), awayName: names.get(clubs[1].id),
      date: `${seasonYear}-02-18`, dateSource: official ? "conmebol-official-calendar" : "manager-generated-calendar",
      venue: official ? "La Bombonera" : "Estádio do campeão da Sul-Americana",
      city: official ? "Buenos Aires, Argentina" : "Mandante da Sul-Americana",
      kickoff: official ? "21:30" : null, status: "scheduled"
    }),
    Object.freeze({
      id: `${COMPETITION_ID}-${seasonYear}-volta`, competitionId: COMPETITION_ID,
      phase: "final", round: 1, leg: 2, tieId: `recopa-${seasonYear}`,
      home: clubs[1].id, away: clubs[0].id,
      homeName: names.get(clubs[1].id), awayName: names.get(clubs[0].id),
      date: `${seasonYear}-02-25`, dateSource: official ? "conmebol-official-calendar" : "manager-generated-calendar",
      venue: official ? "Allianz Parque" : "Estádio do campeão da Libertadores",
      city: official ? "São Paulo, Brasil" : "Mandante da Libertadores",
      kickoff: official ? "21:30" : null, status: "scheduled",
      allowExtraTime: true, allowExtraTimeOnAggregateTie: true, allowPenalties: true
    })
  ];
  const resultsEngine = createMatchEngine(savedResults);
  const getResults = () => resultsEngine.getResults();
  const getResultsMap = () => new Map(getResults().map(result => [result.matchId, result]));
  const getFixtures = () => fixtures.map(match => {
    const result = getResultsMap().get(match.id);
    return result ? { ...match, ...result, status: "played" } : { ...match };
  });

  function recordMatchResult(matchId, input) {
    const match = fixtures.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const hasExtraTime = input?.extraTimeHomeGoals !== undefined || input?.extraTimeAwayGoals !== undefined;
    const hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
    if (match.leg === 1) {
      if (hasExtraTime) return { ok: false, reason: "extra-time-not-allowed" };
      if (hasPenalties) return { ok: false, reason: "penalties-not-allowed" };
      return resultsEngine.record(match, input);
    }
    const first = getResultsMap().get(fixtures[0].id);
    if (!first) return { ok: false, reason: "first-leg-required" };
    if (!Number.isInteger(input?.homeGoals) || !Number.isInteger(input?.awayGoals) ||
        input.homeGoals < 0 || input.awayGoals < 0) return { ok: false, reason: "invalid-score" };
    let sudamericanaGoals = first.homeGoals + input.awayGoals;
    let libertadoresGoals = first.awayGoals + input.homeGoals;
    if (sudamericanaGoals === libertadoresGoals) {
      if (!hasExtraTime) return { ok: false, reason: "extra-time-required" };
      if (!Number.isInteger(input.extraTimeHomeGoals) || !Number.isInteger(input.extraTimeAwayGoals) ||
          input.extraTimeHomeGoals < 0 || input.extraTimeAwayGoals < 0) return { ok: false, reason: "invalid-extra-time" };
      libertadoresGoals += input.extraTimeHomeGoals;
      sudamericanaGoals += input.extraTimeAwayGoals;
      if (libertadoresGoals === sudamericanaGoals && !hasPenalties) {
        return { ok: false, reason: "aggregate-tie-requires-penalties" };
      }
      if (libertadoresGoals !== sudamericanaGoals && hasPenalties) {
        return { ok: false, reason: "penalties-not-required" };
      }
      if (hasPenalties && Number(input.homePenalties) === Number(input.awayPenalties)) {
        return { ok: false, reason: "invalid-penalty-decision" };
      }
    } else {
      if (hasExtraTime) return { ok: false, reason: "extra-time-not-required" };
      if (hasPenalties) return { ok: false, reason: "penalties-not-required" };
    }
    return resultsEngine.record(match, input);
  }

  function getProgress() {
    const results = getResultsMap();
    const first = results.get(fixtures[0].id);
    const second = results.get(fixtures[1].id);
    let champion = null, runnerUp = null, aggregateScore = null;
    if (first && second) {
      const sudamericanaGoals = first.homeGoals + second.awayGoals + (second.extraTimeAwayGoals ?? 0);
      const libertadoresGoals = first.awayGoals + second.homeGoals + (second.extraTimeHomeGoals ?? 0);
      aggregateScore = { sudamericana: sudamericanaGoals, libertadores: libertadoresGoals };
      if (sudamericanaGoals !== libertadoresGoals) {
        champion = sudamericanaGoals > libertadoresGoals ? clubs[0].id : clubs[1].id;
      } else if (second.homePenalties !== undefined && second.awayPenalties !== undefined) {
        champion = second.homePenalties > second.awayPenalties ? clubs[1].id : clubs[0].id;
      }
      if (champion) runnerUp = champion === clubs[0].id ? clubs[1].id : clubs[0].id;
    }
    const matches = getFixtures();
    const matchesPlayed = matches.filter(match => match.status === "played").length;
    return {
      phases: [{
        id: "final", name: "Final", state: champion ? "completed" : matchesPlayed ? "in-progress" : "scheduled",
        matches, note: "Dois jogos. Saldo agregado; sem gol qualificado. Empate no agregado: prorrogação de 30 minutos e, se necessário, pênaltis."
      }],
      champion, runnerUp, aggregateScore, competitionComplete: Boolean(champion),
      finalRanking: champion ? [champion, runnerUp] : null,
      matchesPlayed, matchesTotal: 2, clubs: 2
    };
  }

  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getGroups: () => [], getStandings: () => [],
    getTopScorers: () => [],
    getStatistics: () => ({ matchesPlayed: getProgress().matchesPlayed, matchesRemaining: 2 - getProgress().matchesPlayed }),
    getRules: () => ({
      format: "two-legged-final", awayGoals: false, extraTime: "30-minutes-on-aggregate-tie",
      penalties: "after-extra-time-if-still-tied", libertadoresChampionHostsSecondLeg: true
    }),
    getNationalPlaces: () => ({ status: "not-applicable" }),
    getCoverage: () => "Recopa Sul-Americana: campeão da Libertadores contra campeão da Sul-Americana, em dois jogos; campeão da Libertadores decide em casa."
  });
}
