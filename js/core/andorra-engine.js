function validScore(value) { return Number.isInteger(value) && value >= 0; }
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function dateAt(start, end, index, totalIntervals) {
  const first = new Date(start + "T12:00:00Z").getTime();
  const last = new Date(end + "T12:00:00Z").getTime();
  return new Date(first + Math.round((last - first) * index / totalIntervals)).toISOString().slice(0, 10);
}
function makeMatch(id, round, phase, home, away, date) {
  return { id, round, phase, home, away, date, leg: 1, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" };
}
function roundRobin(teams) {
  const rotation = teams.map(team => team.id);
  const rounds = [];
  for (let round = 0; round < rotation.length - 1; round++) {
    const games = [];
    for (let index = 0; index < rotation.length / 2; index++) {
      let home = rotation[index], away = rotation[rotation.length - 1 - index];
      if ((round + index) % 2) [home, away] = [away, home];
      games.push({ home, away });
    }
    rounds.push(games);
    rotation.splice(1, 0, rotation.pop());
  }
  return rounds;
}
function miniStats(clubId, tied, fixtures, results) {
  const row = { points: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const match of fixtures) {
    if (!tied.has(match.home) || !tied.has(match.away) || (match.home !== clubId && match.away !== clubId)) continue;
    const result = results.get(match.id);
    if (!result) continue;
    const home = match.home === clubId;
    const scored = home ? result.homeGoals : result.awayGoals;
    const conceded = home ? result.awayGoals : result.homeGoals;
    row.goalsFor += scored; row.goalsAgainst += conceded;
    if (scored > conceded) row.points += 3;
    else if (scored === conceded) row.points++;
  }
  row.goalDifference = row.goalsFor - row.goalsAgainst;
  return row;
}
function standingsFor(teams, fixtures, results) {
  const rows = new Map(teams.map(team => [team.id, {
    clubId: team.id, clubName: team.name, played: 0, wins: 0, draws: 0, losses: 0,
    goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, awayGoals: 0
  }]));
  for (const match of fixtures) {
    const result = results.get(match.id); if (!result) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    home.played++; away.played++;
    home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals; away.awayGoals += result.awayGoals;
    if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
    else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
    else { home.draws++; away.draws++; home.points++; away.points++; }
  }
  for (const row of rows.values()) row.goalDifference = row.goalsFor - row.goalsAgainst;
  const sorted = [...rows.values()].sort((a,b) => b.points - a.points);
  const output = [];
  for (let start = 0; start < sorted.length;) {
    let end = start + 1;
    while (end < sorted.length && sorted[end].points === sorted[start].points) end++;
    const group = sorted.slice(start, end), tied = new Set(group.map(row => row.clubId));
    const mini = new Map(group.map(row => [row.clubId, miniStats(row.clubId, tied, fixtures, results)]));
    group.sort((a,b) => {
      const x = mini.get(a.clubId), y = mini.get(b.clubId);
      return y.points - x.points || y.goalDifference - x.goalDifference || y.goalsFor - x.goalsFor ||
        b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || b.wins - a.wins ||
        a.clubName.localeCompare(b.clubName, "pt-BR");
    });
    output.push(...group); start = end;
  }
  return output;
}
export function createAndorraLeagueSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (teams.length !== 10 || new Set(teams.map(team => team.id)).size !== 10) throw new RangeError("A Primera Divisió de Andorra exige exatamente 10 clubes.");
  const id = "andorra-primera-divisio-2026-27";
  const baseRounds = roundRobin(teams), fixtures = [];
  for (let leg = 0; leg < 3; leg++) {
    for (let round = 0; round < baseRounds.length; round++) {
      const games = baseRounds[round];
      for (let index = 0; index < games.length; index++) {
        const original = games[index];
        const reverse = leg === 1;
        const home = reverse ? original.away : original.home;
        const away = reverse ? original.home : original.away;
        const roundNumber = leg * baseRounds.length + round + 1;
        fixtures.push(makeMatch(
          `${id}-${seasonYear}-r${roundNumber}-m${index + 1}`,
          roundNumber, `leg-${leg + 1}`, home, away,
          dateAt("2026-09-05", "2027-05-16", roundNumber - 1, 26)
        ));
      }
    }
  }
  const results = new Map();
  for (const result of savedResults) if (fixtures.some(match => match.id === result?.matchId) && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId, clone(result));
  function getFixtures() { return fixtures.map(match => results.has(match.id) ? { ...match, ...clone(results.get(match.id)), status: "played" } : { ...match }); }
  function recordMatchResult(matchId, input) {
    const match = fixtures.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-found" };
    if (results.has(matchId)) return { ok: false, reason: "result-already-recorded" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    results.set(matchId, { matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals });
    return { ok: true, result: clone(results.get(matchId)), results: getResults() };
  }
  function getResults() { return [...results.values()].map(clone); }
  function getProgress() {
    const complete = results.size === fixtures.length, table = standingsFor(teams, fixtures, results);
    return { competitionId: id, seasonYear, totalMatches: fixtures.length, matchesPlayed: results.size, competitionComplete: complete, champion: complete ? table[0]?.clubId ?? null : null, relegated: [], finalRanking: complete ? table.map(row => row.clubId) : null };
  }
  function getNationalPlaces(cupWinnerId = null) {
    const progress = getProgress(), table = standingsFor(teams, fixtures, results);
    return {
      status: progress.competitionComplete ? "provisional" : "awaiting-season-completion",
      accessList: "UEFA 2027/28",
      places: {
        championsLeague: { clubs: progress.competitionComplete ? table.slice(0, 1).map(row => row.clubId) : [], round: "first-qualifying-round" },
        conferenceLeague: { clubs: progress.competitionComplete ? [...new Set([...table.slice(1, 2).map(row => row.clubId), ...(cupWinnerId && cupWinnerId !== table[0]?.clubId && cupWinnerId !== table[1]?.clubId ? [cupWinnerId] : [])])] : [], round: "first-qualifying-round" }
      }
    };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getStandings: () => standingsFor(teams, fixtures, results), getTopScorers: () => [],
    getStatistics: () => ({ totalMatches: fixtures.length, matchesPlayed: results.size }),
    getGroups: () => null, getRules: () => ({ format: "three-round-robin", rounds: 27, relegationPlaces: 0 }),
    getNationalPlaces, getCoverage: () => "10 clubes, três voltas, 27 jornadas e 135 partidas; sem rebaixamento no Manager2027."
  });
}
export function createAndorraCupSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (teams.length !== 16 || new Set(teams.map(team => team.id)).size !== 16) throw new RangeError("A Copa Constitució exige exatamente 16 participantes oficiais.");
  const id = "andorra-copa-constitucio-2027";
  const byName = new Map(teams.map(team => [team.name, team.id]));
  const pairings = [
    ["UE Sant Julià", "CE Carroi", "2027-01-09"],
    ["FS La Massana", "CF Esperança d'Andorra", "2027-01-09"],
    ["City Escaldes FC", "Inter Club d'Escaldes", "2027-01-10"],
    ["Penya Encarnada d'Andorra", "UE Santa Coloma", "2027-01-10"],
    ["Pirineus United FC", "CE Casa de Portugal", "2027-01-10"],
    ["Ranger's FC", "FC Ordino", "2027-01-10"],
    ["Sporting Club d'Escaldes", "FC Santa Coloma", "2027-01-10"],
    ["CF Atlètic Amèrica", "Atlètic Club d'Escaldes", "2027-01-10"]
  ];
  const resolve = name => {
    const club = teams.find(team => team.name === name || (name === "CF Atlètic Amèrica" && team.id === "andorra-atletic-america"));
    if (!club) throw new RangeError("Participante da Copa Constitució não encontrado: " + name);
    return club.id;
  };
  const fixtures = [], results = new Map();
  const dates = { quarter: "2027-03-10", semi: "2027-04-28", final: "2027-05-23" };
  function addRound(phase, round, clubs, date, specificDates = null) {
    for (let index = 0; index < clubs.length; index += 2) {
      const matchDate = specificDates?.[index / 2] ?? date;
      fixtures.push(makeMatch(`${id}-${seasonYear}-${phase}-${index / 2 + 1}`, round, phase,
        clubs[index], clubs[index + 1], matchDate));
    }
  }
  addRound("round-of-16", 1, pairings.flatMap(pair => [resolve(pair[0]), resolve(pair[1])]), "2027-01-09", pairings.map(pair => pair[2]));
  for (const result of savedResults) if (fixtures.some(match => match.id === result?.matchId) && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId, clone(result));
  function winner(match) {
    const result = results.get(match.id);
    if (!result) return null;
    if (result.homeGoals !== result.awayGoals) return result.homeGoals > result.awayGoals ? match.home : match.away;
    if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) return result.homePenalties > result.awayPenalties ? match.home : match.away;
    return null;
  }
  function ensureNext() {
    const r16 = fixtures.filter(match => match.phase === "round-of-16");
    if (r16.length === 8 && r16.every(match => winner(match)) && !fixtures.some(match => match.phase === "quarter-final")) addRound("quarter-final", 2, r16.map(winner), dates.quarter, ["2027-03-10", "2027-03-10", "2027-03-11", "2027-03-11"]);
    const qf = fixtures.filter(match => match.phase === "quarter-final");
    if (qf.length === 4 && qf.every(match => winner(match)) && !fixtures.some(match => match.phase === "semi-final")) addRound("semi-final", 3, qf.map(winner), dates.semi, ["2027-04-28", "2027-04-29"]);
    const sf = fixtures.filter(match => match.phase === "semi-final");
    if (sf.length === 2 && sf.every(match => winner(match)) && !fixtures.some(match => match.phase === "final")) addRound("final", 4, sf.map(winner), dates.final);
  }
  function all() { ensureNext(); return fixtures; }
  function getFixtures() { return all().map(match => results.has(match.id) ? { ...match, ...clone(results.get(match.id)), status: "played" } : { ...match }); }
  function recordMatchResult(matchId, input) {
    const match = all().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-found" };
    if (results.has(matchId)) return { ok: false, reason: "result-already-recorded" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    if (input.homeGoals === input.awayGoals && (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "penalties-required" };
    results.set(matchId, { matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals, ...(Number.isInteger(input.homePenalties) ? { homePenalties: input.homePenalties } : {}), ...(Number.isInteger(input.awayPenalties) ? { awayPenalties: input.awayPenalties } : {}) });
    ensureNext();
    return { ok: true, result: clone(results.get(matchId)), results: getResults() };
  }
  function getResults() { return [...results.values()].map(clone); }
  function getProgress() {
    const list = all(), final = list.find(match => match.phase === "final"), champion = final ? winner(final) : null;
    return { competitionId: id, seasonYear, totalMatches: list.length, matchesPlayed: results.size, competitionComplete: !!champion, champion, relegated: [], finalRanking: champion ? [champion] : null };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getStandings: () => [], getTopScorers: () => [],
    getStatistics: () => ({ totalMatches: all().length, matchesPlayed: results.size }),
    getGroups: () => null, getRules: () => ({ format: "single-elimination", participants: 16, matches: 15, extraTime: "not-confirmed-in-published-source", penaltiesRequiredOnDraw: true }),
    getNationalPlaces: () => ({ conferenceLeague: { club: getProgress().champion, round: "first-qualifying-round" } }),
    getCoverage: () => "16 clubes, oitavas, quartas, semifinais e final em jogo único; 15 partidas. O regulamento detalhado de desempate não foi localizado; o motor exige pênaltis em caso de empate."
  });
}
