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
  const thirdDirect = false; // A terceira vaga é sempre decidida pelo playoff aprovado para esta etapa.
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
  const directFourthRelegated = false; // A quarta queda é sempre decidida pelo play-out desta etapa.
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


export function createItalianSerieBSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], competitionId = "italy-serie-b-2026-27" } = {}) {
  if (teams.length !== 20) throw new TypeError("A Serie B italiana precisa ter 20 clubes.");
  const league = createNationalLeagueEngine({
    competitionId, seasonYear, teams,
    startDate: dateForSeason(seasonYear, "-08-21"),
    calendar: { roundIntervals: Array.from({ length: 37 }, (_, index) => [3, 12, 19, 26].includes(index) ? 3 : 7), minRestDays: 3 },
    savedResults, relegationPlaces: 3,
    tiebreakers: getCompetitionRules(competitionId)?.tiebreakers
  });
  const postResults = new Map(savedResults.filter(result => result?.matchId?.includes("-post-")).map(result => [result.matchId, result]));
  const rules = getCompetitionRules(competitionId);
  const getPost = () => buildSerieBPostSeason({
    competitionId, seasonYear, standings: league.getStandings(), results: postResults
  });
  const getFixtures = () => {
    if (!league.getProgress().competitionComplete) return league.getFixtures();
    return [
    ...league.getFixtures(),
    ...[...postResults.values()].map(result => ({ ...result, status: "played" })),
    ...getPost().fixtures.map(match => matchResult(match, postResults))
  ];
  };
  const getResults = () => [...league.getResults(), ...postResults.values()];
  const recordMatchResult = (matchId, input) => {
    if (league.getFixtures().some(match => match.id === matchId)) return league.recordMatchResult(matchId, input);
    const match = getPost().fixtures.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-found" };
    if (!Number.isInteger(input?.homeGoals) || input.homeGoals < 0 || !Number.isInteger(input?.awayGoals) || input.awayGoals < 0) return { ok: false, reason: "invalid-score" };
    if (input.homeGoals === input.awayGoals && !Number.isInteger(input.extraTimeHomeGoals)) return { ok: false, reason: "extra-time-required" };
    if (input.homeGoals === input.awayGoals && Number(input.extraTimeHomeGoals ?? 0) === Number(input.extraTimeAwayGoals ?? 0) && !Number.isInteger(input.homePenalties)) return { ok: false, reason: "penalties-required" };
    if (Number.isInteger(input.homePenalties) && (!Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "invalid-penalties" };
    postResults.set(matchId, {
      ...match, matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals,
      ...(Number.isInteger(input.extraTimeHomeGoals) ? { extraTimeHomeGoals: input.extraTimeHomeGoals, extraTimeAwayGoals: input.extraTimeAwayGoals ?? 0 } : {}),
      ...(Number.isInteger(input.homePenalties) ? { homePenalties: input.homePenalties, awayPenalties: input.awayPenalties } : {})
    });
    return { ok: true, result: postResults.get(matchId), results: getResults() };
  };
  const getProgress = () => {
    const regular = league.getProgress();
    const post = getPost();
    return {
      ...regular, competitionId, seasonYear,
      totalMatches: league.getFixtures().length + postResults.size + post.fixtures.length,
      matchesPlayed: getResults().length,
      competitionComplete: regular.competitionComplete && !post.promotionPending && !post.relegationPending,
      promoted: post.promotionPending ? null : post.promoted,
      promotionPlayoffWinner: post.promotionWinner,
      promotionPlayoffPending: post.promotionPending,
      relegated: post.relegationPending ? null : post.relegated,
      relegationPending: post.relegationPending,
      relegationPlayout: post.relegationPlayout,
      promotionRules: rules?.promotion, relegationRules: rules?.relegation
    };
  };
  return Object.freeze({
    getFixtures, getAvailableMatches: () => getFixtures().filter(match => match.status !== "played"),
    recordMatchResult, getResults, getProgress,
    getStandings: () => league.getStandings(),
    getTopScorers: () => league.getTopScorers(),
    getStatistics: () => league.getStatistics(),
    getRules: () => rules,
    getCoverage: () => "20 clubes; 38 rodadas, 380 partidas; playoff de acesso e play-out de permanência."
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
  const compareCampaign=(a,b)=>(b.points??0)-(a.points??0)||(b.wins??0)-(a.wins??0)||(b.goalDifference??0)-(a.goalDifference??0)||(b.goalsFor??0)-(a.goalsFor??0)||String(a.groupId).localeCompare(String(b.groupId));
  const getPost=()=>{
    if(!groupEngines.every(group=>group.league.getProgress().competitionComplete)) return {fixtures:[],pending:true,qualifiers:null,directPromoted:null,winner:null,status:"not-started"};
    const tables=groupEngines.map(group=>({groupId:group.groupId,rows:group.league.getStandings()}));
    const champions=tables.map(({rows})=>rows[0]?.clubId).filter(Boolean);
    const runners=tables.map(({groupId,rows})=>({...rows[1],groupId})).filter(row=>row.clubId).sort(compareCampaign);
    const thirds=tables.map(({groupId,rows})=>({...rows[2],groupId})).filter(row=>row.clubId).sort(compareCampaign);
    if(champions.length!==3||runners.length!==3||thirds.length!==3) return {fixtures:[],pending:true,qualifiers:null,directPromoted:champions,winner:null,status:"not-started"};
    const qualifiers=[runners[0].clubId,runners[1].clubId,runners[2].clubId,thirds[0].clubId];
    const semi1=fixture(competitionId+"-"+seasonYear+"-post-semi-1",competitionId,seasonYear,39,"promotion-playoff-semifinal",runners[0].clubId,thirds[0].clubId,dateForSeason(seasonYear,"-05-09"),true);
    const semi2=fixture(competitionId+"-"+seasonYear+"-post-semi-2",competitionId,seasonYear,39,"promotion-playoff-semifinal",runners[1].clubId,runners[2].clubId,dateForSeason(seasonYear,"-05-09"),true);
    const winner=(match)=>{const r=postResults.get(match.id);if(!r)return null;const h=r.homeGoals+(r.extraTimeHomeGoals??0),a=r.awayGoals+(r.extraTimeAwayGoals??0);if(h!==a)return h>a?match.home:match.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;return null;};
    const w1=winner(semi1),w2=winner(semi2);
    const played=[semi1,semi2].filter(match=>postResults.has(match.id));
    if(!w1||!w2) return {fixtures:[semi1,semi2].filter(match=>!postResults.has(match.id)),pending:true,qualifiers,directPromoted:champions,winner:null,status:played.length?"semifinals":"not-started"};
    const finalists=[w1,w2];
    const final=fixture(competitionId+"-"+seasonYear+"-post-final",competitionId,seasonYear,40,"promotion-playoff-final",finalists[0],finalists[1],dateForSeason(seasonYear,"-05-16"),true);
    final.neutralVenue=true;
    const finalWinner=winner(final);
    return {fixtures:postResults.has(final.id)?[]:[final],pending:!finalWinner,qualifiers,directPromoted:champions,winner:finalWinner,status:finalWinner?"complete":"final",final};
  };
  const getFixtures=()=>[...getRegularFixtures(),...[...postResults.values()].filter(result=>result.home&&result.away).map(result=>({...result,status:"played"})),...getPost().fixtures.map(match=>matchResult(match,postResults))];
  const getResults=()=>groupEngines.flatMap(group=>group.league.getResults()).concat([...postResults.values()]);
  const recordMatchResult=(matchId,input)=>{
    const owner=groupEngines.find(group=>group.league.getFixtures().some(match=>match.id===matchId));
    if(owner) return owner.league.recordMatchResult(matchId,input);
    const match=getPost().fixtures.find(item=>item.id===matchId);
    if(!match) return {ok:false,reason:"match-not-found"};
    if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0) return {ok:false,reason:"invalid-score"};
    if(input.homeGoals===input.awayGoals&&!Number.isInteger(input.extraTimeHomeGoals)) return {ok:false,reason:"extra-time-required"};
    if(input.homeGoals===input.awayGoals&&Number(input.extraTimeHomeGoals??0)===Number(input.extraTimeAwayGoals??0)&&!Number.isInteger(input.homePenalties)) return {ok:false,reason:"penalties-required"};
    if(Number.isInteger(input.homePenalties)&&(!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties)) return {ok:false,reason:"invalid-penalties"};
    postResults.set(matchId,{...match,matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals,...(Number.isInteger(input.extraTimeHomeGoals)?{extraTimeHomeGoals:input.extraTimeHomeGoals,extraTimeAwayGoals:input.extraTimeAwayGoals??0}:{}),...(Number.isInteger(input.homePenalties)?{homePenalties:input.homePenalties,awayPenalties:input.awayPenalties}:{})});
    return {ok:true,result:postResults.get(matchId),results:getResults()};
  };
  const getProgress=()=>{
    const perGroup=Object.fromEntries(groupEngines.map(group=>[group.groupId,group.league.getProgress()]));
    const regularComplete=Object.values(perGroup).every(progress=>progress.competitionComplete);
    const post=getPost();
    const directPromoted=regularComplete?post.directPromoted:null;
    const promoted=regularComplete&&post.winner?[...directPromoted,post.winner]:directPromoted;
    return {
      competitionId,seasonYear,totalMatches:getRegularFixtures().length+postResults.size+post.fixtures.length,
      matchesPlayed:getResults().length,competitionComplete:regularComplete&&!post.pending,
      regularSeasonComplete:regularComplete,champion:null,promoted,directPromoted,
      promotionPlayoffPending:!regularComplete||post.pending,
      promotionPlayoffStatus:post.status,
      promotionPlayoffQualifiers:post.qualifiers,
      promotionPlayoffWinner:post.winner,
      relegated:regularComplete?[]:null,relegationPending:false,
      groupProgress:perGroup,relegationGroups:{},
      finalRanking:regularComplete?getGroups().flatMap(group=>groupEngines.find(item=>item.groupId===group.id).league.getStandings().map(row=>row.clubId)):null,
      promotionRules:rules.promotion,relegationRules:rules.relegation,
      note:"Sobem diretamente os três campeões de grupo. A quarta vaga é decidida por playoff próprio do Manager2027: os três vice-campeões e o melhor terceiro; semifinais e final em jogo único, com prorrogação e pênaltis se necessário. Não há rebaixamento na Serie C."
    };
  };
  return Object.freeze({
    getFixtures,getAvailableMatches:()=>getFixtures().filter(match=>match.status!=="played"),recordMatchResult,getResults,getProgress,
    getGroups,getStandings,
    getTopScorers:()=>groupEngines.flatMap(group=>group.league.getTopScorers()).sort((a,b)=>b.goals-a.goals),
    getStatistics:()=>groupEngines.reduce((sum,group)=>{const stats=group.league.getStatistics();for(const [key,value] of Object.entries(stats))sum[key]=(sum[key]??0)+value;return sum;},{}),
    getRules:()=>rules,
    getCoverage:()=>"60 clubes em três grupos regionais; 38 rodadas por grupo, 1.140 partidas. Três acessos diretos e um playoff próprio de quatro clubes; sem rebaixamento."
  });
}
