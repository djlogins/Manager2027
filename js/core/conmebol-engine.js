import { createMatchEngine } from "./match-engine.js";
import { CONMEBOL_RANKING_2027_COMPLETE, LIBERTADORES_2027, SULAMERICANA_2027 } from "../data/conmebol-2027.js";
import {
  buildLibertadoresGroupPots, buildSudamericanaGroupPots, drawConmebolGroups,
  generateConmebolGroupFixtures, calculateConmebolGroupStandings,
  rankConmebolGroupPlacements, buildSudamericanaPlayoffFixtures
} from "./conmebol-qualification.js";

const LIB = "libertadores-2027";
const SUD = "sul-americana-2027";
const GROUP_DATES = ["2027-04-07","2027-04-13","2027-04-27","2027-05-04","2027-05-18","2027-05-25"];
const KNOCKOUT = {
  libertadores: [
    { id:"oitavas", name:"Oitavas de final", dates:["2027-08-11","2027-08-18"], legs:2, count:8 },
    { id:"quartas", name:"Quartas de final", dates:["2027-09-15","2027-09-22"], legs:2, count:4 },
    { id:"semifinal", name:"Semifinais", dates:["2027-10-20","2027-10-27"], legs:2, count:2 },
    { id:"final", name:"Final", dates:["2027-11-27"], legs:1, count:1 }
  ],
  sudamericana: [
    { id:"oitavas", name:"Oitavas de final", dates:["2027-08-11","2027-08-18"], legs:2, count:8 },
    { id:"quartas", name:"Quartas de final", dates:["2027-09-15","2027-09-22"], legs:2, count:4 },
    { id:"semifinal", name:"Semifinais", dates:["2027-10-20","2027-10-27"], legs:2, count:2 },
    { id:"final", name:"Final", dates:["2027-11-20"], legs:1, count:1 }
  ]
};
const unique = values => [...new Set(values.filter(Boolean))];
const hasScore = result => Number.isInteger(result?.homeGoals) && Number.isInteger(result?.awayGoals);
const resultMap = engine => new Map(engine.getResults().map(result => [result.matchId,result]));
const phaseState = (matches, results, complete) => !matches.length ? "pending" : complete ? "completed" :
  matches.some(match => hasScore(results.get(match.id))) ? "in-progress" : "scheduled";
const clubName = (names,id) => names.get(id) ?? id;
const shiftYear = (date,year) => date.replace(/^2027/,String(year));

