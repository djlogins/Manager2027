import { createNationalLeagueEngine } from "./national-league-engine.js";
import { italianSerieCGroups2026_27 } from "../data/italian-leagues-2026-27.js";
import { getCompetitionRules } from "../data/competition-rules.js";

function dateForSeason(seasonYear, monthDay) {
  return String(seasonYear - 1) + monthDay;
}
function fixture(id, competitionId, seasonYear, round, phase, home, away, date, extraTime = false) {
  return { id, competitionId, seasonYear, round, phase, home, away, date, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated", extraTimeAllowed: extraTime };
}
function scoreWinner(match, results, ranking) {
  const result = results.get(match.id);
  if (!result) return null;
  const home = result.homeGoals + Number(result.extraTimeHomeGoals ?? 0);
  const away = result.awayGoals + Number(result.extraTimeAwayGoals ?? 0);
  if (home !== away) return home > away ? match.home : match.away;
  return ranking.get(match.home) <= ranking.get(match.away) ? match.home : match.away;
}
function twoLegWinner(first, second, results, ranking, { extraTimeOnEqualLeaguePoints = false, leaguePoints = null, tiedWinner = null } = {}) {
  const a = results.get(first.id), b = results.get(second.id);
  if (!a || !b) return null;
  const homePoints = (a.homeGoals > a.awayGoals ? 3 : a.homeGoals === a.awayGoals ? 1 : 0) +
    (b.awayGoals > b.homeGoals ? 3 : b.awayGoals === b.homeGoals ? 1 : 0);
  const awayPoints = (a.awayGoals > a.homeGoals ? 3 : a.awayGoals === a.homeGoals ? 1 : 0) +
    (b.homeGoals > b.awayGoals ? 3 : b.homeGoals === b.awayGoals ? 1 : 0);
  if (homePoints !== awayPoints) return homePoints > awayPoints ? first.home : first.away;
  const homeGoals = a.homeGoals + b.awayGoals;
  const awayGoals = a.awayGoals + b.homeGoals;
  if (homeGoals !== awayGoals) return homeGoals > awayGoals ? first.home : first.away;
  const last = b;
  const extraHome = Number(last.extraTimeHomeGoals ?? 0);
  const extraAway = Number(last.extraTimeAwayGoals ?? 0);
  if (extraHome !== extraAway) return extraHome > extraAway ? second.home : second.away;
  const penaltiesHome = Number(last.homePenalties ?? 0);
  const penaltiesAway = Number(last.awayPenalties ?? 0);
  if (penaltiesHome !== penaltiesAway) return penaltiesHome > penaltiesAway ? second.home : second.away;
  if (extraTimeOnEqualLeaguePoints && leaguePoints &&
      leaguePoints.get(first.home) === leaguePoints.get(first.away) &&
      leaguePoints.get(first.home) !== undefined) return null;
  return ranking.get(first.home) <= ranking.get(first.away) ? first.home : first.away;
}
function rankedMap(standings) {
  return new Map(standings.map((row, index) => [row.clubId, index + 1]));
}
function pointsMap(standings) {
  return new Map(standings.map(row => [row.clubId, row.points]));
}
function resultFor(resultMap, id) { return resultMap.get(id) ?? null; }
function matchResult(match, resultMap) {
  const result = resultFor(resultMap, match.id);
  return result ? { ...match, ...result, status: "played" } : match;
}

function buildSerieBPostSeason({ competitionId, seasonYear, standings, results }) {
  const ranking = rankedMap(standings), leaguePoints = pointsMap(standings);
  const third = standings[2], fourth = standings[3];
  const thirdDirect = Boolean(third && fourth && third.points - fourth.points > 14);
  const post = [];
  let promoted = standings.slice(0, 2).map(row => row.clubId);
  let promotionWinner = thirdDirect ? third?.clubId ?? null : null;
  let promotionPending = !thirdDirect;
  let relegated = standings.slice(-3).map(row => row.clubId);
  let relegationPending = false;
  let relegationPlayout = null;

  if (!thirdDirect && standings.length === 20) {
    const prelim = [
      fixture(competitionId+"-"+seasonYear+"-post-p1",competitionId,seasonYear,39,"promotion-playoff-preliminary",standings[4].clubId,standings[7].clubId,dateForSeason(seasonYear,"-05-22"),true),
      fixture(competitionId+"-"+seasonYear+"-post-p2",competitionId,seasonYear,39,"promotion-playoff-preliminary",standings[5].clubId,standings[6].clubId,dateForSeason(seasonYear,"-05-22"),true)
    ];
    const w1 = scoreWinner(prelim[0],results,ranking), w2 = scoreWinner(prelim[1],results,ranking);
    if (!w1 || !w2) post.push(...prelim.filter(match=>!results.has(match.id)));
    else {
      const semi1 = [
        fixture(competitionId+"-"+seasonYear+"-post-s1a",competitionId,seasonYear,40,"promotion-playoff-semi-final",standings[2].clubId,w2,dateForSeason(seasonYear,"-05-29")),
        fixture(competitionId+"-"+seasonYear+"-post-s1b",competitionId,seasonYear,41,"promotion-playoff-semi-final",w2,standings[2].clubId,dateForSeason(seasonYear,"-06-02"))
      ];
      const semi2 = [
        fixture(competitionId+"-"+seasonYear+"-post-s2a",competitionId,seasonYear,40,"promotion-playoff-semi-final",standings[3].clubId,w1,dateForSeason(seasonYear,"-05-29")),
        fixture(competitionId+"-"+seasonYear+"-post-s2b",competitionId,seasonYear,41,"promotion-playoff-semi-final",w1,standings[3].clubId,dateForSeason(seasonYear,"-06-02"))
      ];
      const sw1 = twoLegWinner(semi1[0],semi1[1],results,ranking);
      const sw2 = twoLegWinner(semi2[0],semi2[1],results,ranking);
      if (!sw1 || !sw2) post.push(...[...semi1,...semi2].filter(match=>!results.has(match.id)));
      else {
        const final = [
          fixture(competitionId+"-"+seasonYear+"-post-f1",competitionId,seasonYear,42,"promotion-playoff-final",sw1,sw2,dateForSeason(seasonYear,"-06-06")),
          fixture(competitionId+"-"+seasonYear+"-post-f2",competitionId,seasonYear,43,"promotion-playoff-final",sw2,sw1,dateForSeason(seasonYear,"-06-10"))
        ];
        promotionWinner = twoLegWinner(final[0],final[1],results,ranking,{extraTimeOnEqualLeaguePoints:true,leaguePoints});
        promotionPending = !promotionWinner;
        if (!promotionWinner) post.push(...final.filter(match=>!results.has(match.id)));
        else promoted.push(promotionWinner);
      }
    }
  } else if (thirdDirect && third) promoted.push(third.clubId);

  const fourthPlace = standings[15], fifthPlace = standings[16];
  const relegationGap = fourthPlace && fifthPlace ? fourthPlace.points - fifthPlace.points : 0;
  const directFourthRelegated = Boolean(fourthPlace && fifthPlace && relegationGap > 4);
  if (directFourthRelegated) relegated.push(fourthPlace.clubId);
  else if (fourthPlace && fifthPlace) {
    const playOut = [
      fixture(competitionId+"-"+seasonYear+"-post-r1",competitionId,seasonYear,40,"relegation-playout",fourthPlace.clubId,fifthPlace.clubId,dateForSeason(seasonYear,"-06-02")),
      fixture(competitionId+"-"+seasonYear+"-post-r2",competitionId,seasonYear,41,"relegation-playout",fifthPlace.clubId,fourthPlace.clubId,dateForSeason(seasonYear,"-06-06"))
    ];
    const survivor = twoLegWinner(playOut[0],playOut[1],results,ranking,{extraTimeOnEqualLeaguePoints:true,leaguePoints,tiedWinner:fifthPlace.clubId});
    relegationPlayout = playOut.map(match=>matchResult(match,results));
    if (!survivor) { relegationPending = true; post.push(...playOut.filter(match=>!results.has(match.id))); }
    else relegated.push(survivor===fourthPlace.clubId?fifthPlace.clubId:fourthPlace.clubId);
  }
  return { fixtures:post, promoted, promotionWinner, promotionPending, relegated, relegationPending, relegationPlayout, thirdDirect, directFourthRelegated };
}

function buildSerieCPlayouts({ competitionId, seasonYear, groupEngines, results }) {
  const fixtures = [], relegated = [], pending = [];
  const groupSummaries = {};
  for (const group of groupEngines) {
    const table = group.league.getStandings(), ranking = rankedMap(table), rows = table;
    if (rows.length !== 20 || rows.some(row=>row.played!==38)) {
      groupSummaries[group.groupId] = { complete:false, relegated:null, playouts:[] };
      continue;
    }
    relegated.push(rows[19].clubId);
    const groupRelegated = [rows[19].clubId];
    const pairs = [[rows[15],rows[18]],[rows[16],rows[17]]];
    const pairSummaries = [];
    for (let index=0;index<pairs.length;index++) {
      const [higher,lower]=pairs[index];
      if (higher.points-lower.points>8) {
        relegated.push(lower.clubId);
        groupRelegated.push(lower.clubId);
        pairSummaries.push({higher:higher.clubId,lower:lower.clubId,status:"lower-relegated-directly"});
        continue;
      }
      const first=fixture(competitionId+"-"+seasonYear+"-post-"+group.groupId+"-"+(index+1)+"a",competitionId,seasonYear,39,"relegation-playout-"+group.groupId,higher.clubId,lower.clubId,dateForSeason(seasonYear,"-05-09"));
      const second=fixture(competitionId+"-"+seasonYear+"-post-"+group.groupId+"-"+(index+1)+"b",competitionId,seasonYear,40,"relegation-playout-"+group.groupId,lower.clubId,higher.clubId,dateForSeason(seasonYear,"-05-16"));
      const survivor=twoLegWinner(first,second,results,ranking);
      if (!survivor) {
        pending.push(first,second);
        pairSummaries.push({higher:higher.clubId,lower:lower.clubId,status:"playout-pending",fixtures:[first.id,second.id]});
      } else {
        const loser=survivor===higher.clubId?lower.clubId:higher.clubId;
        relegated.push(loser);
        groupRelegated.push(loser);
        pairSummaries.push({higher:higher.clubId,lower:lower.clubId,status:"completed",relegated:loser});
      }
    }
    groupSummaries[group.groupId]={complete:pairSummaries.every(pair=>pair.status!=="playout-pending"),relegated:groupRelegated,playouts:pairSummaries};
  }
  fixtures.push(...pending);
  return { fixtures, relegated, pending:pending.length>0, groups:groupSummaries };
}

export function createItalianSerieBSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], competitionId = "italy-serie-b-2026-27" } = {}) {
  const league = createNationalLeagueEngine({
    competitionId, seasonYear, teams,
    startDate: dateForSeason(seasonYear, "-08-21"),
    calendar: seasonYear === 2027 ? { roundIntervals: Array.from({ length: 37 }, (_, index) => [5, 13, 21, 29].includes(index) ? 3 : 7), minRestDays: 3 } : { minRestDays: 3 },
    savedResults, relegationPlaces: 0,
    tiebreakers: getCompetitionRules(competitionId)?.tiebreakers
  });
  const rules = getCompetitionRules(competitionId);
  const postResults = new Map(savedResults.filter(result=>result?.matchId?.includes("-post-")).map(result=>[result.matchId,result]));
  const regularFixtures=league.getFixtures();
  const currentPost=()=>league.getProgress().competitionComplete ? buildSerieBPostSeason({competitionId,seasonYear,standings:league.getStandings(),results:postResults}) : {fixtures:[],promoted:null,relegated:null,promotionPending:true,relegationPending:true};
  const getFixtures=()=>[...regularFixtures,...[...postResults.values()].filter(result=>result.home&&result.away).map(result=>({...result,status:"played"})),...currentPost().fixtures.map(match=>matchResult(match,postResults))];
  const getAvailableMatches=()=>getFixtures().filter(match=>match.status!=="played");
  const recordMatchResult=(matchId,input)=>{
    if(regularFixtures.some(match=>match.id===matchId)) return league.recordMatchResult(matchId,input);
    const match=currentPost().fixtures.find(item=>item.id===matchId);
    if(!match) return {ok:false,reason:"match-not-found"};
    if((match.id.endsWith("-post-f2")||match.id.endsWith("-post-r2")) && Number.isInteger(input?.homeGoals) && Number.isInteger(input?.awayGoals)) {
      const candidate=new Map(postResults); candidate.set(match.id,{...input,matchId});
      const firstId=match.id.endsWith("-post-f2")?match.id.replace("-post-f2","-post-f1"):match.id.replace("-post-r2","-post-r1");
      const firstResult=candidate.get(firstId);
      const tiedAggregate=firstResult && firstResult.homeGoals+input.awayGoals===firstResult.awayGoals+input.homeGoals;
      const sameLeaguePoints=firstResult && league.getStandings().find(row=>row.clubId===firstResult.home)?.points===league.getStandings().find(row=>row.clubId===firstResult.away)?.points;
      if(tiedAggregate && sameLeaguePoints && !Number.isInteger(input.extraTimeHomeGoals)) return {ok:false,reason:"extra-time-required"};
      if(tiedAggregate && sameLeaguePoints && Number(input.extraTimeHomeGoals??0)===Number(input.extraTimeAwayGoals??0) && !Number.isInteger(input.homePenalties)) return {ok:false,reason:"penalties-required"};
    }
    if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0) return {ok:false,reason:"invalid-score"};
    if(match.extraTimeAllowed&&input.homeGoals===input.awayGoals&&!Number.isInteger(input.extraTimeHomeGoals)) return {ok:false,reason:"extra-time-required"};
    postResults.set(matchId,{...match,matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals,...(Number.isInteger(input.extraTimeHomeGoals)?{extraTimeHomeGoals:input.extraTimeHomeGoals,extraTimeAwayGoals:input.extraTimeAwayGoals??0}:{}),...(Number.isInteger(input.homePenalties)?{homePenalties:input.homePenalties,awayPenalties:input.awayPenalties??0}:{})});
    return {ok:true,result:postResults.get(matchId),results:getResults()};
  };
  const getResults=()=>[...league.getResults(),...postResults.values()];
  const getProgress=()=>{
    const base=league.getProgress();
    if(!base.competitionComplete) return {...base,promoted:null,relegated:null,promotionPending:true,relegationPending:true};
    const post=currentPost();
    const complete=!post.promotionPending&&!post.relegationPending;
    return {...base,totalMatches:regularFixtures.length+postResults.size+post.fixtures.length,competitionComplete:complete,regularSeasonComplete:true,promoted:post.promoted,relegated:post.relegationPending?null:post.relegated,promotionPending:post.promotionPending,relegationPending:post.relegationPending,promotionPlayoffWinner:post.promotionWinner,relegationPlayout:post.relegationPlayout,directFourthRelegation:post.directFourthRelegated};
  };
  return Object.freeze({
    getFixtures,getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:teams.map(team=>team.id)}],
    getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:league.getStatistics,
    getRules:()=>rules,
    getCoverage:()=>"20 clubes; 38 rodadas e 380 partidas. Playoffs e play-out são gerados e disputados após a fase regular."
  });
}

