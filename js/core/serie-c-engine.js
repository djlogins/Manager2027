import { brasileiraoSerieC2027Clubs } from "../data/brazilian-national-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "brasileirao-serie-c-2027";
const clone = value => JSON.parse(JSON.stringify(value));
const validScore = value => Number.isInteger(value) && value >= 0;
const addDays = (date, days) => {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
function firstPhaseFixtures(seasonYear) {
  const rotation = brasileiraoSerieC2027Clubs.map(club => club.id);
  const fixtures = [];
  let date = String(seasonYear) + "-04-04";
  for (let round = 1; round <= 23; round++) {
    if (date >= String(seasonYear) + "-06-19" && date <= String(seasonYear) + "-07-10") date = String(seasonYear) + "-07-11";
    for (let index = 0; index < 12; index++) {
      let home = rotation[index], away = rotation[23 - index];
      if ((round + index) % 2 === 0) [home, away] = [away, home];
      fixtures.push({ id: `${COMPETITION_ID}-${seasonYear}-r${round}-${index + 1}`, competitionId: COMPETITION_ID, phase: "first", round, home, away, date, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" });
    }
    rotation.splice(1, 0, rotation.pop());
    date = addDays(date, 7);
  }
  return fixtures;
}
function groupFixtures(groupId, clubIds, seasonYear, startDate) {
  const rotation = [...clubIds];
  const rounds = [];
  for (let round = 1; round <= 3; round++) {
    const games = [];
    for (let index = 0; index < 2; index++) {
      let home = rotation[index], away = rotation[3 - index];
      if ((round + index) % 2 === 0) [home, away] = [away, home];
      games.push({ round, home, away });
    }
    rounds.push(games);
    rotation.splice(1, 0, rotation.pop());
  }
  const matches = [];
  for (let leg = 0; leg < 2; leg++) {
    rounds.forEach((games, index) => games.forEach((game, matchIndex) => {
      const home = leg ? game.away : game.home;
      const away = leg ? game.home : game.away;
      matches.push({ id: `${COMPETITION_ID}-${seasonYear}-${groupId}-r${index + 1 + leg * 3}-${matchIndex + 1}`, competitionId: COMPETITION_ID, phase: "quadrangular", group: groupId, round: index + 1 + leg * 3, leg: leg + 1, home, away, date: addDays(startDate, (index + leg * 3) * 5), status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" });
    }));
  }
  return matches;
}
function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 };
}
function table(clubIds, fixtures, results) {
  const clubs = new Map(brasileiraoSerieC2027Clubs.map(club => [club.id, club]));
  const rows = new Map(clubIds.map(id => [id, emptyRow(clubs.get(id))]));
  for (const match of fixtures) {
    const result = results.get(match.id);
    if (!result) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (!home || !away) continue;
    home.played++; away.played++;
    home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
    home.yellowCards += result.homeYellowCards ?? 0; away.yellowCards += result.awayYellowCards ?? 0;
    home.redCards += result.homeRedCards ?? 0; away.redCards += result.awayRedCards ?? 0;
    if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
    else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
    else { home.draws++; away.draws++; home.points++; away.points++; }
  }
  return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR"));
}
export function createSerieCSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const firstFixtures = firstPhaseFixtures(seasonYear);
  const matchEngine = createMatchEngine(savedResults);
  const resultsById = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  const firstComplete = () => firstFixtures.every(match => resultsById().has(match.id));
  const firstStandings = () => table(brasileiraoSerieC2027Clubs.map(club => club.id), firstFixtures, resultsById());
  const groups = () => {
    if (!firstComplete()) return [];
    const ranked = firstStandings().map(row => row.clubId);
    return [
      { id: "A", name: "Grupo A", clubIds: [ranked[0], ranked[3], ranked[4], ranked[7]] },
      { id: "B", name: "Grupo B", clubIds: [ranked[1], ranked[2], ranked[5], ranked[6]] }
    ];
  };
  const quadrangularFixtures = () => {
    const resultMap = resultsById();
    if (!firstComplete()) return [];
    const start = addDays(firstFixtures.at(-1).date, 7);
    return groups().flatMap(group => groupFixtures(group.id, group.clubIds, seasonYear, start));
  };
  const allFixtures = () => [...firstFixtures, ...quadrangularFixtures()];
  const groupStandings = groupId => {
    const group = groups().find(item => item.id === groupId);
    return group ? table(group.clubIds, quadrangularFixtures().filter(match => match.group === groupId), resultsById()) : [];
  };
  const getFixtures = () => allFixtures().map(match => {
    const result = resultsById().get(match.id);
    return result ? { ...match, ...clone(result), status: "played" } : { ...match };
  });
  const getProgress = () => {
    const results = resultsById();
    const first = firstStandings();
    const complete = firstComplete();
    const groupData = groups().map(group => ({ ...group, standings: groupStandings(group.id) }));
    const quadrants = quadrangularFixtures();
    const quadrantsComplete = complete && quadrants.length === 24 && quadrants.every(match => results.has(match.id));
    const promoted = quadrantsComplete ? groupData.flatMap(group => group.standings.slice(0, 2).map(row => row.clubId)) : [];
    const leaders = quadrantsComplete ? groupData.map(group => group.standings[0]?.clubId).filter(Boolean) : [];
    return {
      phases: [
        { id: "first", name: "Primeira fase — turno único", state: complete ? "completed" : results.size ? "in-progress" : "scheduled", matches: getFixtures().filter(match => match.phase === "first"), qualified: complete ? first.slice(0, 8).map(row => row.clubId) : [], relegated: complete ? first.slice(-2).map(row => row.clubId) : [] },
        { id: "quadrangular", name: "Segunda fase — quadrangulares", state: !complete ? "pending" : quadrantsComplete ? "completed" : quadrants.some(match => results.has(match.id)) ? "in-progress" : "scheduled", matches: getFixtures().filter(match => match.phase === "quadrangular"), groups: groupData, promoted, note: "Os dois primeiros de cada grupo conquistam o acesso à Série B." },
        { id: "final", name: "Final", state: "pending", matches: [], note: "Aguardando publicação do regulamento específico da CBF para 2027. Os líderes dos dois grupos estão definidos ao fim dos quadrangulares." }
      ],
      firstPhaseComplete: complete,
      qualified: complete ? first.slice(0, 8).map(row => row.clubId) : [],
      relegated: complete ? first.slice(-2).map(row => row.clubId) : null,
      groups: groupData,
      promoted,
      finalists: leaders,
      champion: null,
      finalRanking: null,
      competitionComplete: false,
      matchesPlayed: results.size,
      totalMatches: firstFixtures.length + quadrants.length
    };
  };
  const getAvailableMatches = () => getFixtures();
  const recordMatchResult = (matchId, input) => {
    const match = getAvailableMatches().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    if (match.phase === "first" && quadrangularFixtures().some(item => resultsById().has(item.id))) return { ok: false, reason: "dependent-results-exist" };
    return matchEngine.record(match, input);
  };
  const getStandings = groupId => groupId === "geral" || !groupId ? firstStandings() : groupStandings(groupId);
  const getTopScorers = (limit = 10) => {
    const scorers = new Map();
    for (const result of matchEngine.getResults()) for (const event of result.simulation?.events ?? []) {
      if (!["goal", "gol"].includes(event.type) || !event.playerId) continue;
      const row = scorers.get(event.playerId) ?? { playerId: event.playerId, playerName: event.playerName ?? "Jogador", clubId: event.teamId ?? null, clubName: event.teamName ?? event.teamId ?? "Clube", goals: 0 };
      row.goals++; scorers.set(event.playerId, row);
    }
    return [...scorers.values()].sort((a,b) => b.goals-a.goals || a.playerName.localeCompare(b.playerName,"pt-BR")).slice(0,limit).map(clone);
  };
  const getStatistics = () => {
    const recorded = matchEngine.getResults();
    const goals = recorded.reduce((sum, result) => sum + result.homeGoals + result.awayGoals, 0);
    return { totalMatches: allFixtures().length, matchesPlayed: recorded.length, simulatedMatches: recorded.filter(result => result.simulation).length, goals, averageGoalsPerMatch: recorded.length ? Math.round(goals / recorded.length * 100) / 100 : 0, yellowCards: recorded.reduce((sum,r)=>sum+(r.homeYellowCards??0)+(r.awayYellowCards??0),0), redCards: recorded.reduce((sum,r)=>sum+(r.homeRedCards??0)+(r.awayRedCards??0),0), shots: 0, shotsOnTarget: 0, corners: 0 };
  };
  return Object.freeze({
    getFixtures, getAvailableMatches, recordMatchResult, getResults: () => matchEngine.getResults(), getProgress,
    getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: brasileiraoSerieC2027Clubs.map(club => club.id) }, ...groups()],
    getStandings, getTopScorers, getStatistics,
    getRules: () => ({ firstPhaseRounds: 23, firstPhaseMatches: 276, qualifiers: 8, groupCount: 2, clubsPerGroup: 4, matchesPerGroup: 12, promotionPlaces: 4, relegationPlaces: 2, finalFormat: "pending-rec-2027" }),
    getNationalPlaces: () => ({ status: "available-after-season", competitionId: COMPETITION_ID }),
    getCoverage: () => "Primeira fase de turno único com 276 jogos; dois quadrangulares com 12 jogos cada; quatro acessos e dois rebaixamentos. Final pendente do REC 2027."
  });
}