function match(id, phase, home, away, date, names, extra={}) {
  return {
    id, competitionId: extra.competitionId, phase, home, away,
    homeName:clubName(names,home), awayName:clubName(names,away),
    date, seasonYear:Number(date.slice(0,4)), dateSource:extra.dateSource ?? "manager-generated-day-within-official-calendar-window",
    status:"scheduled", homeGoals:null, awayGoals:null,
    ...(extra.round ? {round:extra.round}:{}),
    ...(extra.leg ? {leg:extra.leg,tieId:extra.tieId}:{}),
    ...(extra.allowPenalties ? {allowPenalties:true}:{}),
    ...(extra.allowExtraTime ? {allowExtraTime:true}:{}),
    ...(extra.groupId ? {groupId:extra.groupId}:{}),
    ...(extra.neutralVenue ? {neutralVenue:true,homeAdvantage:false}:{})
  };
}
function tieWinner(first,second,results) {
  const a=results.get(first.id), b=second ? results.get(second.id) : null;
  if(!hasScore(a) || (second && !hasScore(b))) return null;
  if(!second) {
    if(a.homeGoals!==a.awayGoals) return {winner:a.homeGoals>a.awayGoals?first.home:first.away,loser:a.homeGoals>a.awayGoals?first.away:first.home};
    if(first.allowExtraTime===true) {
      if(!Number.isInteger(a.extraTimeHomeGoals)||!Number.isInteger(a.extraTimeAwayGoals)) return null;
      if(a.extraTimeHomeGoals!==a.extraTimeAwayGoals) return {
        winner:a.extraTimeHomeGoals>a.extraTimeAwayGoals?first.home:first.away,
        loser:a.extraTimeHomeGoals>a.extraTimeAwayGoals?first.away:first.home
      };
    }
    if(Number.isInteger(a.homePenalties)&&Number.isInteger(a.awayPenalties)&&a.homePenalties!==a.awayPenalties)
      return {winner:a.homePenalties>a.awayPenalties?first.home:first.away,loser:a.homePenalties>a.awayPenalties?first.away:first.home};
    return null;
  }
  const homeGoals=a.homeGoals+b.awayGoals, awayGoals=a.awayGoals+b.homeGoals;
  if(homeGoals!==awayGoals) return {winner:homeGoals>awayGoals?first.home:first.away,loser:homeGoals>awayGoals?first.away:first.home};
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)
    return {winner:b.homePenalties>b.awayPenalties?second.home:second.away,loser:b.homePenalties>b.awayPenalties?second.away:second.home};
  return null;
}
function makeTwoLegTie(id,competitionId,phase,home,away,dates,names,year,extra={}) {
  const tieId=id;
  return [
    match(id+"-1",phase,home,away,shiftYear(dates[0],year),names,{competitionId,round:extra.round,leg:1,tieId,dateSource:extra.dateSource}),
    match(id+"-2",phase,away,home,shiftYear(dates[1],year),names,{competitionId,round:extra.round,leg:2,tieId,allowPenalties:true,dateSource:extra.dateSource})
  ];
}
function resolveTies(fixtures,results) {
  const byTie=new Map();
  for(const fixture of fixtures) {
    const key=fixture.tieId ?? fixture.id;
    if(!byTie.has(key)) byTie.set(key,[]);
    byTie.get(key).push(fixture);
  }
  return [...byTie.entries()].map(([tieId,tie])=>{
    const ordered=tie.sort((a,b)=>(a.leg??1)-(b.leg??1));
    const result=tieWinner(ordered[0],ordered[1]??null,results);
    return result?{...result,tieId}:null;
  });
}
function standingsFor(groups,fixtures,results) {
  return Object.fromEntries(Object.entries(groups).map(([id,group])=>[id,{
    ...group, standings:calculateConmebolGroupStandings({group,fixtures:fixtures.filter(m=>m.groupId===id),results,seed:id})
      .map(row=>({...row,groupId:id}))
  }]));
}
function stableHash(value) {
  let hash=2166136261;
  for(const character of String(value)){hash^=character.charCodeAt(0);hash=Math.imul(hash,16777619);}
  return hash>>>0;
}
function performanceMap(...rankedLists) {
  return new Map(rankedLists.flat().map(row=>[row.clubId,row.performanceRank]));
}
function orientPair(pair,rankByClub,legs) {
  const rank=id=>rankByClub.get(id)??Number.MAX_SAFE_INTEGER;
  return legs===1
    ? [...pair].sort((a,b)=>rank(a)-rank(b))
    : [...pair].sort((a,b)=>rank(b)-rank(a));
}
function drawLibertadoresRoundOf16(groups,seed) {
  const leaders=rankConmebolGroupPlacements({groups,position:1,seed,rankOffset:0});
  const runners=rankConmebolGroupPlacements({groups,position:2,seed,rankOffset:8});
  const orderedRunners=[...runners].sort((a,b)=>stableHash(seed+a.clubId)-stableHash(seed+b.clubId));
  const orderedLeaders=[...leaders].sort((a,b)=>stableHash(seed+"-leader-"+a.clubId)-stableHash(seed+"-leader-"+b.clubId));
  const pairs=[];
  const search=(index,remaining)=>{
    if(index===orderedRunners.length)return true;
    const runner=orderedRunners[index];
    const candidates=remaining.filter(leader=>leader.groupId!==runner.groupId)
      .sort((a,b)=>stableHash(seed+runner.clubId+a.clubId)-stableHash(seed+runner.clubId+b.clubId));
    for(const leader of candidates){
      pairs[index]=[runner.clubId,leader.clubId];
      if(search(index+1,remaining.filter(item=>item.clubId!==leader.clubId)))return true;
    }
    return false;
  };
  if(!search(0,orderedLeaders))throw new Error("Não foi possível sortear as oitavas da Libertadores sem repetir grupos.");
  return {pairs,rankByClub:performanceMap(leaders,runners)};
}
function drawSudamericanaRoundOf16(groups,playoffWinners,rankByClub,seed) {
  const leaders=rankConmebolGroupPlacements({groups,position:1,seed,rankOffset:0});
  const orderedWinners=[...playoffWinners].sort((a,b)=>
    stableHash(seed+"-playoff-"+a.winner)-stableHash(seed+"-playoff-"+b.winner));
  const orderedLeaders=[...leaders].sort((a,b)=>
    stableHash(seed+"-leader-"+a.clubId)-stableHash(seed+"-leader-"+b.clubId));
  const pairs=orderedWinners.map((item,index)=>[item.winner,orderedLeaders[index].clubId]);
  return {pairs,rankByClub:new Map([...rankByClub,...leaders.map(row=>[row.clubId,row.performanceRank])])};
}
function bracketQuarterfinals(winners,rankByClub) {
  return [[winners[0],winners[7]],[winners[1],winners[6]],[winners[2],winners[5]],[winners[3],winners[4]]]
    .map(pair=>orientPair(pair,rankByClub,2));
}
function bracketSemifinals(winners,rankByClub) {
  return [[winners[0],winners[3]],[winners[1],winners[2]]]
    .map(pair=>orientPair(pair,rankByClub,2));
}
function makeKnockoutRound({competitionId,phase,qualifiers,dates,names,year,round,legs,rankByClub}) {
  const fixtures=[];
  qualifiers.forEach((pair,index)=>{
    const ordered=orientPair(pair,rankByClub,legs);
    const id=`${competitionId}-${year}-${phase}-${index+1}`;
    if(legs===1) fixtures.push(match(id,phase,ordered[0],ordered[1],shiftYear(dates[0],year),names,{
      competitionId,round,allowPenalties:true,allowExtraTime:true,neutralVenue:true
    }));
    else fixtures.push(...makeTwoLegTie(id,competitionId,phase,ordered[0],ordered[1],dates,names,year,{round}));
  });
  return fixtures;
}

