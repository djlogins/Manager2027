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
export function createArmeniaLeagueSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (teams.length !== 12 || new Set(teams.map(team => team.id)).size !== 12) throw new RangeError("A Armenian Premier League exige exatamente 12 clubes.");
  const id = "armenia-premier-league-2026-27";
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
          dateAt("2026-07-31", "2027-05-28", roundNumber - 1, 32)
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
    const progress = getProgress(), ranked = standingsFor(teams, fixtures, results).map(row => row.clubId);
    if (!progress.competitionComplete) return { status:"awaiting-season-completion",accessList:"UEFA 2027/28",places:{championsLeague:{clubs:[],round:"first-qualifying-round"},europaLeague:{clubs:[],round:"first-qualifying-round"},conferenceLeague:{clubs:[],round:"first-qualifying-round",roundByClub:[]}} };
    const assigned = new Set();
    const champion = ranked[0] === "armenia-bkma" ? ranked.find(clubId => clubId !== "armenia-bkma") ?? null : ranked[0] ?? null;
    if (champion) assigned.add(champion);
    let europaClub = null;
    if (cupWinnerId) {
      const cupWinnerAlreadyInTopThree = ranked.slice(0,3).includes(cupWinnerId);
      if (cupWinnerId !== "armenia-bkma" && !cupWinnerAlreadyInTopThree && !assigned.has(cupWinnerId)) europaClub = cupWinnerId;
      else europaClub = ranked.slice(3).find(clubId => clubId !== "armenia-bkma" && !assigned.has(clubId)) ?? null;
      if (europaClub) assigned.add(europaClub);
    }
    const conferenceClubs = [];
    for (const preferred of ranked.slice(1,3)) {
      const selected = preferred !== "armenia-bkma" && !assigned.has(preferred)
        ? preferred
        : ranked.find(clubId => clubId !== "armenia-bkma" && !assigned.has(clubId) && !conferenceClubs.includes(clubId));
      if (selected) {
        conferenceClubs.push(selected);
        assigned.add(selected);
      }
    }
    return {
      status:cupWinnerId ? "provisional" : "awaiting-cup-result",
      accessList:"UEFA 2027/28",
      places:{
        championsLeague:{clubs:champion?[champion]:[],round:"first-qualifying-round"},
        europaLeague:{clubs:europaClub?[europaClub]:[],round:"first-qualifying-round"},
        conferenceLeague:{
          clubs:conferenceClubs,
          round:"first-qualifying-round",
          roundByClub:conferenceClubs.map((clubId,index)=>({clubId,round:index===0?"second-qualifying-round":"first-qualifying-round"}))
        }
      }
    };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getStandings: () => standingsFor(teams, fixtures, results), getTopScorers: () => [],
    getStatistics: () => ({ totalMatches: fixtures.length, matchesPlayed: results.size }),
    getGroups: () => null, getRules: () => ({ format: "three-round-robin", rounds: 33, relegationPlaces: 0 }),
    getNationalPlaces, getCoverage: () => "12 clubes, três voltas, 33 jornadas e 198 partidas; sem rebaixamento no Manager2027."
  });
}
export function createArmeniaCupSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  const leagueIds = ["armenia-alashkert","armenia-ararat","armenia-ararat-armenia","armenia-bkma","armenia-gandzasar","armenia-noah","armenia-pyunik","armenia-sardarapat","armenia-shirak","armenia-syunik","armenia-urartu","armenia-van"];
  const cupOnlyIds = ["armenia-andranik","armenia-avshar-ararat","armenia-bentonit","armenia-ejmiatsin","armenia-ecoville","armenia-cilicia","armenia-lernayin-artsakh","armenia-mika","armenia-olympia"];
  if (teams.length !== 21 || new Set(teams.map(team => team.id)).size !== 21 || !leagueIds.every(id => teams.some(team => team.id === id)) || !cupOnlyIds.every(id => teams.some(team => team.id === id))) {
    throw new RangeError("A Copa da Armênia exige 12 clubes da Premier League e nove participantes adicionais confirmados.");
  }
  const id = "armenia-cup-2026-27";
  const fixtures = [], results = new Map();
  const preliminary = [
    ["armenia-andranik","armenia-ejmiatsin"],
    ["armenia-avshar-ararat","armenia-kilikia"],
    ["armenia-mika","armenia-bentonit"],
    ["armenia-lernayin-artsakh","armenia-ecoville"],
    ["armenia-sardarapat","armenia-syunik"]
  ];
  const r16Pairs = [
    ["armenia-mika","armenia-avshar-ararat"],
    ["armenia-van","armenia-gandzasar"],
    ["armenia-pyunik","armenia-ararat"],
    ["armenia-urartu","armenia-andranik"],
    ["armenia-shirak","armenia-lernayin-artsakh"],
    ["armenia-alashkert","armenia-bkma"],
    ["armenia-olympia","armenia-ararat-armenia"],
    ["armenia-noah","armenia-syunik"]
  ];
  const dateFor = (phase, index) => ({
    preliminary:["2026-08-25","2026-08-24","2026-08-26","2026-08-26","2026-08-27"],
    "round-of-16":["2026-10-25","2026-10-26","2026-10-27","2026-10-27","2026-10-28","2026-10-28","2026-10-29","2026-10-29"],
    "quarter-final":["2027-03-16","2027-03-16","2027-03-17","2027-03-17"],
    "semi-final":["2027-04-13","2027-04-14"],
    final:["2027-05-11"]
  }[phase]?.[index] ?? "2027-05-15");
  const addMatch=(phase,round,home,away,index)=>fixtures.push(makeMatch(`${id}-${seasonYear}-${phase}-${index+1}`,round,phase,home,away,dateFor(phase,index)));
  preliminary.forEach((pair,index)=>addMatch("preliminary",0,pair[0],pair[1],index));
  for (const result of savedResults) if (fixtures.some(match=>match.id===result?.matchId) && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId,clone(result));
  function winner(match) {
    const result=results.get(match.id); if(!result)return null;
    if(result.homeGoals!==result.awayGoals)return result.homeGoals>result.awayGoals?match.home:match.away;
    if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?match.home:match.away;
    return null;
  }
  function ensureNext() {
    const prelim=fixtures.filter(match=>match.phase==="preliminary");
    if(prelim.length===5&&prelim.every(match=>winner(match))&&!fixtures.some(match=>match.phase==="round-of-16")) {
      const winners=prelim.map(winner);
      const entrants=[
        [winners[2],winners[1]],
        ["armenia-van","armenia-gandzasar"],
        ["armenia-pyunik","armenia-ararat"],
        ["armenia-urartu",winners[0]],
        [winners[3],"armenia-shirak"],
        ["armenia-alashkert","armenia-bkma"],
        ["armenia-olympia","armenia-ararat-armenia"],
        ["armenia-noah",winners[4]]
      ];
      entrants.forEach((pair,index)=>addMatch("round-of-16",1,pair[0],pair[1],index));
    }
    const phases=[["round-of-16", "quarter-final",2],["quarter-final","semi-final",3],["semi-final","final",4]];
    for(const [from,to,round] of phases){
      const current=fixtures.filter(match=>match.phase===from);
      const expected=from==="round-of-16"?8:from==="quarter-final"?4:2;
      if(current.length===expected&&current.every(match=>winner(match))&&!fixtures.some(match=>match.phase===to)){
        const winners=current.map(winner);
        for(let index=0;index<winners.length;index+=2)addMatch(to,round,winners[index],winners[index+1],index/2);
      }
    }
  }
  function all(){ensureNext();return fixtures;}
  function getFixtures(){return all().map(match=>results.has(match.id)?{...match,...clone(results.get(match.id)),status:"played"}:{...match});}
  function recordMatchResult(matchId,input){
    const match=all().find(item=>item.id===matchId);if(!match)return{ok:false,reason:"match-not-found"};
    if(results.has(matchId))return{ok:false,reason:"result-already-recorded"};
    if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return{ok:false,reason:"invalid-score"};
    if(input.homeGoals===input.awayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return{ok:false,reason:"penalties-required"};
    results.set(matchId,{matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals,...(Number.isInteger(input.homePenalties)?{homePenalties:input.homePenalties}:{}),...(Number.isInteger(input.awayPenalties)?{awayPenalties:input.awayPenalties}:{})});
    ensureNext();return{ok:true,result:clone(results.get(matchId)),results:getResults()};
  }
  function getResults(){return [...results.values()].map(clone);}
  function getProgress(){const list=all(),final=list.find(match=>match.phase==="final"),champion=final?winner(final):null;return{competitionId:id,seasonYear,totalMatches:list.length,matchesPlayed:results.size,competitionComplete:!!champion,champion,relegated:[],finalRanking:champion?[champion]:null};}
  return Object.freeze({getFixtures,getAvailableMatches:getFixtures,recordMatchResult,getResults,getProgress,getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:all().length,matchesPlayed:results.size}),getGroups:()=>null,getRules:()=>({format:"single-elimination",participants:21,preliminaryMatches:5,roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:20,penaltiesRequiredOnDraw:true}),getNationalPlaces:()=>({conferenceLeague:{club:getProgress().champion,round:"first-qualifying-round"}}),getCoverage:()=>"21 clubes confirmados: 12 da Premier League e nove participantes exclusivos da Copa. Cinco jogos preliminares; Olympia avança por bye após a exclusão de Hayq; oitavas, quartas, semifinais e final em jogo único."});
}
