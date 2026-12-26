import { brasileiraoSerieC2027Clubs } from "../data/brazilian-national-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "brasileirao-serie-c-2027";
const clone = value => JSON.parse(JSON.stringify(value));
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
      fixtures.push({ id: COMPETITION_ID + "-" + seasonYear + "-r" + round + "-" + (index + 1), competitionId: COMPETITION_ID, phase: "first", round, home, away, date, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" });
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
      const round = index + 1 + leg * 3;
      matches.push({ id: COMPETITION_ID + "-" + seasonYear + "-" + groupId + "-r" + round + "-" + (matchIndex + 1), competitionId: COMPETITION_ID, phase: "quadrangular", group: groupId, round, leg: leg + 1, home, away, date: addDays(startDate, (round - 1) * 3), status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" });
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
  const ranked = [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }));
  ranked.sort((a, b) => {
    const basic = b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
    if (basic) return basic;
    if (clubIds.length === 4) {
      const direct = fixtures.filter(match => [match.home, match.away].includes(a.clubId) && [match.home, match.away].includes(b.clubId));
      if (direct.length && direct.every(match => results.has(match.id))) {
        let aPoints = 0, bPoints = 0, aGoals = 0, bGoals = 0;
        for (const match of direct) {
          const result = results.get(match.id);
          const aHome = match.home === a.clubId;
          const aFor = aHome ? result.homeGoals : result.awayGoals;
          const bFor = aHome ? result.awayGoals : result.homeGoals;
          aGoals += aFor; bGoals += bFor;
          if (aFor > bFor) aPoints += 3;
          else if (aFor < bFor) bPoints += 3;
          else { aPoints++; bPoints++; }
        }
        if (aPoints !== bPoints || aGoals !== bGoals) return bPoints - aPoints || bGoals - aGoals;
      }
    }
    return a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR");
  });
  return ranked;
}
export function createSerieCSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const firstFixtures = firstPhaseFixtures(seasonYear);
  const matchEngine = createMatchEngine(savedResults);
  const resultsById = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  const firstComplete = () => { const results = resultsById(); return firstFixtures.every(match => results.has(match.id)); };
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
    const results = resultsById();
    if (!firstComplete()) return [];
    const start = addDays(firstFixtures[firstFixtures.length - 1].date, 7);
    return groups().flatMap(group => groupFixtures(group.id, group.clubIds, seasonYear, start));
  };
  const groupStandings = groupId => {
    const group = groups().find(item => item.id === groupId);
    return group ? table(group.clubIds, quadrangularFixtures().filter(match => match.group === groupId), resultsById()) : [];
  };
  const finalFixtures = () => {
    const second = quadrangularFixtures();
    const results = resultsById();
    if (second.length !== 24 || !second.every(match => results.has(match.id))) return [];
    const leaders = groups().map(group => groupStandings(group.id)[0]?.clubId).filter(Boolean);
    if (leaders.length !== 2) return [];
    const campaign = table(groups().flatMap(group => group.clubIds), [...firstFixtures, ...second], results);
    const firstLeaderIndex = campaign.findIndex(row => row.clubId === leaders[0]);
    const secondLeaderIndex = campaign.findIndex(row => row.clubId === leaders[1]);
    const secondLegHome = firstLeaderIndex < secondLeaderIndex ? leaders[0] : leaders[1];
    const firstLegHome = secondLegHome === leaders[0] ? leaders[1] : leaders[0];
    return [
      { id: COMPETITION_ID + "-" + seasonYear + "-final-1", competitionId: COMPETITION_ID, phase: "final", round: 1, leg: 1, home: firstLegHome, away: secondLegHome, date: String(seasonYear) + "-10-25", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" },
      { id: COMPETITION_ID + "-" + seasonYear + "-final-2", competitionId: COMPETITION_ID, phase: "final", round: 2, leg: 2, home: secondLegHome, away: firstLegHome, date: String(seasonYear) + "-10-31", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-season-window" }
    ];
  };
  const allFixtures = () => [...firstFixtures, ...quadrangularFixtures(), ...finalFixtures()];
  const getFixtures = () => {
    const results = resultsById();
    return allFixtures().map(match => {
      const result = results.get(match.id);
      return result ? { ...match, ...clone(result), status: "played" } : { ...match };
    });
  };
  const finalOutcome = (matches, results) => {
    if (matches.length !== 2 || !matches.every(match => results.has(match.id))) return null;
    const [first, second] = matches;
    const a = results.get(first.id), b = results.get(second.id);
    const points = { [first.home]: 0, [first.away]: 0 };
    for (const [match, result] of [[first, a], [second, b]]) {
      if (result.homeGoals > result.awayGoals) points[match.home] += 3;
      else if (result.homeGoals < result.awayGoals) points[match.away] += 3;
      else { points[match.home]++; points[match.away]++; }
    }
    const clubs = [first.home, first.away];
    let winner = points[clubs[0]] === points[clubs[1]] ? null : points[clubs[0]] > points[clubs[1]] ? clubs[0] : clubs[1];
    let decidedBy = winner ? "points" : null;
    if (!winner) {
      const goals = { [clubs[0]]: 0, [clubs[1]]: 0 };
      for (const [match, result] of [[first, a], [second, b]]) {
        goals[match.home] += result.homeGoals;
        goals[match.away] += result.awayGoals;
      }
      if (goals[clubs[0]] !== goals[clubs[1]]) {
        winner = goals[clubs[0]] > goals[clubs[1]] ? clubs[0] : clubs[1];
        decidedBy = "aggregate-goal-difference";
      }
    }
    if (!winner && Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
      winner = b.homePenalties > b.awayPenalties ? second.home : second.away;
      decidedBy = "penalties";
    }
    return winner ? { winner, loser: clubs.find(id => id !== winner), decidedBy } : { awaitingPenalties: true };
  };
  const getProgress = () => {
    const results = resultsById();
    const first = firstStandings();
    const complete = firstComplete();
    const groupData = groups().map(group => ({ ...group, standings: groupStandings(group.id) }));
    const second = quadrangularFixtures();
    const secondComplete = complete && second.length === 24 && second.every(match => results.has(match.id));
    const promoted = secondComplete ? groupData.flatMap(group => group.standings.slice(0, 2).map(row => row.clubId)) : [];
    const leaders = secondComplete ? groupData.map(group => group.standings[0]?.clubId).filter(Boolean) : [];
    const finals = finalFixtures();
    const decision = finalOutcome(finals, results);
    const competitionComplete = Boolean(decision?.winner);
    let finalRanking = null;
    if (competitionComplete) {
      const campaign = table(groupData.flatMap(group => group.clubIds), [...firstFixtures, ...second], results);
      const secondPlaces = groupData.map(group => group.standings[1]?.clubId).filter(Boolean)
        .sort((a, b) => campaign.findIndex(row => row.clubId === a) - campaign.findIndex(row => row.clubId === b));
      const remaining = campaign.map(row => row.clubId).filter(id => !promoted.includes(id));
      finalRanking = [decision.winner, decision.loser, ...secondPlaces, ...remaining.filter(id => !secondPlaces.includes(id)), ...first.slice(8).map(row => row.clubId)];
    }
    return {
      phases: [
        { id: "first", name: "Primeira fase — turno único", state: complete ? "completed" : results.size ? "in-progress" : "scheduled", matches: getFixtures().filter(match => match.phase === "first"), qualified: complete ? first.slice(0, 8).map(row => row.clubId) : [], relegated: complete ? first.slice(-2).map(row => row.clubId) : [] },
        { id: "quadrangular", name: "Segunda fase — quadrangulares", state: !complete ? "pending" : secondComplete ? "completed" : second.some(match => results.has(match.id)) ? "in-progress" : "scheduled", matches: getFixtures().filter(match => match.phase === "quadrangular"), groups: groupData, promoted, note: "Os dois primeiros de cada grupo conquistam o acesso à Série B." },
        { id: "final", name: "Final — ida e volta", state: !secondComplete ? "pending" : competitionComplete ? "completed" : finals.some(match => results.has(match.id)) ? "in-progress" : "scheduled", matches: getFixtures().filter(match => match.phase === "final"), champion: decision?.winner ?? null, note: "Os líderes dos quadrangulares disputam o título em dois jogos. Empate em pontos: saldo agregado; persistindo, pênaltis na volta." }
      ],
      firstPhaseComplete: complete,
      qualified: complete ? first.slice(0, 8).map(row => row.clubId) : [],
      relegated: complete ? first.slice(-2).map(row => row.clubId) : null,
      groups: groupData,
      promoted,
      finalists: leaders,
      champion: decision?.winner ?? null,
      finalRanking,
      competitionComplete,
      matchesPlayed: results.size,
      totalMatches: firstFixtures.length + second.length + finals.length
    };
  };
  const getAvailableMatches = () => getFixtures();
  const recordMatchResult = (matchId, input) => {
    const match = getAvailableMatches().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const saved = resultsById();
    if (match.phase === "first" && [...quadrangularFixtures(), ...finalFixtures()].some(item => saved.has(item.id))) return { ok: false, reason: "dependent-results-exist" };
    if (match.phase === "quadrangular" && finalFixtures().some(item => saved.has(item.id))) return { ok: false, reason: "dependent-results-exist" };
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
    return [...scorers.values()].sort((a, b) => b.goals - a.goals || a.playerName.localeCompare(b.playerName, "pt-BR")).slice(0, limit).map(clone);
  };
  const getStatistics = () => {
    const recorded = matchEngine.getResults();
    const goals = recorded.reduce((sum, result) => sum + result.homeGoals + result.awayGoals, 0);
    return { totalMatches: allFixtures().length, matchesPlayed: recorded.length, simulatedMatches: recorded.filter(result => result.simulation).length, goals, averageGoalsPerMatch: recorded.length ? Math.round(goals / recorded.length * 100) / 100 : 0, yellowCards: recorded.reduce((sum, result) => sum + (result.homeYellowCards ?? 0) + (result.awayYellowCards ?? 0), 0), redCards: recorded.reduce((sum, result) => sum + (result.homeRedCards ?? 0) + (result.awayRedCards ?? 0), 0), shots: 0, shotsOnTarget: 0, corners: 0 };
  };
  return Object.freeze({
    getFixtures, getAvailableMatches, recordMatchResult, getResults: () => matchEngine.getResults(), getProgress,
    getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: brasileiraoSerieC2027Clubs.map(club => club.id) }, ...groups()],
    getStandings, getTopScorers, getStatistics,
    getRules: () => ({ firstPhaseRounds: 23, firstPhaseMatches: 276, qualifiers: 8, groupCount: 2, clubsPerGroup: 4, matchesPerGroup: 12, promotionPlaces: 4, relegationPlaces: 2, finalFormat: "two-legs" }),
    getNationalPlaces: () => ({ status: "available-after-season", competitionId: COMPETITION_ID }),
    getCoverage: () => "Primeira fase com 276 jogos; dois quadrangulares com 12 jogos cada; final em ida e volta. Quatro acessos e dois rebaixamentos."
  });
}