export function createConmebolSeasonEngine({competitionId,seasonYear=2027,teams=[],savedResults=[],participants={}}={}) {
  if(![LIB,SUD].includes(competitionId)) throw new RangeError("Competição CONMEBOL inválida.");
  if(seasonYear!==2027) throw new RangeError("O motor CONMEBOL desta etapa cobre a edição 2027.");
  participants ??= {};
  const isLib=competitionId===LIB, type=isLib?"libertadores":"sudamericana";
  const data=isLib?LIBERTADORES_2027:SULAMERICANA_2027;
  const names=new Map(teams.map(team=>[team.id,team.name]));
  const requiredIds=isLib
    ? [...data.groupDirect,...data.phase1ClubIds,...data.phase2FixedClubIds]
    : [...data.directGroups,...data.preliminary];
  if(unique(requiredIds).length!==requiredIds.length || requiredIds.some(id=>!names.has(id)))
    throw new TypeError("O cadastro de participantes CONMEBOL contém clubes ausentes ou duplicados.");
  const matchEngine=createMatchEngine(savedResults);
  const getResults=()=>matchEngine.getResults();
  const getResultsMap=()=>resultMap(matchEngine);
  const generated=new Map();
  const phaseMeta=[];
  const initial=[];
  if(isLib) {
    for(const tie of data.phase1) initial.push(...makeTwoLegTie(`${LIB}-2027-${tie.id}`,LIB,"fase-1",tie.home,tie.away,[tie.leg1,tie.leg2],names,2027,{round:1,dateSource:"conmebol-official-preliminary-draw"}));
  } else {
    for(const tie of data.preliminaryTies) initial.push(...makeTwoLegTie(`${SUD}-2027-${tie.id}`,SUD,"primeira-fase",tie.home,tie.away,[tie.leg1,tie.leg2],names,2027,{round:1,dateSource:"conmebol-official-first-phase-draw"}));
  }
  generated.set(isLib?"fase-1":"primeira-fase",initial);

  function build() {
    const results=getResultsMap();
    const phases=[];
    const addPhase=(id,name,fixtures,complete,note="")=>{
      phases.push({id,name,state:phaseState(fixtures,results,complete),matches:fixtures.map(item=>({...item,...(results.has(item.id)?{...results.get(item.id),status:"played"}:{})})),note});
    };
    let champion=null,runnerUp=null,libThirds=[],libPhase3Losers=[];
    let groups=null,groupFixtures=[],groupTables=null,performanceRankByClub=new Map();
    const first=generated.get(isLib?"fase-1":"primeira-fase")??[];
    const firstWinners=resolveTies(first,results);
    const firstComplete=firstWinners.length>0&&firstWinners.every(Boolean);
    addPhase(isLib?"fase-1":"primeira-fase",isLib?"Fase 1":"Primeira fase nacional",first,firstComplete,
      isLib?"Três confrontos preliminares em ida e volta; os vencedores avançam à Fase 2.":"16 confrontos entre clubes da mesma associação, em ida e volta.");
    if(!firstComplete) return finish();
    let qualifiers=firstWinners.map(item=>item.winner);

    if(isLib) {
      const phase2= data.phase2.map(tie=>{
        const resolve=id=>id==="E1"?qualifiers[0]:id==="E2"?qualifiers[1]:id==="E3"?qualifiers[2]:id;
        return {...tie,home:resolve(tie.home),away:resolve(tie.away)};
      });
      const fixtures2=phase2.flatMap(tie=>makeTwoLegTie(`${LIB}-2027-${tie.id}`,LIB,"fase-2",tie.home,tie.away,[tie.leg1,tie.leg2],names,2027,{round:2,dateSource:"conmebol-official-preliminary-calendar"}));
      generated.set("fase-2",fixtures2);
      const winners2=resolveTies(fixtures2,results);
      const complete2=winners2.length===8&&winners2.every(Boolean);
      addPhase("fase-2","Fase 2",fixtures2,complete2,"Oito confrontos em ida e volta; os vencedores avançam à Fase 3.");
      if(!complete2) return finish();
      // A ordem C1 a C8 segue a ordem dos oito cruzamentos da Fase 2.
      // A Fase 3 cruza C1-C8, C2-C7, C3-C6 e C4-C5, como no Manual 2027.
      const phase2Winners=winners2.map(item=>item.winner);
      const bracketPairs=[
        [phase2Winners[0],phase2Winners[7]],
        [phase2Winners[1],phase2Winners[6]],
        [phase2Winners[2],phase2Winners[5]],
        [phase2Winners[3],phase2Winners[4]]
      ].map(([a,b]) =>
        (CONMEBOL_RANKING_2027_COMPLETE[a] ?? Number.MAX_SAFE_INTEGER) >
        (CONMEBOL_RANKING_2027_COMPLETE[b] ?? Number.MAX_SAFE_INTEGER) ? [a,b] : [b,a]
      );
      const fixtures3=bracketPairs.flatMap((pair,index)=>makeTwoLegTie(`${LIB}-2027-F3-${index+1}`,LIB,"fase-3",pair[0],pair[1],["2027-03-09","2027-03-16"],names,2027,{round:3,dateSource:"conmebol-official-calendar-window"}));
      generated.set("fase-3",fixtures3);
      const winners3=resolveTies(fixtures3,results);
      const complete3=winners3.length===4&&winners3.every(Boolean);
      addPhase("fase-3","Fase 3",fixtures3,complete3,"Quatro confrontos em ida e volta; vencedores entram nos grupos e perdedores transferem-se à Sul-Americana.");
      if(!complete3) return finish();
      libPhase3Losers=winners3.map(item=>item.loser);
      const pots=buildLibertadoresGroupPots({
        directTeams:data.groupDirect,phase3Winners:winners3.map(item=>item.winner),
        libertadoresChampion:participants.libertadoresChampion??"palmeiras",
        sudamericanaChampion:participants.sudamericanaChampion??"boca-juniors"
      });
      groups=drawConmebolGroups({pots,teamsById:Object.fromEntries(teams.map(team=>[team.id,team])),seed:LIB+"-"+yearSafe(seasonYear),allowSameCountryWithPhase3:true,
        fixedGroupA:participants.libertadoresChampion??"palmeiras"});
    } else {
      const winners=firstWinners.map(item=>item.winner);
      const libLosers=unique(participants.libertadoresPhase3Losers??[]);
      if(libLosers.length!==4) return finish("Aguardando os quatro perdedores da Fase 3 da Libertadores para completar os grupos.");
      const pots=buildSudamericanaGroupPots({directAndPreliminaryWinners:[...data.directGroups,...winners],libertadoresPhase3Losers:libLosers});
      groups=drawConmebolGroups({pots,teamsById:Object.fromEntries(teams.map(team=>[team.id,team])),seed:SUD+"-"+yearSafe(seasonYear)});
      libThirds=unique(participants.libertadoresThirds??[]);
    }
    const dates=GROUP_DATES.map(date=>shiftYear(date,seasonYear));
    groupFixtures=generateConmebolGroupFixtures({competitionId,groups,dates});
    generated.set("grupos",groupFixtures);
    groupTables=standingsFor(groups,groupFixtures,results);
    const groupComplete=groupFixtures.every(item=>hasScore(results.get(item.id)));
    addPhase("grupos","Fase de grupos",groupFixtures,groupComplete,"Oito grupos de quatro clubes; turno e returno, seis rodadas.");
    if(!groupComplete) return finish();

    if(isLib) {
      const leaders=rankConmebolGroupPlacements({groups:groupTables,position:1,seed:LIB+"-2027",rankOffset:0});
      const runners=rankConmebolGroupPlacements({groups:groupTables,position:2,seed:SUD+"-2027",rankOffset:8});
      const thirds=rankConmebolGroupPlacements({groups:groupTables,position:3,seed:LIB+"-2027",rankOffset:16});
      libThirds=thirds.map(item=>item.clubId);
      const draw=drawLibertadoresRoundOf16(groupTables,LIB+"-2027");
      performanceRankByClub=draw.rankByClub;
      let next=draw.pairs, roundIndex=0;
      for(const config of KNOCKOUT.libertadores) {
        const fixtures=makeKnockoutRound({
          competitionId,phase:config.id,qualifiers:next,dates:config.dates,names,
          year:seasonYear,round:roundIndex+4,legs:config.legs,rankByClub:performanceRankByClub
        });
        generated.set(config.id,fixtures);
        const winners=resolveTies(fixtures,results);
        const complete=winners.length===config.count&&winners.every(Boolean);
        addPhase(config.id,config.name,fixtures,complete,
          config.legs===2?"Ida e volta; mando definido pelo desempenho da fase de grupos; pênaltis se necessário.":
          "Final em campo neutro; prorrogação e pênaltis se necessário.");
        if(!complete) return finish();
        if(config.id==="final") {champion=winners[0].winner;runnerUp=winners[0].loser;break;}
        const advancing=winners.map(item=>item.winner);
        if(config.id==="oitavas") next=bracketQuarterfinals(advancing,performanceRankByClub);
        else if(config.id==="quartas") next=bracketSemifinals(advancing,performanceRankByClub);
        else next=[advancing];
        roundIndex++;
      }
    } else {
      const seconds=rankConmebolGroupPlacements({groups:groupTables,position:2,rankOffset:8});
      const thirds=unique(participants.libertadoresThirds??[]);
      if(thirds.length!==8) return finish("Aguardando os oito terceiros colocados da Libertadores para o playoff.");
      libThirds=thirds;
      performanceRankByClub=new Map([
        ...seconds.map((row)=>[row.clubId,row.performanceRank]),
        ...thirds.map((clubId,index)=>[clubId,17+index])
      ]);
      const playoff=buildSudamericanaPlayoffFixtures({
        sudamericanaRunnerUps:seconds.map(row=>row.clubId),libertadoresThirds:thirds,
        firstLegDate:"2027-07-13",secondLegDate:"2027-07-20"
      }).flatMap(item=>[
        {...item.firstLeg,homeName:clubName(names,item.firstLeg.home),awayName:clubName(names,item.firstLeg.away),seasonYear,status:"scheduled",leg:1,allowPenalties:false},
        {...item.secondLeg,homeName:clubName(names,item.secondLeg.home),awayName:clubName(names,item.secondLeg.away),seasonYear,status:"scheduled",leg:2,allowPenalties:true}
      ]);
      playoff.forEach((item,index)=>{item.tieId=playoff[Math.floor(index/2)*2].id.replace(/-1$/,"");});
      generated.set("playoff",playoff);
      const winners=resolveTies(playoff,results);
      const complete=winners.length===8&&winners.every(Boolean);
      addPhase("playoff","Playoff de acesso às oitavas",playoff,complete,
        "Classificados 9º a 16º da Sul-Americana contra 24º a 17º da Libertadores; terceiros da Libertadores mandam a ida.");
      if(!complete) return finish();
      const draw=drawSudamericanaRoundOf16(groupTables,winners,performanceRankByClub,SUD+"-2027");
      performanceRankByClub=draw.rankByClub;
      let next=draw.pairs, roundIndex=0;
      for(const config of KNOCKOUT.sudamericana) {
        const fixtures=makeKnockoutRound({
          competitionId,phase:config.id,qualifiers:next,dates:config.dates,names,
          year:seasonYear,round:roundIndex+5,legs:config.legs,rankByClub:performanceRankByClub
        });
        generated.set(config.id,fixtures);
        const roundWinners=resolveTies(fixtures,results);
        const completeRound=roundWinners.length===config.count&&roundWinners.every(Boolean);
        addPhase(config.id,config.name,fixtures,completeRound,
          config.legs===2?"Ida e volta; mando definido pelo desempenho da fase de grupos; pênaltis se necessário.":
          "Final em campo neutro; prorrogação e pênaltis se necessário.");
        if(!completeRound) return finish();
        if(config.id==="final"){champion=roundWinners[0].winner;runnerUp=roundWinners[0].loser;break;}
        const advancing=roundWinners.map(item=>item.winner);
        if(config.id==="oitavas") next=bracketQuarterfinals(advancing,performanceRankByClub);
        else if(config.id==="quartas") next=bracketSemifinals(advancing,performanceRankByClub);
        else next=[advancing];
        roundIndex++;
      }
    }
    return finish();

    function finish(note=null) {
      const allFixtures=[...generated.values()].flat();
      const played=allFixtures.filter(item=>hasScore(results.get(item.id))).length;
      return {
        competitionId,seasonYear,phases,note,groups:groupTables??groups??null,
        champion,runnerUp,competitionComplete:Boolean(champion),
        finalRanking:champion?[champion,runnerUp]:null,
        matchesPlayed:played,matchesTotal:isLib?155:173,
        libertadoresThirds:libThirds,libertadoresPhase3Losers:libPhase3Losers,
        performanceRanking:[...performanceRankByClub.entries()].map(([clubId,performanceRank])=>({clubId,performanceRank})).sort((a,b)=>a.performanceRank-b.performanceRank),
        generatedFixtures:allFixtures
      };
    }
  }
  function yearSafe(value){return String(value);}
  function getAvailableMatches() {
    build();
    const results=getResultsMap();
    return [...generated.values()].flat().map(item=>({...item,...(results.has(item.id)?{...results.get(item.id),status:"played"}:{})}));
  }
  function getProgress(){return build();}
  function recordMatchResult(matchId,input) {
    const available=getAvailableMatches();
    const fixture=available.find(item=>item.id===matchId);
    if(!fixture)return {ok:false,reason:"match-not-available"};
    if(!hasScore(input))return {ok:false,reason:"invalid-score"};
    const hasPens=input.homePenalties!==undefined||input.awayPenalties!==undefined;
    if(fixture.leg===1&&hasPens)return {ok:false,reason:"penalties-not-allowed"};
    if(fixture.leg===2) {
      const results=getResultsMap();
      const first=available.find(item=>item.tieId===fixture.tieId&&item.leg===1);
      const firstResult=first?results.get(first.id):null;
      if(!firstResult)return {ok:false,reason:"first-leg-required"};
      const aggregateHome=firstResult.homeGoals+input.awayGoals;
      const aggregateAway=firstResult.awayGoals+input.homeGoals;
      if(aggregateHome===aggregateAway&&!hasPens)return {ok:false,reason:"aggregate-tie-requires-penalties"};
      if(aggregateHome!==aggregateAway&&hasPens)return {ok:false,reason:"penalties-require-aggregate-tie"};
    } else if(fixture.allowExtraTime) {
      const hasExtraHome=input.extraTimeHomeGoals!==undefined, hasExtraAway=input.extraTimeAwayGoals!==undefined;
      const hasExtra=hasExtraHome&&hasExtraAway;
      const hasAnyExtra=hasExtraHome||hasExtraAway;
      if(hasExtraHome!==hasExtraAway)return {ok:false,reason:"incomplete-extra-time"};
      if(input.homeGoals!==input.awayGoals&&hasAnyExtra)return {ok:false,reason:"extra-time-not-required"};
      if(input.homeGoals===input.awayGoals&&!hasExtra)return {ok:false,reason:"extra-time-required"};
      if(hasExtra&&!hasPens&&input.extraTimeHomeGoals===input.extraTimeAwayGoals)return {ok:false,reason:"extra-time-tie-requires-penalties"};
      if(hasExtra&&input.extraTimeHomeGoals!==input.extraTimeAwayGoals&&hasPens)return {ok:false,reason:"penalties-not-required"};
      if(hasExtra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&hasPens&&input.homePenalties===input.awayPenalties)return {ok:false,reason:"invalid-penalties"};
    } else if(fixture.allowPenalties) {
      if(input.homeGoals===input.awayGoals&&!hasPens)return {ok:false,reason:"draw-requires-penalties"};
      if(input.homeGoals!==input.awayGoals&&hasPens)return {ok:false,reason:"penalties-require-draw"};
    } else if(hasPens)return {ok:false,reason:"penalties-not-allowed"};
    return matchEngine.record(fixture,input);
  }
  const firstPhaseFixtures=()=>[...initial];
  const progress=()=>build();
  return Object.freeze({
    getFixtures:firstPhaseFixtures,getAvailableMatches,recordMatchResult,getResults,getProgress:progress,
    getGroups:()=>{const state=build();return state.groups?Object.values(state.groups).map(group=>({id:group.id,name:"Grupo "+group.id,clubIds:group.teams.map(item=>item.clubId)})):[];},
    getStandings:(groupId=null)=>{const state=build();const group=groupId?state.groups?.[groupId]:null;return group?(group.standings??[]):Object.values(state.groups??{}).flatMap(item=>item.standings??[]);},
    getTopScorers:()=>[],getStatistics:()=>{const state=build();return {matchesPlayed:state.matchesPlayed,matchesTotal:state.matchesTotal,competitionComplete:state.competitionComplete};},
    getRules:()=>({format:isLib?"Fases preliminares, oito grupos de quatro, oitavas, quartas, semifinais e final.":"Primeira fase nacional, oito grupos de quatro, playoff, oitavas, quartas, semifinais e final.",tiebreakers:"Fases em ida e volta: saldo agregado, sem gol qualificado, e pênaltis em caso de empate. Final: prorrogação de 30 minutos e pênaltis se persistir o empate.",participants:isLib?47:56}),
    getNationalPlaces:()=>{const state=build();return state.competitionComplete?{status:"completed",places:{copaLibertadores2028:{clubs:[state.champion],required:1,status:"qualified",source:"Campeão continental 2027."}}}:{status:"awaiting-completion",places:{}};},
    getCoverage:()=>isLib?"Libertadores 2027: fases preliminares, grupos e mata-mata até a final; quatro perdedores da Fase 3 repassados à Sul-Americana. Datas de mata-mata seguem janelas oficiais e aguardam confirmação dos dias individuais.":"Sul-Americana 2027: 44 classificados nacionais, quatro transferidos da Fase 3 e oito terceiros da Libertadores, totalizando 56 clubes e mata-mata até a final. A integração depende da classificação da Libertadores."
  });
}
