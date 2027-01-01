function clone(value) { return JSON.parse(JSON.stringify(value)); }
function validScore(value) { return Number.isInteger(value) && value >= 0; }
function datePlus(value, days) { const date = new Date(value + "T12:00:00Z"); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0, 10); }
function makeMatch(id, round, phase, home, away, date, leg = 1) {
  return { id, round, phase, home, away, date, leg, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-window" };
}
function baseRow(team, points = 0) {
  return { clubId: team.id, clubName: team.name, cupSeed: team.cupSeed ?? 999, previousSeasonPoints: team.previousSeasonPoints ?? null, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points, awayGoals: 0, awayWins: 0 };
}
function applyResult(rows, match, result) {
  const home = rows.get(match.home), away = rows.get(match.away);
  if (!home || !away) return;
  home.played++; away.played++;
  home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
  away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
  away.awayGoals += result.awayGoals;
  if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
  else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; away.awayWins++; }
  else { home.draws++; away.draws++; home.points++; away.points++; }
}
function sortTable(rows, matches = [], results = new Map(), fallbackOrder = {}) {
  const sorted = [...rows].sort((a,b) => b.points-a.points);
  const output = [];
  for (let start=0; start<sorted.length;) {
    let end=start+1;
    while (end<sorted.length && sorted[start].points===sorted[end].points) end++;
    const group=sorted.slice(start,end), ids=new Set(group.map(row=>row.clubId));
    const mini=new Map(group.map(row=>[row.clubId,{points:0,goalDifference:0,goalsFor:0}]));
    for (const match of matches) {
      if (!ids.has(match.home) || !ids.has(match.away)) continue;
      const result=results.get(match.id); if (!result) continue;
      const home=mini.get(match.home),away=mini.get(match.away);
      home.goalDifference+=result.homeGoals-result.awayGoals;
      away.goalDifference+=result.awayGoals-result.homeGoals;
      home.goalsFor+=result.homeGoals; away.goalsFor+=result.awayGoals;
      if(result.homeGoals>result.awayGoals)home.points+=3;
      else if(result.homeGoals<result.awayGoals)away.points+=3;
      else {home.points++;away.points++;}
    }
    group.sort((a,b)=>{
      const ma=mini.get(a.clubId),mb=mini.get(b.clubId);
      return mb.points-ma.points || mb.goalDifference-ma.goalDifference || mb.goalsFor-ma.goalsFor ||
        (fallbackOrder[a.clubId]??999)-(fallbackOrder[b.clubId]??999) ||
        b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor ||
        b.awayGoals-a.awayGoals || b.wins-a.wins || b.awayWins-a.awayWins || a.clubName.localeCompare(b.clubName,"pt-BR");
    });
    output.push(...group); start=end;
  }
  return output;
}
function sortCupTable(rows) {
  return [...rows].sort((a,b) => b.points-a.points || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || b.awayGoals-a.awayGoals || b.wins-a.wins || b.awayWins-a.awayWins || (b.previousSeasonPoints ?? -1)-(a.previousSeasonPoints ?? -1) || a.cupSeed-b.cupSeed);
}
function roundRobin(teams, id, seasonYear, phase, startRound, startDate, legs = 1) {
  const ids = teams.map(team => team.id);
  if (ids.length % 2) ids.push(null);
  const fixed = ids[0], rotating = ids.slice(1), rounds = [];
  for (let round = 0; round < ids.length - 1; round++) {
    const pool = [fixed, ...rotating], games = [];
    for (let index = 0; index < pool.length / 2; index++) {
      let home = pool[index], away = pool[pool.length - 1 - index];
      if ((round + index) % 2) [home, away] = [away, home];
      if (home && away) games.push({ home, away });
    }
    rounds.push(games); rotating.unshift(rotating.pop());
  }
  const fixtures = [];
  for (let leg = 0; leg < legs; leg++) for (let round = 0; round < rounds.length; round++) {
    const date = new Date(startDate + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + (leg * rounds.length + round) * 7);
    for (let index = 0; index < rounds[round].length; index++) {
      const game = rounds[round][index], home = leg ? game.away : game.home, away = leg ? game.home : game.away;
      const roundNumber = startRound + leg * rounds.length + round;
      fixtures.push(makeMatch(`${id}-${seasonYear}-${phase}-r${roundNumber}-m${index + 1}`, roundNumber, phase, home, away, date.toISOString().slice(0, 10), leg + 1));
    }
  }
  return fixtures;
}