export function createItalianSerieCSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], competitionId = "italy-serie-c-2026-27" } = {}) {
  const groups = Object.entries(italianSerieCGroups2026_27);
  const postResults = new Map(savedResults.filter(result=>result?.matchId?.includes("-post-")).map(result=>[result.matchId,result]));
  const groupEngines = groups.map(([groupId, clubIds]) => {
    const selected = teams.filter(team => clubIds.includes(team.id));
    if (selected.length !== 20) throw new TypeError("O " + groupId + " da Serie C italiana precisa ter 20 clubes.");
    return {
      groupId, clubIds,
      league: createNationalLeagueEngine({
        competitionId: competitionId + "-" + groupId, seasonYear, teams: selected,
        startDate: dateForSeason(seasonYear, "-08-23"),
        calendar: { roundIntervals: Array.from({ length: 37 }, (_, index) => [3, 12, 19, 26].includes(index) ? 3 : 7), minRestDays: 3 },
        savedResults, relegationPlaces: 0,
        tiebreakers: getCompetitionRules(competitionId)?.tiebreakers
      })
    };
  });
  const rules = getCompetitionRules(competitionId);
  const getGroups=()=>groupEngines.map(group=>({id:group.groupId,name:"Girone "+group.groupId,clubIds:group.clubIds}));
  const getStandings=groupId=>groupId?groupEngines.find(group=>group.groupId===groupId)?.league.getStandings()??[]:groupEngines.flatMap(group=>group.league.getStandings().map(row=>({...row,groupId:group.groupId,groupName:"Girone "+group.groupId})));
  const getRegularFixtures=()=>groupEngines.flatMap(group=>group.league.getFixtures().map(match=>({...match,competitionId,groupId:group.groupId,groupName:"Girone "+group.groupId})));
  const getPost=()=>groupEngines.every(group=>group.league.getProgress().competitionComplete)?buildSerieCPlayouts({competitionId,seasonYear,groupEngines,results:postResults}):{fixtures:[],relegated:[],pending:true,groups:{}};
  const getFixtures=()=>[...getRegularFixtures(),...[...postResults.values()].filter(result=>result.home&&result.away).map(result=>({...result,status:"played"})),...getPost().fixtures.map(match=>matchResult(match,postResults))];
  const getResults=()=>groupEngines.flatMap(group=>group.league.getResults()).concat([...postResults.values()]);
  const recordMatchResult=(matchId,input)=>{
    const owner=groupEngines.find(group=>group.league.getFixtures().some(match=>match.id===matchId));
    if(owner) return owner.league.recordMatchResult(matchId,input);
    const match=getPost().fixtures.find(item=>item.id===matchId);
    if(!match) return {ok:false,reason:"match-not-found"};
    if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0) return {ok:false,reason:"invalid-score"};
    postResults.set(matchId,{...match,matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals});
    return {ok:true,result:postResults.get(matchId),results:getResults()};
  };
  const getProgress=()=>{
    const perGroup=Object.fromEntries(groupEngines.map(group=>[group.groupId,group.league.getProgress()]));
    const regularComplete=Object.values(perGroup).every(progress=>progress.competitionComplete);
    const directPromoted=regularComplete?groupEngines.map(group=>group.league.getStandings()[0]?.clubId).filter(Boolean):null;
    const post=getPost();
    const relegationComplete=regularComplete&&!post.pending;
    return {
      competitionId,seasonYear,totalMatches:getRegularFixtures().length+postResults.size+getPost().fixtures.length,
      matchesPlayed:getResults().length,competitionComplete:false,regularSeasonComplete:regularComplete,
      champion:null,promoted:directPromoted,directPromoted,
      promotionPlayoffPending:true,promotionPlayoffStatus:regularComplete?"awaiting-coppa-italia-serie-c-winner":"not-started",promotionPlayoffQualifiers:regularComplete?groupEngines.flatMap(group=>group.league.getStandings().slice(1,10).map(row=>row.clubId)):null,
      relegated:relegationComplete?post.relegated:null,relegationPending:!relegationComplete,
      groupProgress:perGroup,relegationGroups:post.groups,
      finalRanking:regularComplete?getGroups().flatMap(group=>groupEngines.find(item=>item.groupId===group.id).league.getStandings().map(row=>row.clubId)):null,
      promotionRules:rules.promotion,relegationRules:rules.relegation,
      note:"Os três campeões de grupo sobem diretamente. A quarta vaga depende do playoff nacional de 28 clubes (2º a 10º dos três grupos e vencedora da Coppa Italia Serie C). A competição de copa não faz parte desta etapa; por isso o quarto acesso permanece pendente, sem inventar uma vaga. O rebaixamento à Serie D é definido nos play-outs."
    };
  };
  return Object.freeze({
    getFixtures,getAvailableMatches:()=>getFixtures().filter(match=>match.status!=="played"),recordMatchResult,getResults,getProgress,
    getGroups,getStandings,
    getTopScorers:()=>groupEngines.flatMap(group=>group.league.getTopScorers()).sort((a,b)=>b.goals-a.goals),
    getStatistics:()=>groupEngines.reduce((sum,group)=>{const stats=group.league.getStatistics();for(const [key,value] of Object.entries(stats))sum[key]=(sum[key]??0)+value;return sum;},{}),
    getRules:()=>rules,
    getCoverage:()=>"60 clubes em três grupos regionais; 38 rodadas por grupo, 1.140 partidas. Play-outs gerados; playoff de promoção nacional depende também da Coppa Italia Serie C."
  });
}
