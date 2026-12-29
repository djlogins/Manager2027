// Série B: dois acessos diretos e duas vagas decididas em playoffs entre 3º–6º.
import { createNationalLeagueEngine } from "./national-league-engine.js";
import { createMatchEngine } from "./match-engine.js";
import { getBrazilianNationalCompetition } from "../data/brazilian-national-competitions.js";

const COMPETITION_ID = "brasileirao-serie-b-2027";
const clone = value => JSON.parse(JSON.stringify(value));
const addDays = (value, days) => {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const unique = values => [...new Set(values.filter(Boolean))];

export function createSerieBSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], startDate = String(seasonYear) + "-03-20", roundIntervals = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100 ||
      !Array.isArray(teams) || teams.length !== 20 ||
      teams.some(team => !team?.id || !team?.name) ||
      new Set(teams.map(team => team.id)).size !== 20) {
    throw new TypeError("A Série B exige exatamente 20 clubes válidos.");
  }
  const league = createNationalLeagueEngine({
    competitionId: COMPETITION_ID, seasonYear, teams, startDate,
    calendar: { roundIntervals }, savedResults, relegationPlaces: 4
  });
  const playoffEngine = createMatchEngine(savedResults);
  const registeredRules = getBrazilianNationalCompetition(COMPETITION_ID);
  const teamsById = new Map(teams.map(team => [team.id, team]));

  function playoffFixtures() {
    const progress = league.getProgress();
    if (!progress.competitionComplete) return [];
    const standings = league.getStandings();
    const pairs = [[standings[2], standings[5]], [standings[3], standings[4]]];
    const lastLeagueDate = league.getFixtures().map(match => match.date).sort().at(-1) ?? startDate;
    const officialDates = registeredRules?.accessPlayoffDates ?? [];
    const firstDate = seasonYear === 2027 && officialDates[0]
      ? officialDates[0] : addDays(lastLeagueDate, 4);
    const secondDate = seasonYear === 2027 && officialDates[1]
      ? officialDates[1] : addDays(firstDate, 4);
    return pairs.flatMap(([higher, lower], index) => {
      if (!higher || !lower) return [];
      const tieId = "playoff-" + (index + 1);
      return [
        { id: COMPETITION_ID + "-" + seasonYear + "-" + tieId + "-L1", competitionId: COMPETITION_ID, seasonYear, phase: "playoff", tieId, leg: 1, round: 1, allowPenalties: true, home: lower.clubId, away: higher.clubId, date: firstDate, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: seasonYear === 2027 && officialDates[0] ? "official-cbf-access-playoff-date" : "game-generated" },
        { id: COMPETITION_ID + "-" + seasonYear + "-" + tieId + "-L2", competitionId: COMPETITION_ID, seasonYear, phase: "playoff", tieId, leg: 2, round: 2, allowPenalties: true, home: higher.clubId, away: lower.clubId, date: secondDate, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: seasonYear === 2027 ? "official-season-window" : "game-generated" }
      ];
    });
  }
  function getPlayoffResults() {
    return new Map(playoffEngine.getResults().map(result => [result.matchId, result]));
  }
  function tieOutcome(tieId, fixtures, results) {
    const legs = fixtures.filter(match => match.tieId === tieId).sort((a, b) => a.leg - b.leg);
    if (legs.length !== 2 || !legs.every(match => results.has(match.id))) return null;
    const first = legs[0], second = legs[1];
    const firstResult = results.get(first.id), secondResult = results.get(second.id);
    const firstTeam = first.home, secondTeam = first.away;
    const firstGoals = firstResult.homeGoals + secondResult.awayGoals;
    const secondGoals = firstResult.awayGoals + secondResult.homeGoals;
    if (firstGoals !== secondGoals) {
      const winner = firstGoals > secondGoals ? firstTeam : secondTeam;
      return { winner, loser: winner === firstTeam ? secondTeam : firstTeam, decidedBy: "aggregate-goal-difference" };
    }
    if (Number.isInteger(secondResult.homePenalties) && Number.isInteger(secondResult.awayPenalties) &&
        secondResult.homePenalties !== secondResult.awayPenalties) {
      const winner = secondResult.homePenalties > secondResult.awayPenalties ? second.home : second.away;
      return { winner, loser: winner === second.home ? second.away : second.home, decidedBy: "penalties" };
    }
    return { awaitingPenalties: true };
  }
  function getFixtures() {
    const results = getPlayoffResults();
    const fixtures = [...league.getFixtures(), ...playoffFixtures()];
    return fixtures.map(match => {
      const result = results.get(match.id);
      return {
        ...match,
        competitionId: COMPETITION_ID,
        homeName: teamsById.get(match.home)?.name ?? match.home,
        awayName: teamsById.get(match.away)?.name ?? match.away,
        ...(result ? { ...clone(result), status: "played" } : {})
      };
    });
  }
  function getResults() {
    const combined = [...league.getResults(), ...playoffEngine.getResults()];
    const byId = new Map(combined.map(result => [result.matchId, result]));
    return [...byId.values()].map(clone);
  }
  function getProgress() {
    const progress = league.getProgress();
    const fixtures = playoffFixtures();
    const results = getPlayoffResults();
    const firstTwo = league.getStandings().slice(0, 2).map(row => row.clubId);
    const outcomes = ["playoff-1", "playoff-2"].map(tieId => tieOutcome(tieId, fixtures, results));
    const playoffsComplete = progress.competitionComplete && outcomes.every(outcome => outcome?.winner);
    const playoffWinners = playoffsComplete ? outcomes.map(outcome => outcome.winner) : [];
    const playoffLosers = playoffsComplete ? outcomes.map(outcome => outcome.loser) : [];
    const promoted = playoffsComplete ? unique([...firstTwo, ...playoffWinners]) : [];
    const finalRanking = playoffsComplete
      ? unique([
        ...firstTwo,
        ...playoffWinners,
        ...playoffLosers,
        ...league.getStandings().slice(6).map(row => row.clubId)
      ])
      : null;
    return {
      ...progress,
      phases: [
        { id: "league", name: "Pontos corridos — 38 rodadas", state: progress.competitionComplete ? "completed" : progress.matchesPlayed ? "in-progress" : "scheduled", matches: league.getFixtures(), champion: progress.champion },
        { id: "playoff", name: "Playoffs de acesso — 3º x 6º e 4º x 5º", state: !progress.competitionComplete ? "pending" : playoffsComplete ? "completed" : "in-progress", matches: fixtures, promoted: playoffWinners }
      ],
      directPromoted: progress.competitionComplete ? firstTwo : [],
      promoted,
      playoffWinners,
      playoffLosers,
      relegated: progress.relegated,
      finalRanking,
      competitionComplete: playoffsComplete,
      totalMatches: 384,
      matchesPlayed: getResults().length
    };
  }
  function recordMatchResult(matchId, input) {
    const playoff = playoffFixtures().find(match => match.id === matchId);
    if (!playoff) return league.updateMatchResult(matchId, input);
    if (getPlayoffResults().has(matchId)) return { ok: false, reason: "match-already-played" };
    if (playoff.leg === 1 && (input?.homePenalties !== undefined || input?.awayPenalties !== undefined)) {
      return { ok: false, reason: "penalties-only-after-second-leg" };
    }
    if (playoff.leg === 2) {
      const first = playoffFixtures().find(match => match.tieId === playoff.tieId && match.leg === 1);
      const firstResult = getPlayoffResults().get(first?.id);
      if (!firstResult) return { ok: false, reason: "first-leg-required" };
      const aggregateHome = firstResult.homeGoals + (input?.awayGoals ?? 0);
      const aggregateAway = firstResult.awayGoals + (input?.homeGoals ?? 0);
      const penaltiesProvided = input?.homePenalties !== undefined && input?.awayPenalties !== undefined;
      if (aggregateHome === aggregateAway && !penaltiesProvided) return { ok: false, reason: "penalties-required" };
      if (aggregateHome !== aggregateAway && penaltiesProvided) return { ok: false, reason: "penalties-not-required" };
    }
    return playoffEngine.record(playoff, input);
  }
  function getTopScorers(limit = 10) {
    const scorers = new Map();
    for (const result of getResults()) for (const event of result.simulation?.events ?? []) {
      if (!["goal", "gol"].includes(event.type) || !event.playerId) continue;
      const row = scorers.get(event.playerId) ?? { playerId: event.playerId, playerName: event.playerName ?? "Jogador", clubId: event.teamId ?? null, clubName: event.teamName ?? event.teamId ?? "Clube", goals: 0 };
      row.goals++;
      scorers.set(event.playerId, row);
    }
    return [...scorers.values()].sort((a, b) => b.goals - a.goals || a.playerName.localeCompare(b.playerName, "pt-BR")).slice(0, limit).map(clone);
  }
  function getStatistics() {
    const results = getResults();
    const goals = results.reduce((sum, result) => sum + result.homeGoals + result.awayGoals, 0);
    return {
      totalMatches: 384,
      matchesPlayed: results.length,
      simulatedMatches: results.filter(result => result.simulation).length,
      goals,
      averageGoalsPerMatch: results.length ? Math.round(goals / results.length * 100) / 100 : 0,
      yellowCards: results.reduce((sum, result) => sum + Number(result.homeYellowCards ?? 0) + Number(result.awayYellowCards ?? 0), 0),
      redCards: results.reduce((sum, result) => sum + Number(result.homeRedCards ?? 0) + Number(result.awayRedCards ?? 0), 0)
    };
  }
  return Object.freeze({
    getFixtures,
    getAvailableMatches: getFixtures,
    recordMatchResult,
    getResults,
    getProgress,
    getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: teams.map(team => team.id) }],
    getStandings: () => league.getStandings(),
    getTopScorers,
    getStatistics,
    getRules: () => ({ directPromotionPlaces: 2, accessPlayoffPlaces: [3, 4, 5, 6], playoffMatches: 4, relegationPlaces: 4 }),
    getNationalPlaces: () => ({ status: "available-after-season", competitionId: COMPETITION_ID, promotedToSerieA: getProgress().promoted, relegatedToSerieC: getProgress().relegated }),
    getCoverage: () => "38 rodadas; dois acessos diretos e dois definidos em playoffs entre 3º–6º; quatro rebaixados."
  });
}
