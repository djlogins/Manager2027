// Formato da Série C com 28 clubes: dois grupos de 14, quadrangulares e seis rebaixados.
import { createNationalLeagueEngine } from "./national-league-engine.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "brasileirao-serie-c-2027";
const clone = value => JSON.parse(JSON.stringify(value));
const addDays = (value, days) => {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const unique = values => [...new Set(values.filter(Boolean))];

export function createSerieCSeasonEngine2028({ seasonYear = 2028, savedResults = [], clubs = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2028 || seasonYear > 2100 ||
      !Array.isArray(clubs) || clubs.length !== 28 ||
      clubs.some(club => !club?.id || !club?.name) ||
      new Set(clubs.map(club => club.id)).size !== 28) {
    throw new TypeError("A Série C a partir de 2028 exige exatamente 28 clubes válidos.");
  }

  const ordered = [...clubs].sort((a, b) =>
    String(a.state ?? "").localeCompare(String(b.state ?? "")) ||
    String(a.name).localeCompare(String(b.name), "pt-BR") ||
    a.id.localeCompare(b.id)
  );
  const groupAClubs = ordered.filter((_, index) => index % 2 === 0);
  const groupBClubs = ordered.filter((_, index) => index % 2 === 1);
  const clubsById = new Map(clubs.map(club => [club.id, club]));
  const startDate = String(seasonYear) + "-04-04";
  const firstA = createNationalLeagueEngine({
    competitionId: COMPETITION_ID + "-grupo-a",
    seasonYear,
    teams: groupAClubs,
    startDate,
    savedResults,
    relegationPlaces: 3
  });
  const firstB = createNationalLeagueEngine({
    competitionId: COMPETITION_ID + "-grupo-b",
    seasonYear,
    teams: groupBClubs,
    startDate,
    savedResults,
    relegationPlaces: 3
  });
  const finalMatchEngine = createMatchEngine(savedResults);
  let quadrangularA = null;
  let quadrangularB = null;

  const firstPhaseComplete = () =>
    firstA.getProgress().competitionComplete && firstB.getProgress().competitionComplete;

  function ensureQuadrangulars() {
    if (quadrangularA || !firstPhaseComplete()) return;
    const groupA = firstA.getStandings().slice(0, 4).map(row => clubsById.get(row.clubId));
    const groupB = firstB.getStandings().slice(0, 4).map(row => clubsById.get(row.clubId));
    const lastDate = [...firstA.getFixtures(), ...firstB.getFixtures()]
      .map(match => match.date).sort().at(-1);
    const secondStart = addDays(lastDate ?? startDate, 7);
    quadrangularA = createNationalLeagueEngine({
      competitionId: COMPETITION_ID + "-quadrangular-a",
      seasonYear,
      teams: groupA,
      startDate: secondStart,
      savedResults,
      relegationPlaces: 0
    });
    quadrangularB = createNationalLeagueEngine({
      competitionId: COMPETITION_ID + "-quadrangular-b",
      seasonYear,
      teams: groupB,
      startDate: secondStart,
      savedResults,
      relegationPlaces: 0
    });
  }

  const secondPhaseComplete = () => {
    ensureQuadrangulars();
    return Boolean(quadrangularA && quadrangularB &&
      quadrangularA.getProgress().competitionComplete &&
      quadrangularB.getProgress().competitionComplete);
  };
  function secondPhaseLeaders() {
    if (!secondPhaseComplete()) return [];
    return [quadrangularA.getStandings()[0]?.clubId, quadrangularB.getStandings()[0]?.clubId].filter(Boolean);
  }
  function finalFixtures() {
    const leaders = secondPhaseLeaders();
    if (leaders.length !== 2) return [];
    const campaign = [
      ...firstA.getStandings(),
      ...firstB.getStandings(),
      ...quadrangularA.getStandings(),
      ...quadrangularB.getStandings()
    ];
    const scoreByClub = new Map();
    for (const row of campaign) {
      const current = scoreByClub.get(row.clubId) ?? { points: 0, goalDifference: 0, goalsFor: 0 };
      current.points += row.points;
      current.goalDifference += row.goalDifference;
      current.goalsFor += row.goalsFor;
      scoreByClub.set(row.clubId, current);
    }
    const [one, two] = leaders;
    const oneScore = scoreByClub.get(one) ?? { points: 0, goalDifference: 0, goalsFor: 0 };
    const twoScore = scoreByClub.get(two) ?? { points: 0, goalDifference: 0, goalsFor: 0 };
    const secondLegHome = oneScore.points !== twoScore.points
      ? (oneScore.points > twoScore.points ? one : two)
      : oneScore.goalDifference !== twoScore.goalDifference
        ? (oneScore.goalDifference > twoScore.goalDifference ? one : two)
        : oneScore.goalsFor >= twoScore.goalsFor ? one : two;
    const firstLegHome = secondLegHome === one ? two : one;
    const firstDate = addDays([...quadrangularA.getFixtures(), ...quadrangularB.getFixtures()].map(match => match.date).sort().at(-1), 7);
    const secondDate = addDays(firstDate, 7);
    return [
      { id: COMPETITION_ID + "-" + seasonYear + "-final-1", competitionId: COMPETITION_ID, seasonYear, phase: "final", round: 1, leg: 1, home: firstLegHome, away: secondLegHome, date: firstDate, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated", allowPenalties: true },
      { id: COMPETITION_ID + "-" + seasonYear + "-final-2", competitionId: COMPETITION_ID, seasonYear, phase: "final", round: 2, leg: 2, home: secondLegHome, away: firstLegHome, date: secondDate, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated", allowPenalties: true }
    ];
  }
  const finalOutcome = () => {
    const fixtures = finalFixtures();
    const results = new Map(finalMatchEngine.getResults().map(result => [result.matchId, result]));
    if (fixtures.length !== 2 || !fixtures.every(match => results.has(match.id))) return null;
    const [first, second] = fixtures;
    const a = results.get(first.id), b = results.get(second.id);
    const clubsInFinal = [first.home, first.away];
    const points = { [clubsInFinal[0]]: 0, [clubsInFinal[1]]: 0 };
    for (const [match, result] of [[first, a], [second, b]]) {
      if (result.homeGoals > result.awayGoals) points[match.home] += 3;
      else if (result.homeGoals < result.awayGoals) points[match.away] += 3;
      else { points[match.home]++; points[match.away]++; }
    }
    if (points[clubsInFinal[0]] !== points[clubsInFinal[1]]) {
      const winner = points[clubsInFinal[0]] > points[clubsInFinal[1]] ? clubsInFinal[0] : clubsInFinal[1];
      return { winner, loser: winner === clubsInFinal[0] ? clubsInFinal[1] : clubsInFinal[0], decidedBy: "points" };
    }
    const goals = {
      [clubsInFinal[0]]: a.homeGoals + b.awayGoals,
      [clubsInFinal[1]]: a.awayGoals + b.homeGoals
    };
    if (goals[clubsInFinal[0]] !== goals[clubsInFinal[1]]) {
      const winner = goals[clubsInFinal[0]] > goals[clubsInFinal[1]] ? clubsInFinal[0] : clubsInFinal[1];
      return { winner, loser: winner === clubsInFinal[0] ? clubsInFinal[1] : clubsInFinal[0], decidedBy: "aggregate-goal-difference" };
    }
    if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
      const winner = b.homePenalties > b.awayPenalties ? second.home : second.away;
      return { winner, loser: winner === second.home ? second.away : second.home, decidedBy: "penalties" };
    }
    return { awaitingPenalties: true };
  };
  function getFixtures() {
    ensureQuadrangulars();
    const fixtures = [
      ...firstA.getFixtures(),
      ...firstB.getFixtures(),
      ...(quadrangularA?.getFixtures() ?? []),
      ...(quadrangularB?.getFixtures() ?? []),
      ...finalFixtures()
    ];
    const results = new Map(finalMatchEngine.getResults().map(result => [result.matchId, result]));
    return fixtures.map(match => {
      const result = results.get(match.id);
      const home = clubsById.get(match.home), away = clubsById.get(match.away);
      return {
        ...match,
        competitionId: COMPETITION_ID,
        homeName: home?.name ?? match.home,
        awayName: away?.name ?? match.away,
        ...(result ? { ...clone(result), status: "played" } : {})
      };
    });
  }
  function getResults() {
    ensureQuadrangulars();
    const combined = [
      ...firstA.getResults(), ...firstB.getResults(),
      ...(quadrangularA?.getResults() ?? []),
      ...(quadrangularB?.getResults() ?? []),
      ...finalMatchEngine.getResults()
    ];
    const byId = new Map(combined.map(result => [result.matchId, result]));
    return [...byId.values()].map(clone);
  }
  function getProgress() {
    ensureQuadrangulars();
    const firstAProgress = firstA.getProgress(), firstBProgress = firstB.getProgress();
    const firstComplete = firstAProgress.competitionComplete && firstBProgress.competitionComplete;
    const relegated = firstComplete ? [
      ...firstA.getStandings().slice(-3).map(row => row.clubId),
      ...firstB.getStandings().slice(-3).map(row => row.clubId)
    ] : null;
    const qualified = firstComplete ? [
      ...firstA.getStandings().slice(0, 4).map(row => row.clubId),
      ...firstB.getStandings().slice(0, 4).map(row => row.clubId)
    ] : [];
    const secondComplete = secondPhaseComplete();
    const promoted = secondComplete ? [
      ...quadrangularA.getStandings().slice(0, 2).map(row => row.clubId),
      ...quadrangularB.getStandings().slice(0, 2).map(row => row.clubId)
    ] : [];
    const outcome = finalOutcome();
    const competitionComplete = Boolean(outcome?.winner);
    const allMatches = getFixtures();
    const matchesPlayed = getResults().length;
    let finalRanking = null;
    if (competitionComplete) {
      const qA = quadrangularA.getStandings(), qB = quadrangularB.getStandings();
      const safeA = firstA.getStandings().slice(4, 11).map(row => row.clubId);
      const safeB = firstB.getStandings().slice(4, 11).map(row => row.clubId);
      const relegatedA = firstA.getStandings().slice(-3).map(row => row.clubId);
      const relegatedB = firstB.getStandings().slice(-3).map(row => row.clubId);
      finalRanking = unique([
        outcome.winner, outcome.loser,
        ...promoted.filter(id => id !== outcome.winner && id !== outcome.loser),
        ...qA.slice(2, 4).map(row => row.clubId),
        ...qB.slice(2, 4).map(row => row.clubId),
        ...safeA, ...safeB,
        ...relegatedA, ...relegatedB
      ]);
    }
    return {
      competitionId: COMPETITION_ID,
      seasonYear,
      totalMatches: 390,
      matchesPlayed,
      competitionComplete,
      champion: outcome?.winner ?? null,
      runnerUp: outcome?.loser ?? null,
      promoted,
      relegated,
      qualified,
      firstPhaseComplete: firstComplete,
      secondPhaseComplete: secondComplete,
      finalRanking,
      phases: [
        { id: "first", name: "Primeira fase — dois grupos de 14", state: firstComplete ? "completed" : matchesPlayed ? "in-progress" : "scheduled", groups: [
          { id: "A", name: "Grupo A", clubIds: groupAClubs.map(club => club.id), standings: firstA.getStandings() },
          { id: "B", name: "Grupo B", clubIds: groupBClubs.map(club => club.id), standings: firstB.getStandings() }
        ], qualified, relegated },
        { id: "quadrangular", name: "Segunda fase — dois quadrangulares", state: !firstComplete ? "pending" : secondComplete ? "completed" : "in-progress", groups: [
          ...(quadrangularA ? [{ id: "QA", name: "Grupo A", standings: quadrangularA.getStandings() }] : []),
          ...(quadrangularB ? [{ id: "QB", name: "Grupo B", standings: quadrangularB.getStandings() }] : [])
        ], promoted },
        { id: "final", name: "Final — ida e volta", state: !secondComplete ? "pending" : competitionComplete ? "completed" : "scheduled", matches: allMatches.filter(match => match.phase === "final"), champion: outcome?.winner ?? null }
      ]
    };
  }
  function getStandings(groupId = "A") {
    ensureQuadrangulars();
    if (groupId === "A" || groupId === "grupo-a") return firstA.getStandings();
    if (groupId === "B" || groupId === "grupo-b") return firstB.getStandings();
    if (groupId === "QA" || groupId === "quadrangular-a") return quadrangularA?.getStandings() ?? [];
    if (groupId === "QB" || groupId === "quadrangular-b") return quadrangularB?.getStandings() ?? [];
    return [];
  }
  function getGroups() {
    ensureQuadrangulars();
    return [
      { id: "A", name: "Grupo A", clubIds: groupAClubs.map(club => club.id) },
      { id: "B", name: "Grupo B", clubIds: groupBClubs.map(club => club.id) },
      ...(quadrangularA ? [{ id: "QA", name: "Quadrangular A", clubIds: quadrangularA.getStandings().map(row => row.clubId) }] : []),
      ...(quadrangularB ? [{ id: "QB", name: "Quadrangular B", clubIds: quadrangularB.getStandings().map(row => row.clubId) }] : [])
    ];
  }
  function recordMatchResult(matchId, input) {
    const match = getFixtures().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    if (getResults().some(result => result.matchId === matchId)) return { ok: false, reason: "match-already-played" };
    if (match.phase === "final") {
      const finals = finalFixtures();
      if (match.leg === 1 && (input?.homePenalties !== undefined || input?.awayPenalties !== undefined)) return { ok: false, reason: "penalties-only-after-second-leg" };
      if (match.leg === 2) {
        const first = finals.find(item => item.leg === 1);
        const firstResult = finalMatchEngine.getResults().find(item => item.matchId === first.id);
        if (!firstResult) return { ok: false, reason: "first-leg-required" };
        const aggregateA = firstResult.homeGoals + (input?.awayGoals ?? 0);
        const aggregateB = firstResult.awayGoals + (input?.homeGoals ?? 0);
        const penaltiesProvided = input?.homePenalties !== undefined && input?.awayPenalties !== undefined;
        if (aggregateA === aggregateB && !penaltiesProvided) return { ok: false, reason: "penalties-required" };
        if (aggregateA !== aggregateB && penaltiesProvided) return { ok: false, reason: "penalties-not-required" };
      }
      return finalMatchEngine.record(match, input);
    }
    ensureQuadrangulars();
    const firstAIds = new Set(firstA.getFixtures().map(item => item.id));
    const firstBIds = new Set(firstB.getFixtures().map(item => item.id));
    const qAIds = new Set(quadrangularA?.getFixtures().map(item => item.id) ?? []);
    const qBIds = new Set(quadrangularB?.getFixtures().map(item => item.id) ?? []);
    if (firstAIds.has(matchId)) return firstA.recordMatchResult(matchId, input);
    if (firstBIds.has(matchId)) return firstB.recordMatchResult(matchId, input);
    if (qAIds.has(matchId)) return quadrangularA.recordMatchResult(matchId, input);
    if (qBIds.has(matchId)) return quadrangularB.recordMatchResult(matchId, input);
    return { ok: false, reason: "match-not-available" };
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
      totalMatches: 390,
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
    getGroups,
    getStandings,
    getTopScorers,
    getStatistics,
    getRules: () => ({
      format: "28 clubes em dois grupos de 14; turno e returno; quatro melhores de cada grupo avançam",
      firstPhase: { groups: 2, clubsPerGroup: 14, rounds: 26, relegatedPerGroup: 3 },
      secondPhase: { groups: 2, clubsPerGroup: 4, rounds: 6, promotedPerGroup: 2 },
      final: "ida e volta, pontos, saldo agregado e pênaltis",
      promotionPlaces: 4,
      relegationPlaces: 6
    }),
    getNationalPlaces: () => ({
      status: "available-after-season",
      competitionId: COMPETITION_ID,
      promotedToSerieB: getProgress().promoted,
      relegatedToSerieD: getProgress().relegated
    }),
    getCoverage: () => "Formato de 2028: 28 clubes, dois grupos de 14, quadrangulares, quatro acessos e seis rebaixamentos."
  });
}