export function createGreeceLeagueSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Array.isArray(teams) || teams.length !== 14 || new Set(teams.map(team => team.id)).size !== 14) throw new RangeError("A Super League da Grécia deve ter exatamente 14 clubes.");
  const id = "greece-super-league-2026-27";
  const regular = roundRobin(teams, id, seasonYear, "regular", 1, "2026-08-22", 2);
  const results = new Map();
  for (const result of savedResults) if (result?.matchId && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId, clone(result));
  let splitFixtures = null, splitSeed = null;
  const regularComplete = () => regular.every(match => results.has(match.id));
  function regularTable() {
    const rows = new Map(teams.map(team => [team.id, baseRow(team)]));
    for (const match of regular) { const result = results.get(match.id); if (result) applyResult(rows, match, result); }
    return sortTable([...rows.values()], regular, results);
  }
  function ensureSplit() {
    if (!regularComplete() || splitFixtures) return;
    const table = regularTable();
    const top = table.slice(0, 4).map(row => row.clubId);
    const europe = table.slice(4, 8).map(row => row.clubId);
    const bottom = table.slice(8, 14).map(row => row.clubId);
    const basePoints = Object.fromEntries(table.map(row => [row.clubId, row.points]));
    for (const clubId of europe) basePoints[clubId] = Math.ceil(basePoints[clubId] / 2);
    const byId = new Map(teams.map(team => [team.id, team]));
    splitSeed = { top, europe, bottom, basePoints };
    splitFixtures = [
      ...roundRobin(top.map(clubId => byId.get(clubId)), id, seasonYear, "championship-playoff", 27, "2027-04-03", 2),
      ...roundRobin(europe.map(clubId => byId.get(clubId)), id, seasonYear, "european-playoff", 27, "2027-04-03", 2),
      ...roundRobin(bottom.map(clubId => byId.get(clubId)), id, seasonYear, "playout", 27, "2027-04-03", 2)
    ];
  }
  function fixturesAll() { ensureSplit(); return [...regular, ...(splitFixtures ?? [])]; }
  function groupTable(clubIds, phase) {
    const rows = new Map(clubIds.map(clubId => {
      const team = teams.find(item => item.id === clubId);
      return [clubId, baseRow(team, splitSeed.basePoints[clubId])];
    }));
    for (const match of splitFixtures.filter(item => item.phase === phase)) {
      const result = results.get(match.id); if (result) applyResult(rows, match, result);
    }
    const regularOrder = Object.fromEntries(regularTable().map((row,index)=>[row.clubId,index]));
    const relevantMatches = [
      ...regular.filter(match=>clubIds.includes(match.home)&&clubIds.includes(match.away)),
      ...splitFixtures.filter(match=>match.phase===phase)
    ];
    return sortTable([...rows.values()], relevantMatches, results, regularOrder);
  }
  function getStandings() {
    if (!regularComplete()) return { regular: regularTable(), championship: [], europeanPlayoff: [], playout: [], splitStarted: false };
    ensureSplit();
    return {
      regular: regularTable(),
      championship: groupTable(splitSeed.top, "championship-playoff"),
      europeanPlayoff: groupTable(splitSeed.europe, "european-playoff"),
      playout: groupTable(splitSeed.bottom, "playout"),
      splitStarted: true,
      pointsHalvedForPositions5to8: true
    };
  }
  function getFinalRanking() {
    const standings = getStandings();
    if (!standings.splitStarted) return [];
    return [...standings.championship, ...standings.europeanPlayoff, ...standings.playout].map(row => row.clubId);
  }
  function getFixtures() {
    return fixturesAll().map(match => results.has(match.id) ? { ...match, ...clone(results.get(match.id)), status: "played" } : { ...match });
  }
  function recordMatchResult(matchId, input) {
    const match = fixturesAll().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-found" };
    if (results.has(matchId)) return { ok: false, reason: "result-already-recorded" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    results.set(matchId, { matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals });
    ensureSplit();
    return { ok: true, result: clone(results.get(matchId)), results: getResults() };
  }
  function getResults() { return [...results.values()].map(clone); }
  function getProgress() {
    const fixtures = fixturesAll(), complete = regularComplete() && fixtures.every(match => results.has(match.id));
    const standings = getStandings();
    return { competitionId: id, seasonYear, totalMatches: fixtures.length, matchesPlayed: results.size, competitionComplete: complete, champion: complete ? standings.championship[0]?.clubId ?? null : null, relegated: [], finalRanking: complete ? getFinalRanking() : null };
  }
  function getNationalPlaces(cupWinnerId = null) {
    const progress = getProgress(), ranking = progress.finalRanking ?? [], standings = getStandings();
    const place = position => ranking[position - 1] ? [ranking[position - 1]] : [];
    const cupWinnerPosition = cupWinnerId ? ranking.indexOf(cupWinnerId) + 1 : 0;
    const cupWinnerInTopFour = cupWinnerPosition >= 1 && cupWinnerPosition <= 4;
    const fifthPlace = standings.europeanPlayoff?.[0]?.clubId ? [standings.europeanPlayoff[0].clubId] : [];
    return {
      status: progress.competitionComplete ? "provisional-awaiting-domestic-cup-and-UEFA-rebalancing" : "awaiting-season-completion",
      accessList: "UEFA 2027/28",
      associationRank: 11,
      places: {
        championsLeaguePlayoff: { clubs: place(1), round: "play-off-round", status: progress.competitionComplete ? "provisional" : "pending" },
        championsLeagueQualifying: { clubs: place(2), round: "second-qualifying-round", status: progress.competitionComplete ? "provisional" : "pending" },
        europaLeague: { domesticCupWinner: null, leagueCandidate: place(3), round: "second-qualifying-round", status: "pending-domestic-cup-winner-and-UEFA-rebalancing" },
        conferenceLeague: { leagueCandidate: place(4), round: "second-qualifying-round", status: "pending-domestic-cup-and-UEFA-rebalancing" },
        extraEuropaLeagueCandidate: { clubs: cupWinnerId ? (cupWinnerInTopFour ? fifthPlace : []) : fifthPlace, round: "play-off-round", status: cupWinnerId ? (cupWinnerInTopFour ? "allocated" : "not-eligible") : "conditional-on-cup-winner-finishing-in-top-four" }
      },
      note: "Distribuição-base 2027/28: campeão nos play-offs da Champions; vice na 2ª pré-eliminatória da Champions; campeão da Copa nos play-offs da Europa League; 3º na 2ª pré-eliminatória da Europa League; 4º na 2ª pré-eliminatória da Conference League. Se o campeão da Copa terminar entre os quatro primeiros, a vaga da Copa na Europa League é redistribuída ao 5º colocado."
    };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress, getStandings,
    getTopScorers: () => [], getStatistics: () => ({ totalMatches: fixturesAll().length, matchesPlayed: results.size }),
    getGroups: () => splitSeed ? [{ id: "championship", name: "Play-offs do título", clubIds: splitSeed.top }, { id: "europe", name: "Play-offs europeus", clubIds: splitSeed.europe }, { id: "playout", name: "Play-out", clubIds: splitSeed.bottom }] : null,
    getRules: () => ({ tiebreakers: ["headToHeadPoints","headToHeadGoalDifference","headToHeadGoalsFor","regularSeasonPosition","goalDifference","goalsFor"], firstPhase: { clubs: 14, rounds: 26, matches: 182 }, split: { championshipPlayoff: 4, europeanPlayoff: 4, playout: 6 }, relegationPlaces: 0, pointsHalvedForPositions5to8: true }),
    getNationalPlaces,
    getCoverage: () => "14 clubes; 26 rodadas regulares; depois, play-offs 1–4 (6 jogos por clube), 5–8 (6 jogos por clube, pontos reduzidos à metade e arredondados para cima) e play-out 9–14 (10 jogos por clube). Sem rebaixamento no Manager2027."
  });
}

