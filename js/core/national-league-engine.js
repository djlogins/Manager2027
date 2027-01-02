// Motor genérico de pontos corridos para as divisões nacionais.
function validTeams(teams) {
  return Array.isArray(teams) && teams.length >= 2 && teams.length % 2 === 0 &&
    teams.every(team => team && typeof team.id === "string" && team.id && typeof team.name === "string") &&
    new Set(teams.map(team => team.id)).size === teams.length;
}
function validScore(value) { return Number.isInteger(value) && value >= 0; }
function shiftDateYear(value, seasonYear) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return String(seasonYear) + value.slice(4);
}
function dateForRound(round, startDate, calendar, seasonYear) {
  if (Array.isArray(calendar.roundDates) && calendar.roundDates[round - 1]) {
    return calendar.preserveDateYears === true ? calendar.roundDates[round - 1] : shiftDateYear(calendar.roundDates[round - 1], seasonYear);
  }
  if (round === 19 && calendar.round19Date) return shiftDateYear(calendar.round19Date, seasonYear);
  if (round >= 20 && calendar.returnDate) {
    const resumed = new Date(shiftDateYear(calendar.returnDate, seasonYear) + "T12:00:00Z");
    resumed.setUTCDate(resumed.getUTCDate() + (round - 20) * 7);
    return resumed.toISOString().slice(0, 10);
  }
  if (Array.isArray(calendar.roundIntervals) && calendar.roundIntervals.length >= round - 1) {
    const date = new Date(startDate + "T12:00:00Z");
    for (let index = 0; index < round - 1; index++) {
      const interval = Number(calendar.roundIntervals[index]);
      date.setUTCDate(date.getUTCDate() + (Number.isInteger(interval) && interval > 0 ? interval : 7));
    }
    return date.toISOString().slice(0, 10);
  }
  const date = new Date(startDate + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + (round - 1) * 7);
  return date.toISOString().slice(0, 10);
}
function makeFixtures(competitionId, teams, seasonYear, startDate, calendar = {}) {
  const rotation = teams.map(team => team.id);
  const half = rotation.length - 1;
  const firstLeg = [];
  for (let round = 1; round <= half; round++) {
    const games = [];
    for (let index = 0; index < rotation.length / 2; index++) {
      let home = rotation[index], away = rotation[rotation.length - 1 - index];
      if (round > 1 && (round + index) % 2 === 0) [home, away] = [away, home];
      games.push({ id: `${competitionId}-${seasonYear}-r${round}-${index + 1}`, round, phase: "first-leg", home, away });
    }
    firstLeg.push(games);
    rotation.splice(1, 0, rotation.pop());
  }
  const secondLeg = firstLeg.map((games, index) => games.map((match, gameIndex) => ({
    id: `${competitionId}-${seasonYear}-r${index + half + 1}-${gameIndex + 1}`,
    round: index + half + 1,
    phase: "second-leg",
    home: match.away,
    away: match.home
  })));
  const rounds = [...firstLeg, ...secondLeg];
  return rounds.flatMap(games => games.map(match => ({
    ...match,
    date: dateForRound(match.round, startDate, calendar, seasonYear),
    status: "scheduled",
    homeGoals: null,
    awayGoals: null,
    dateSource: "game-generated"
  })));
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function rowFor(team) {
  return { clubId: team.id, clubName: team.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, awayGoals: 0, awayWins: 0, awayGoalsAgainst: 0, points: 0, yellowCards: 0, redCards: 0 };
}
function compareBasic(a, b) {
  return b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
}
function miniTableFor(clubId, tiedIds, results, fixtures) {
  const stats = { points:0, goalsFor:0, goalsAgainst:0, awayGoals:0 };
  for (const match of fixtures) {
    if (!tiedIds.has(match.home) || !tiedIds.has(match.away) || (match.home !== clubId && match.away !== clubId)) continue;
    const result = results.get(match.id);
    if (!result) continue;
    const isHome = match.home === clubId;
    const scored = isHome ? result.homeGoals : result.awayGoals;
    const conceded = isHome ? result.awayGoals : result.homeGoals;
    stats.goalsFor += scored;
    stats.goalsAgainst += conceded;
    if (!isHome) stats.awayGoals += scored;
    if (scored > conceded) stats.points += 3;
    else if (scored === conceded) stats.points++;
  }
  stats.goalDifference = stats.goalsFor - stats.goalsAgainst;
  return stats;
}
function criterionValue(row, criterion, mini) {
  switch (criterion) {
    case "wins": return row.wins;
    case "goalDifference": return row.goalDifference;
    case "goalsFor": return row.goalsFor;
    case "awayGoals": case "overallAwayGoals": return row.awayGoals ?? 0;
    case "awayWins": return row.awayWins ?? 0;
    case "awayGoalDifference": return (row.awayGoals ?? 0) - (row.awayGoalsAgainst ?? 0);
    case "headToHead": return [mini.points, mini.goalDifference, mini.awayGoals];
    case "headToHeadPoints": return mini.points;
    case "headToHeadGoalDifference": return mini.goalDifference;
    case "headToHeadAwayGoals": case "awayGoalsHeadToHead": return mini.awayGoals;
    case "fairPlay": return -((row.redCards ?? 0) * 3 + (row.yellowCards ?? 0));
    case "redCards": return -(row.redCards ?? 0);
    case "yellowCards": return -(row.yellowCards ?? 0);
    default: return null;
  }
}
function compareCriterionValues(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let index = 0; index < Math.max(a.length,b.length); index++) {
      const diff = Number(b[index] ?? 0) - Number(a[index] ?? 0);
      if (diff) return diff;
    }
    return 0;
  }
  if (a === null || b === null) return 0;
  return Number(b) - Number(a);
}
export function rankRows(rows, results, fixtures, tiebreakers = null) {
  if (!Array.isArray(tiebreakers) || !tiebreakers.length) {
    const sorted = [...rows].sort((a,b) => compareBasic(a,b));
    const ranked = [];
    for (let index=0; index<sorted.length;) {
      let end=index+1;
      while(end<sorted.length && compareBasic(sorted[index],sorted[end])===0) end++;
      const group=sorted.slice(index,end);
      let resolved=false;
      if(group.length===2){
        const [a,b]=group;
        const direct=fixtures.filter(match=>(match.home===a.clubId&&match.away===b.clubId)||(match.home===b.clubId&&match.away===a.clubId));
        if(direct.length&&direct.every(match=>results.has(match.id))){
          const tiedIds=new Set([a.clubId,b.clubId]);
          const miniA=miniTableFor(a.clubId,tiedIds,results,fixtures);
          const miniB=miniTableFor(b.clubId,tiedIds,results,fixtures);
          if(miniA.points!==miniB.points||miniA.goalsFor!==miniB.goalsFor){
            group.sort((left,right)=>{
              const leftMini=left.clubId===a.clubId?miniA:miniB;
              const rightMini=right.clubId===a.clubId?miniA:miniB;
              return rightMini.points-leftMini.points||rightMini.goalsFor-leftMini.goalsFor;
            });
            resolved=true;
          }
        }
      }
      if(!resolved)group.sort((a,b)=>a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
      ranked.push(...group);index=end;
    }
    return ranked;
  }
  const sorted=[...rows].sort((a,b)=>b.points-a.points);
  const ranked=[];
  for(let index=0;index<sorted.length;){
    let end=index+1;
    while(end<sorted.length&&sorted[index].points===sorted[end].points)end++;
    const group=sorted.slice(index,end);
    const tiedIds=new Set(group.map(row=>row.clubId));
    const miniByClub=new Map(group.map(row=>[row.clubId,miniTableFor(row.clubId,tiedIds,results,fixtures)]));
    group.sort((a,b)=>{
      const miniA=miniByClub.get(a.clubId),miniB=miniByClub.get(b.clubId);
      for(const criterion of tiebreakers){
        const diff=compareCriterionValues(criterionValue(a,criterion,miniA),criterionValue(b,criterion,miniB));
        if(diff)return diff;
      }
      return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");
    });
    for(let cursor=0;cursor<group.length;){
      let tieEnd=cursor+1;
      while(tieEnd<group.length&&tiebreakers.every(criterion=>compareCriterionValues(
        criterionValue(group[cursor],criterion,miniByClub.get(group[cursor].clubId)),
        criterionValue(group[tieEnd],criterion,miniByClub.get(group[tieEnd].clubId))
      )===0))tieEnd++;
      if(tieEnd-cursor>1&&tiebreakers.some(criterion=>["playoff","draw"].includes(criterion))){
        for(let pending=cursor;pending<tieEnd;pending++)group[pending].tiebreakerPending=true;
      }
      cursor=tieEnd;
    }
    ranked.push(...group);index=end;
  }
  return ranked;
}
export function createNationalLeagueEngine({
  competitionId,
  seasonYear = 2027,
  teams = [],
  startDate = `${seasonYear}-01-27`,
  calendar = {},
  savedResults = [],
  relegationPlaces = 4,
  tiebreakers = null
} = {}) {
  if (typeof competitionId !== "string" || !competitionId || !Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100 || !validTeams(teams) || !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !Number.isInteger(relegationPlaces) || relegationPlaces < 0 || relegationPlaces >= teams.length) {
    throw new TypeError("Configuração inválida para a liga nacional.");
  }
  const fixtures = makeFixtures(competitionId, teams, seasonYear, startDate, calendar);
  const results = new Map();
  for (const result of savedResults) {
    if (!result || typeof result.matchId !== "string" || !validScore(result.homeGoals) || !validScore(result.awayGoals)) continue;
    if (fixtures.some(match => match.id === result.matchId)) results.set(result.matchId, clone(result));
  }
  function getStandings() {
    const rows = new Map(teams.map(team => [team.id, rowFor(team)]));
    for (const match of fixtures) {
      const result = results.get(match.id);
      if (!result) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals; away.awayGoals += result.awayGoals; away.awayGoalsAgainst += result.homeGoals;
      home.yellowCards += Number(result.homeYellowCards ?? 0); away.yellowCards += Number(result.awayYellowCards ?? 0);
      home.redCards += Number(result.homeRedCards ?? 0); away.redCards += Number(result.awayRedCards ?? 0);
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.homeGoals < result.awayGoals) { away.wins++; away.awayWins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return rankRows([...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst })), results, fixtures, tiebreakers);
  }
  function getTopScorers(limit = 10) {
    const scorers = new Map();
    for (const result of results.values()) {
      for (const event of result.simulation?.events ?? []) {
        if (!["gol", "goal"].includes(event.type) || !event.playerId) continue;
        const current = scorers.get(event.playerId) ?? { playerId: event.playerId, playerName: event.playerName ?? "Jogador", clubId: event.teamId ?? null, clubName: event.teamName ?? event.teamId ?? "Clube", goals: 0 };
        current.goals++;
        scorers.set(event.playerId, current);
      }
    }
    return [...scorers.values()].sort((a, b) => b.goals - a.goals || a.playerName.localeCompare(b.playerName, "pt-BR")).slice(0, Math.max(0, Number.isInteger(limit) ? limit : 10)).map(clone);
  }
  function getStatistics() {
    const recorded = [...results.values()];
    const simulated = recorded.filter(result => result.simulation?.stats);
    const sum = key => simulated.reduce((total, result) => total + Number(result.simulation.stats[key] ?? 0), 0);
    const goals = recorded.reduce((total, result) => total + result.homeGoals + result.awayGoals, 0);
    return {
      totalMatches: fixtures.length, matchesPlayed: recorded.length, simulatedMatches: simulated.length, goals,
      averageGoalsPerMatch: recorded.length ? Math.round(goals / recorded.length * 100) / 100 : 0,
      yellowCards: recorded.reduce((total, result) => total + Number(result.homeYellowCards ?? 0) + Number(result.awayYellowCards ?? 0), 0),
      redCards: recorded.reduce((total, result) => total + Number(result.homeRedCards ?? 0) + Number(result.awayRedCards ?? 0), 0),
      shots: sum("homeShots") + sum("awayShots"), shotsOnTarget: sum("homeShotsOnTarget") + sum("awayShotsOnTarget"),
      corners: sum("homeCorners") + sum("awayCorners")
    };
  }
  function getResults() { return [...results.values()].map(clone); }
  function getFixtures() {
    return fixtures.map(match => {
      const result = results.get(match.id);
      return result ? { ...match, ...clone(result), status: "played" } : { ...match };
    });
  }
  function makeResult(matchId, input) {
    return { matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals,
      homeYellowCards: Number.isInteger(input.homeYellowCards) && input.homeYellowCards >= 0 ? input.homeYellowCards : 0,
      awayYellowCards: Number.isInteger(input.awayYellowCards) && input.awayYellowCards >= 0 ? input.awayYellowCards : 0,
      homeRedCards: Number.isInteger(input.homeRedCards) && input.homeRedCards >= 0 ? input.homeRedCards : 0,
      awayRedCards: Number.isInteger(input.awayRedCards) && input.awayRedCards >= 0 ? input.awayRedCards : 0,
      ...(input.simulation ? { simulation: clone(input.simulation) } : {}) };
  }
  function recordMatchResult(matchId, input) {
    if (!fixtures.some(match => match.id === matchId)) return { ok: false, reason: "match-not-found" };
    if (results.has(matchId)) return { ok: false, reason: "result-already-recorded" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    const result = makeResult(matchId, input); results.set(matchId, result);
    return { ok: true, result: clone(result), results: getResults() };
  }
  function updateMatchResult(matchId, input) {
    if (!fixtures.some(match => match.id === matchId)) return { ok: false, reason: "match-not-found" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    const result = makeResult(matchId, input); results.set(matchId, result);
    return { ok: true, result: clone(result), results: getResults() };
  }
  return Object.freeze({
    getFixtures,
    getAvailableMatches: getFixtures,
    getStandings,
    getTopScorers,
    getStatistics,
    getResults,
    recordMatchResult,
    updateMatchResult,
    getProgress: () => {
      const standings = getStandings();
      const complete = fixtures.every(match => results.has(match.id));
      return {
        competitionId, seasonYear, totalMatches: fixtures.length,
        matchesPlayed: results.size, competitionComplete: complete,
        champion: complete ? standings[0]?.clubId ?? null : null,
        relegated: complete ? (relegationPlaces ? standings.slice(-relegationPlaces).map(row => row.clubId) : []) : null,
        finalRanking: complete ? standings.map(row => row.clubId) : null
      };
    }
  });
}
