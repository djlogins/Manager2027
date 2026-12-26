import { paraibano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "paraibano-2027";
const CLUBS = new Map(paraibano2027Clubs.map(club => [club.id, club]));
const ROUNDS = [
  [["botafogo-pb","nacional-de-patos"],["campinense","esporte-de-patos"],["cruzeiro-pb","treze"],["sousa","serra-branca"],["atletico-santa-rita","atletico-pb"]],
  [["serra-branca","botafogo-pb"],["nacional-de-patos","campinense"],["treze","sousa"],["atletico-pb","cruzeiro-pb"],["esporte-de-patos","atletico-santa-rita"]],
  [["treze","botafogo-pb"],["campinense","atletico-pb"],["sousa","atletico-santa-rita"],["nacional-de-patos","esporte-de-patos"],["cruzeiro-pb","serra-branca"]],
  [["botafogo-pb","cruzeiro-pb"],["serra-branca","campinense"],["atletico-pb","treze"],["atletico-santa-rita","nacional-de-patos"],["esporte-de-patos","sousa"]],
  [["campinense","cruzeiro-pb"],["nacional-de-patos","atletico-pb"],["treze","esporte-de-patos"],["sousa","botafogo-pb"],["serra-branca","atletico-santa-rita"]],
  [["campinense","treze"],["botafogo-pb","atletico-santa-rita"],["nacional-de-patos","serra-branca"],["atletico-pb","esporte-de-patos"],["cruzeiro-pb","sousa"]],
  [["esporte-de-patos","cruzeiro-pb"],["serra-branca","atletico-pb"],["botafogo-pb","campinense"],["sousa","nacional-de-patos"],["atletico-santa-rita","treze"]],
  [["treze","serra-branca"],["esporte-de-patos","botafogo-pb"],["cruzeiro-pb","nacional-de-patos"],["atletico-pb","sousa"],["campinense","atletico-santa-rita"]],
  [["botafogo-pb","atletico-pb"],["nacional-de-patos","treze"],["sousa","campinense"],["atletico-santa-rita","cruzeiro-pb"],["serra-branca","esporte-de-patos"]]
];
const ROUND_WINDOWS = [
  ["2027-01-16","2027-01-17"],["2027-01-23","2027-01-24"],["2027-01-30","2027-01-31"],
  ["2027-02-06","2027-02-07"],["2027-02-13","2027-02-14"],["2027-02-20","2027-02-21"],
  ["2027-02-27","2027-02-28"],["2027-03-06","2027-03-07"],["2027-03-13","2027-03-14"]
];
const empty = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const hasScore = (map,match) => { const result=map.get(match.id); return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)); };
const shiftYear = (date,year) => String(year)+date.slice(4);
function fixture(id,phase,round,home,away,date,year,extra={}) {
  return {
    id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,
    homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,
    date:shiftYear(date,year),status:"scheduled",homeGoals:null,awayGoals:null,
    dateSource:extra.dateSource??"generated-window",
    ...(extra.dateWindow?{dateWindow:extra.dateWindow.map(day=>shiftYear(day,year))}:{}),
    ...(extra.allowPenalties?{allowPenalties:true}:{})
  };
}
function firstFixtures(year) {
  return ROUNDS.flatMap((games,roundIndex)=>games.map(([home,away],matchIndex)=>{
    const window=ROUND_WINDOWS[roundIndex];
    return fixture(`paraibano-2027-r${roundIndex+1}-${matchIndex+1}`,"first",roundIndex+1,home,away,window[0],year,{dateWindow:window});
  }));
}
function standings(matches,map) {
  const rows=new Map(paraibano2027Clubs.map(club=>[club.id,empty(club)]));
  for(const match of matches) {
    const result=map.get(match.id);
    if(!hasScore(map,match)) continue;
    const home=rows.get(match.home),away=rows.get(match.away);
    home.played++;away.played++;
    home.goalsFor+=result.homeGoals;home.goalsAgainst+=result.awayGoals;
    away.goalsFor+=result.awayGoals;away.goalsAgainst+=result.homeGoals;
    home.yellowCards+=Number(result.homeYellowCards??0);away.yellowCards+=Number(result.awayYellowCards??0);
    home.redCards+=Number(result.homeRedCards??0);away.redCards+=Number(result.awayRedCards??0);
    if(result.homeGoals>result.awayGoals){home.wins++;home.points+=3;away.losses++;}
    else if(result.homeGoals<result.awayGoals){away.wins++;away.points+=3;home.losses++;}
    else{home.draws++;away.draws++;home.points++;away.points++;}
  }
  const ranked=[...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst}));
  return ranked.sort((a,b)=>{
    const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;
    if(basic)return basic;
    const tied=ranked.filter(row=>row.points===a.points&&row.wins===a.wins&&row.goalDifference===a.goalDifference&&row.goalsFor===a.goalsFor);
    if(tied.length===2&&tied.includes(b)) {
      let aPoints=0,bPoints=0;
      for(const match of matches) {
        if(!((match.home===a.clubId&&match.away===b.clubId)||(match.home===b.clubId&&match.away===a.clubId)))continue;
        const result=map.get(match.id);if(!hasScore(map,match))continue;
        const ag=match.home===a.clubId?result.homeGoals:result.awayGoals;
        const bg=match.home===b.clubId?result.homeGoals:result.awayGoals;
        if(ag>bg)aPoints+=3;else if(ag<bg)bPoints+=3;else{aPoints++;bPoints++;}
      }
      if(aPoints!==bPoints)return bPoints-aPoints;
    }
    return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");
  });
}
const phaseState=(matches,map,decided)=>!matches.length?"pending":decided? "completed":matches.some(match=>hasScore(map,match))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(match=>({...match,...(map.has(match.id)?{...map.get(match.id),status:"played"}:{})}));
function twoLegWinner(first,second,map) {
  const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;
  const home=a.homeGoals+b.awayGoals,away=a.awayGoals+b.homeGoals;
  if(home>away)return {winner:first.home,loser:first.away};
  if(away>home)return {winner:first.away,loser:first.home};
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)
    return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away}:{winner:second.away,loser:second.home};
  return null;
}
function singleWinner(match,map) {
  const result=map.get(match.id);if(!result)return null;
  if(result.homeGoals>result.awayGoals)return {winner:match.home,loser:match.away};
  if(result.awayGoals>result.homeGoals)return {winner:match.away,loser:match.home};
  if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)
    return result.homePenalties>result.awayPenalties?{winner:match.home,loser:match.away}:{winner:match.away,loser:match.home};
  return null;
}
export function createParaibanoSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),matchEngine=createMatchEngine(savedResults),getResults=()=>matchEngine.getResults();
  function getProgress() {
    const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(match=>hasScore(map,match));
    const rank=new Map(table.map((row,index)=>[row.clubId,index+1]));
    const qualified=firstDone?table.slice(0,4).map(row=>row.clubId):[];
    const relegated=firstDone?table.slice(-2).map(row=>row.clubId):null;
    let semis=[],semiResults=[],final=[],finalResult=null;
    if(firstDone) {
      const pairs=[[qualified[3],qualified[0]],[qualified[2],qualified[1]]];
      pairs.forEach(([lower,higher],index)=>{
        semis.push(
          fixture(`paraibano-2027-semi-${index+1}-leg-1`,"semifinal",10,lower,higher,"2027-03-17",seasonYear,{dateWindow:["2027-03-17","2027-03-18"]}),
          fixture(`paraibano-2027-semi-${index+1}-leg-2`,"semifinal",11,higher,lower,"2027-03-21",seasonYear,{dateWindow:["2027-03-21","2027-03-22"],allowPenalties:true})
        );
      });
      semiResults=[twoLegWinner(semis[0],semis[1],map),twoLegWinner(semis[2],semis[3],map)];
    }
    const semisDone=semiResults.length===2&&semiResults.every(Boolean);
    if(semisDone) {
      const finalists=semiResults.map(result=>result.winner);
      const home=rank.get(finalists[0])<rank.get(finalists[1])?finalists[0]:finalists[1];
      const away=home===finalists[0]?finalists[1]:finalists[0];
      final=[fixture("paraibano-2027-final","final",12,home,away,"2027-03-28",seasonYear,{dateWindow:["2027-03-27","2027-03-28"],allowPenalties:true})];
      finalResult=singleWinner(final[0],map);
    }
    const semifinalLosers=semiResults.filter(Boolean).map(result=>result.loser).sort((a,b)=>(rank.get(a)??99)-(rank.get(b)??99));
    const topFour=new Set(qualified);
    const remaining=table.filter(row=>!topFour.has(row.clubId)).map(row=>row.clubId);
    const finalRanking=finalResult?[finalResult.winner,finalResult.loser,...semifinalLosers,...remaining]:null;
    const phases=[
      {id:"first",name:"1ª fase — turno único",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"Dez clubes se enfrentam em nove rodadas e 45 partidas. Os quatro primeiros avançam às semifinais; os dois últimos são rebaixados."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map,semisDone),matches:withResults(semis,map),note:firstDone?"1º x 4º e 2º x 3º, com o clube de melhor campanha decidindo em casa. Empate no agregado vai aos pênaltis.":"Aguardando o encerramento da primeira fase."},
      {id:"final",name:"Final — jogo único",state:phaseState(final,map,Boolean(finalResult)),matches:withResults(final,map),note:semisDone?"Partida única na casa do finalista de melhor campanha; empate decidido nos pênaltis.":"Aguardando a definição dos finalistas."}
    ];
    return {phases,firstPhaseComplete:firstDone,qualified,relegated,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,finalRanking,competitionComplete:Boolean(finalResult),firstPhaseStandings:table,semifinalWinners:semiResults.filter(Boolean).map(result=>result.winner)};
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input) {
    const available=getAvailableMatches(),match=available.find(item=>item.id===matchId);
    if(!match)return {ok:false,reason:"match-not-available"};
    const map=resultMap(getResults());
    if(map.has(matchId)) {
      const later=match.phase==="first"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
      if(getAvailableMatches().some(item=>later.includes(item.phase)&&map.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return matchEngine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:paraibano2027Clubs.map(club=>club.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:50,firstPhaseMatches:45,semiFinalMatches:4,finalMatches:1,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,50-getResults().length),clubs:10}),
    getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:4,relegated:2},semiFinal:{type:"two-legs",pairings:"1º x 4º; 2º x 3º",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},final:{type:"single",higherCampaignHome:true,draw:"penalties"},relegation:{places:2,destination:"paraibano-serie-b-2028"}}),
    getNationalPlaces:()=>{const p=getProgress();return p.competitionComplete?{status:"finalists-guaranteed",places:{copaDoBrasil2028:{clubs:[p.champion,p.runnerUp]},copaDoNordeste2028:{clubs:[p.champion,p.runnerUp]}}}:{status:"awaiting-final-ranking",places:{}};},
    getCoverage:()=>"FPF-PB — tabela básica divulgada em 23/11/2026. Confrontos e mandos da primeira fase são oficiais; início previsto em 16/01/2027. Datas individuais da fase classificatória e das semifinais são janelas geradas pelo Manager2027, pois a tabela básica consultada não publicou dias e horários de cada jogo. Final em partida única, na casa do finalista de melhor campanha."
  });
}