export function createGreeceCupSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Array.isArray(teams) || teams.length !== 28 || new Set(teams.map(team => team.id)).size !== 28) throw new RangeError("A Copa da Grécia deve ter exatamente 28 participantes.");
  const id = "greece-cup-2026-27", results = new Map(), fixtures = [];
  const cupOnly = teams.filter(team => team.tier === "super-league-2-cup-only");
  const leagueTeams = teams.filter(team => team.tier === "super-league-1");
  const european = leagueTeams.filter(team => team.europeanEntrant);
  const nonEuropean = leagueTeams.filter(team => !team.europeanEntrant);
  if (cupOnly.length !== 14 || european.length !== 5 || nonEuropean.length !== 9) throw new RangeError("A composição oficial da Copa da Grécia 2026/27 não confere.");
  const preliminary = [...cupOnly].sort((a,b) => a.cupSeed-b.cupSeed);
  const qualifierLeagueTeams = [...nonEuropean].sort((a,b) => a.cupSeed-b.cupSeed);
  const firstRoundHome = cupOnly.find(team => team.id === "gr-ao-trikala");
  const firstRoundAway = cupOnly.find(team => team.id === "gr-ael");
  const firstByeIds = preliminary.filter(team => !["gr-ao-trikala","gr-ael"].includes(team.id)).map(team => team.id);
  fixtures.push(makeMatch(`${id}-${seasonYear}-qualifying-1-1`, 1, "qualifying-1", firstRoundHome.id, firstRoundAway.id, "2026-08-11"));
  let leaguePhaseTeams = null, leagueFixtures = null, leaguePots = null, leagueSeed = null;
  let playoffFixtures = [], quarterFixtures = [], semiFixtures = [], finalFixture = null;
  for (const result of savedResults) if (result?.matchId && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId, clone(result));
  function winnerSingle(match) {
    const result = results.get(match.id);
    if (!result) return null;
    const homeGoals = result.homeGoals + (result.extraTimeHomeGoals ?? 0);
    const awayGoals = result.awayGoals + (result.extraTimeAwayGoals ?? 0);
    if (homeGoals !== awayGoals) return homeGoals > awayGoals ? match.home : match.away;
    if (!Number.isInteger(result.homePenalties) || !Number.isInteger(result.awayPenalties) || result.homePenalties === result.awayPenalties) return null;
    return result.homePenalties > result.awayPenalties ? match.home : match.away;
  }
  function winnerTwoLegs(phase, tieIndex) {
    const games = fixtures.filter(match => match.phase === phase && match.tieIndex === tieIndex).sort((a,b) => a.leg-b.leg);
    if (games.length !== 2 || games.some(match => !results.has(match.id))) return null;
    const first = games[0], second = games[1], r1 = results.get(first.id), r2 = results.get(second.id);
    let homeGoals = r1.homeGoals + r2.awayGoals + (r2.extraTimeAwayGoals ?? 0), awayGoals = r1.awayGoals + r2.homeGoals + (r2.extraTimeHomeGoals ?? 0);
    if (homeGoals !== awayGoals) return homeGoals > awayGoals ? first.home : first.away;
    if (!Number.isInteger(r2.homePenalties) || !Number.isInteger(r2.awayPenalties) || r2.homePenalties === r2.awayPenalties) return null;
    return r2.homePenalties > r2.awayPenalties ? second.home : second.away;
  }
  function ensureLeaguePhase() {
    if (leaguePhaseTeams) return;
    const first = fixtures.find(match => match.phase === "qualifying-1");
    const firstWinner = winnerSingle(first);
    if (!firstWinner) return;
    const round1Winners = [firstWinner, ...firstByeIds];
    const qualifying = [...round1Winners.map(clubId => teams.find(team => team.id === clubId)), ...qualifierLeagueTeams];
    if (qualifying.length !== 22) return;
    if (!fixtures.some(match => match.phase === "qualifying-2")) {
      for (let index = 0; index < 11; index++) {
        const home = qualifying[index].id, away = qualifying[21-index].id;
        const q2Dates = ["2026-08-17","2026-08-17","2026-08-17","2026-08-18","2026-08-18","2026-08-19","2026-08-19","2026-08-19","2026-08-19","2026-08-19","2026-08-24"];
        fixtures.push({ ...makeMatch(`${id}-${seasonYear}-qualifying-2-${index+1}`, 2, "qualifying-2", home, away, q2Dates[index]), tieIndex: index });
      }
    }
    const q2 = fixtures.filter(match => match.phase === "qualifying-2");
    if (!q2.every(match => winnerSingle(match))) return;
    const winners = q2.map(winnerSingle);
    const leagueIds = [...european.map(team => team.id), ...winners].sort((a,b) => teams.find(team => team.id === a).cupSeed - teams.find(team => team.id === b).cupSeed);
    leaguePhaseTeams = leagueIds.map(clubId => teams.find(team => team.id === clubId));
    const pots = Array.from({length:4}, (_, index) => leaguePhaseTeams.slice(index*4, index*4+4));
    leaguePots = pots.map(pot => pot.map(team => team.id));
    leagueSeed = leaguePhaseTeams.map(team => team.id);
    const roundDates = ["2026-09-02","2026-09-09",null,"2026-12-02"];
    const ofiPotIndex = pots[1].findIndex(team => team.id === "gr-ofi");
    const olympiacosPotIndex = pots[0].findIndex(team => team.id === "gr-olympiacos");
    const uelPotShift = (ofiPotIndex - olympiacosPotIndex + 4) % 4;
    const pairings = [
      [[0,0,0],[1,1,0],[2,2,0],[3,3,0]],
      [[0,2,0],[1,3,0]],
      [[0,1,uelPotShift],[2,3,0]],
      [[0,3,0],[1,2,0]]
    ];
    leagueFixtures = [];
    for (let round = 0; round < 4; round++) {
      let gameNumber = 0;
      for (const [a,b,shift = 0] of pairings[round]) {
        if (a === b) {
          for (const [left,right] of [[0,1],[2,3]]) {
            const home = pots[a][left].id, away = pots[b][right].id;
            leagueFixtures.push(makeMatch(`${id}-${seasonYear}-league-r${round+1}-m${++gameNumber}`, 3+round, "league-phase", home, away, roundDates[round]));
          }
        } else {
          for (let index = 0; index < 4; index++) {
            let home = pots[a][index].id, away = pots[b][(index+shift)%4].id;
            if ((index+round)%2) [home,away] = [away,home];
            const uelMatch = [home,away].includes("gr-ofi") && [home,away].includes("gr-olympiacos");
            const matchDate = round === 2 ? (uelMatch ? "2026-09-16" : "2026-10-28") : roundDates[round];
            leagueFixtures.push(makeMatch(`${id}-${seasonYear}-league-r${round+1}-m${++gameNumber}`, 3+round, "league-phase", home, away, matchDate));
          }
        }
      }
    }
    // A League Phase oficial exige duas partidas em casa e duas fora por clube.
    const adjacency = new Map();
    leagueFixtures.forEach((match,index) => {
      for (const clubId of [match.home,match.away]) {
        if (!adjacency.has(clubId)) adjacency.set(clubId,[]);
        adjacency.get(clubId).push(index);
      }
    });
    const usedEdges = new Set();
    for (const [start,edges] of adjacency) {
      if (!edges.some(index => !usedEdges.has(index))) continue;
      const stack = [{clubId:start,via:null}], pathClubs = [], pathEdges = [];
      while (stack.length) {
        const current = stack[stack.length-1].clubId;
        const edgeIndex = (adjacency.get(current) ?? []).find(index => !usedEdges.has(index));
        if (edgeIndex !== undefined) {
          usedEdges.add(edgeIndex);
          const match = leagueFixtures[edgeIndex];
          const next = match.home === current ? match.away : match.home;
          stack.push({clubId:next,via:edgeIndex});
        } else {
          const node = stack.pop();
          pathClubs.push(node.clubId);
          if (node.via !== null) pathEdges.push(node.via);
        }
      }
      pathClubs.reverse(); pathEdges.reverse();
      pathEdges.forEach((edgeIndex,index) => {
        leagueFixtures[edgeIndex] = {...leagueFixtures[edgeIndex],home:pathClubs[index],away:pathClubs[index+1]};
      });
    }
    fixtures.push(...leagueFixtures);
  }
  function leagueTable() {
    if (!leaguePhaseTeams) return [];
    const rows = new Map(leaguePhaseTeams.map(team => [team.id, baseRow(team)]));
    for (const match of leagueFixtures) { const result = results.get(match.id); if (result) applyResult(rows, match, result); }
    return sortCupTable([...rows.values()]);
  }
  function ensureKnockouts() {
    ensureLeaguePhase();
    if (!leagueFixtures || !leagueFixtures.every(match => results.has(match.id))) return;
    const table = leagueTable();
    if (!playoffFixtures.length) {
      const pairs = [[4,11],[5,10],[6,9],[7,8]];
      playoffFixtures = pairs.map(([homeIndex,awayIndex],index) => ({...makeMatch(`${id}-${seasonYear}-playoff-${index+1}`,7,"playoff",table[homeIndex].clubId,table[awayIndex].clubId,"2026-12-22"),tieIndex:index}));
      fixtures.push(...playoffFixtures);
    }
    if (!playoffFixtures.every(match => winnerSingle(match))) return;
    const playoffWinners = playoffFixtures.map(winnerSingle);
    if (!quarterFixtures.length) {
      const pairs = [[table[0].clubId,playoffWinners[3]],[table[1].clubId,playoffWinners[2]],[table[2].clubId,playoffWinners[1]],[table[3].clubId,playoffWinners[0]]];
      quarterFixtures = pairs.map(([home,away],index) => ({...makeMatch(`${id}-${seasonYear}-quarter-${index+1}`,8,"quarter-final",home,away,"2027-01-12"),tieIndex:index}));
      fixtures.push(...quarterFixtures);
    }
    if (!quarterFixtures.every(match => winnerSingle(match))) return;
    if (!semiFixtures.length) {
      const winners = quarterFixtures.map(winnerSingle);
      const pairs = [[winners[0],winners[3]],[winners[1],winners[2]]];
      semiFixtures = pairs.flatMap(([home,away],index) => [
        {...makeMatch(`${id}-${seasonYear}-semi-${index+1}-1`,9,"semi-final",away,home,"2027-02-02",1),tieIndex:index},
        {...makeMatch(`${id}-${seasonYear}-semi-${index+1}-2`,9,"semi-final",home,away,"2027-02-09",2),tieIndex:index}
      ]);
      fixtures.push(...semiFixtures);
    }
    if (!semiFixtures.every(match => results.has(match.id))) return;
    const semiWinners = [winnerTwoLegs("semi-final",0),winnerTwoLegs("semi-final",1)];
    if (!semiWinners.every(Boolean)) return;
    if (!finalFixture) {
      finalFixture = makeMatch(`${id}-${seasonYear}-final`,10,"final",semiWinners[0],semiWinners[1],"2027-05-22");
      fixtures.push(finalFixture);
    }
  }
  function fixturesAll() { ensureKnockouts(); return fixtures; }
  function recordMatchResult(matchId,input) {
    const match = fixturesAll().find(item => item.id === matchId);
    if (!match) return {ok:false,reason:"match-not-found"};
    if (results.has(matchId)) return {ok:false,reason:"result-already-recorded"};
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return {ok:false,reason:"invalid-score"};
    for (const field of ["extraTimeHomeGoals","extraTimeAwayGoals","homePenalties","awayPenalties"]) {
      if (input[field] !== undefined && !validScore(input[field])) return {ok:false,reason:"invalid-score"};
    }
    const hasExtraTime = validScore(input.extraTimeHomeGoals) && validScore(input.extraTimeAwayGoals);
    let needsExtraTime = false, needsPenalties = false;
    if (["qualifying-1","qualifying-2","playoff","quarter-final"].includes(match.phase) && input.homeGoals === input.awayGoals) needsPenalties = true;
    if (match.phase === "final" && input.homeGoals === input.awayGoals) {
      needsExtraTime = !hasExtraTime;
      if (hasExtraTime) needsPenalties = input.homeGoals + input.extraTimeHomeGoals === input.awayGoals + input.extraTimeAwayGoals;
    }
    if (match.phase === "semi-final" && match.leg === 2) {
      const first = fixtures.find(item => item.phase === "semi-final" && item.tieIndex === match.tieIndex && item.leg === 1);
      const firstResult = first ? results.get(first.id) : null;
      if (firstResult) {
        const aggregateHome = firstResult.homeGoals + input.awayGoals;
        const aggregateAway = firstResult.awayGoals + input.homeGoals;
        if (aggregateHome === aggregateAway) {
          needsExtraTime = !hasExtraTime;
          if (hasExtraTime) needsPenalties = aggregateHome + input.extraTimeAwayGoals === aggregateAway + input.extraTimeHomeGoals;
        }
      }
    }
    if (needsExtraTime) return {ok:false,reason:"extra-time-required"};
    if (needsPenalties && (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return {ok:false,reason:"penalties-required"};
    results.set(matchId,{matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals,...(hasExtraTime?{extraTimeHomeGoals:input.extraTimeHomeGoals,extraTimeAwayGoals:input.extraTimeAwayGoals}:{}),...(Number.isInteger(input.homePenalties)?{homePenalties:input.homePenalties}:{}),...(Number.isInteger(input.awayPenalties)?{awayPenalties:input.awayPenalties}:{})});
    ensureKnockouts();
    return {ok:true,result:clone(results.get(matchId)),results:getResults()};
  }
  function getResults() { return [...results.values()].map(clone); }
  function getFixtures() { return fixturesAll().map(match => results.has(match.id) ? {...match,...clone(results.get(match.id)),status:"played"} : {...match}); }
  function getProgress() {
    const all = fixturesAll(), final = all.find(match => match.phase === "final"), complete = !!final && results.has(final.id);
    let champion = null;
    if (complete) champion = winnerSingle(final);
    return {competitionId:id,seasonYear,totalMatches:all.length,matchesPlayed:results.size,competitionComplete:complete,champion,relegated:[],finalRanking:null};
  }
  return Object.freeze({
    getFixtures, getAvailableMatches:getFixtures, recordMatchResult, getResults, getProgress,
    getStandings:leagueTable, getTopScorers:()=>[], getStatistics:()=>({totalMatches:fixturesAll().length,matchesPlayed:results.size}),
    getGroups:()=>leaguePots ? leaguePots.map((clubIds,index)=>({id:"pot-"+(index+1),name:"Pote "+(index+1),clubIds})) : null,
    getRules:()=>({participants:28,qualifying:{firstRound:"14 clubes: 13 SL2 elegíveis + campeão da Copa dos Amadores; um jogo e 12 folgas",secondRound:"22 clubes em 11 jogos; 9 SL1 não europeus entram"},leaguePhase:{clubs:16,groups:4,matchesPerClub:4,homeMatches:2,awayMatches:2,totalMatches:32,matchdayWindows:["01–03/09/2026","08–10/09/2026","15–17/09/2026 (OFI x Olympiacos, UEL)","27–29/10/2026 (demais clubes)","02/12/2026"],tiebreakers:["goalDifference","goalsFor","awayGoals","wins","awayWins","previousSeasonPoints2025_26"]},playerEligibility:{minimumGreekNationalTeamEligiblePlayers:2,birthDateFrom:"2004-01-01",mustRemainOnPitchIncludingExtraTime:true,requiresRosterValidation:true},substitutions:{maximum:5,windows:3,additionalInExtraTime:1},playoff:{positions:[5,6,7,8,9,10,11,12],singleMatch:true,extraTime:false,penalties:true},quarterFinal:{singleMatch:true,extraTime:false,penalties:true},semiFinal:{legs:2,awayGoals:false,extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},final:{singleMatch:true,venue:"OAKA",date:"2027-05-22",extraTimeOnDraw:true,penaltiesAfterExtraTime:true}}),
    getNationalPlaces:()=>({europaLeaguePlayoffRound:1,status:getProgress().competitionComplete?"provisional-awaiting-UEFA-admission":"awaiting-cup-completion",accessList:"UEFA 2027/28",qualification:"O campeão da Copa da Grécia entra nos play-offs da UEFA Europa League 2027/28, sujeito à redistribuição UEFA."}),
    getCoverage:()=>"28 participantes; 1º pré-eliminatório, 2º pré-eliminatório, League Phase de 16 clubes (4 jogos por equipe), playoffs, quartas, semifinais em ida e volta e final única."
  });
}
