import { createMatchEngine } from "./match-engine.js";

const unique=values=>[...new Set((values??[]).filter(Boolean))];
const date=(seasonYear,monthDay)=>String(seasonYear)+monthDay;
function scoreWinner(match,result){
 if(!result)return null;
 if(result.homeGoals!==result.awayGoals)return result.homeGoals>result.awayGoals?match.home:match.away;
 if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?match.home:match.away;
 return null;
}
function aggregateWinner(first,second,challenger,incumbent){
 if(!first||!second)return null;
 const totals=new Map([[challenger,0],[incumbent,0]]);
 for(const [fixture,result] of [[first.fixture,first.result],[second.fixture,second.result]]){
  totals.set(fixture.home,totals.get(fixture.home)+result.homeGoals+(result.extraTimeHomeGoals??0));
  totals.set(fixture.away,totals.get(fixture.away)+result.awayGoals+(result.extraTimeAwayGoals??0));
 }
 if(totals.get(challenger)!==totals.get(incumbent))return totals.get(challenger)>totals.get(incumbent)?challenger:incumbent;
 if(Number.isInteger(second.result.homePenalties)&&Number.isInteger(second.result.awayPenalties)&&second.result.homePenalties!==second.result.awayPenalties){
  return second.result.homePenalties>second.result.awayPenalties?second.fixture.home:second.fixture.away;
 }
 return null;
}

/** Playoffs franceses: semifinais/final em jogo único ou barragem interdivisional em ida e volta. */
export function createFrenchPromotionPlayoffEngine({competitionId,seasonYear=2027,kind,participants=[],savedResults=[]}={}){
 const allowed=["ligue2-internal","ligue3-internal","ligue3-ligue2-barrage","ligue2-ligue1-barrage"];
 if(!allowed.includes(kind)||!Array.isArray(participants))throw new TypeError("Configuração de playoff francês inválida.");
 const required=kind==="ligue2-internal"?3:kind==="ligue3-internal"?4:2;
 if(participants.length!==required||unique(participants).length!==required)throw new TypeError("Participantes insuficientes ou duplicados no playoff francês.");
 const matchEngine=createMatchEngine(savedResults);
 const resultFor=fixture=>matchEngine.getResults().find(result=>result.matchId===fixture.id)??null;
 const make=(phase,round,home,away,monthDay,extra={})=>({id:competitionId+"-"+seasonYear+"-"+kind+"-"+phase,competitionId,seasonYear,phase,round,home,away,date:date(seasonYear,monthDay),status:"scheduled",requiresWinner:true,...extra});
 function build(){
  if(kind==="ligue2-internal"){
   const [third,fourth,fifth]=participants;
   const first=make("promotion-playoff-1",1,fourth,fifth,"-05-25",{allowPenalties:true});
   const firstWinner=scoreWinner(first,resultFor(first));
   const second=firstWinner?make("promotion-playoff-2",2,third,firstWinner,"-05-28",{allowPenalties:true}):null;
   const fixtures=[first,...(second?[second]:[])];
   const winner=second?scoreWinner(second,resultFor(second)):null;
   return {fixtures,phases:[{id:"promotion-playoff-1",name:"Playoff de acesso — 4º x 5º",state:firstWinner?"completed":resultFor(first)?"in-progress":"scheduled",matches:[first]},{id:"promotion-playoff-2",name:"Playoff de acesso — vencedor x 3º",state:!second?"locked":winner?"completed":resultFor(second)?"in-progress":"scheduled",matches:second?[second]:[]}],complete:Boolean(winner),winner,runnerUp:winner?participants.find(id=>id!==winner):null};
  }
  if(kind==="ligue3-internal"){
   const [third,fourth,fifth,sixth]=participants;
   const semi1=make("promotion-semi-final-1",1,third,sixth,"-05-25",{allowPenalties:true});
   const semi2=make("promotion-semi-final-2",1,fourth,fifth,"-05-25",{allowPenalties:true});
   const winner1=scoreWinner(semi1,resultFor(semi1)),winner2=scoreWinner(semi2,resultFor(semi2));
   const finalists=[winner1,winner2].filter(Boolean).sort((a,b)=>participants.indexOf(a)-participants.indexOf(b));
   const final=finalists.length===2?make("promotion-final",2,finalists[0],finalists[1],"-05-28",{allowPenalties:true,neutralVenue:false}):null;
   const winner=final?scoreWinner(final,resultFor(final)):null;
   return {fixtures:[semi1,semi2,...(final?[final]:[])],phases:[
    {id:"promotion-semi-finals",name:"Playoffs de acesso — semifinais",state:winner1&&winner2?"completed":resultFor(semi1)||resultFor(semi2)?"in-progress":"scheduled",matches:[semi1,semi2]},
    {id:"promotion-final",name:"Playoffs de acesso — final",state:!final?"locked":winner?"completed":resultFor(final)?"in-progress":"scheduled",matches:final?[final]:[]}
   ],complete:Boolean(winner),winner,runnerUp:winner?finalists.find(id=>id!==winner):null};
  }
  const [challenger,incumbent]=participants;
  const isLigue3=kind==="ligue3-ligue2-barrage";
  const first=make("promotion-barrage-first-leg",1,challenger,incumbent,isLigue3?"-06-01":"-06-03",{requiresWinner:false});
  const second=make("promotion-barrage-second-leg",2,incumbent,challenger,"-06-06",{allowExtraTime:true,allowExtraTimeOnAggregateTie:true,allowPenalties:true});
  const firstResult=resultFor(first),secondResult=resultFor(second);
  const winner=aggregateWinner(firstResult?{fixture:first,result:firstResult}:null,secondResult?{fixture:second,result:secondResult}:null,challenger,incumbent);
  const matches=[first,second].map(f=>({...f,...(resultFor(f)?{...resultFor(f),status:"played"}:{})}));
  return {fixtures:[first,second],phases:[{id:"promotion-barrage",name:isLigue3?"Barragem Ligue 3 x Ligue 2 — ida e volta":"Barragem Ligue 2 x Ligue 1 — ida e volta",state:winner?"completed":firstResult||secondResult?"in-progress":"scheduled",matches}],complete:Boolean(winner),winner,runnerUp:winner?participants.find(id=>id!==winner):null};
 }
 const getBuilt=()=>build();
 function recordMatchResult(matchId,input){
  const built=getBuilt(),match=built.fixtures.find(item=>item.id===matchId);
  if(!match)return {ok:false,reason:"match-not-available"};
  if(resultFor(match))return {ok:false,reason:"result-already-recorded"};
  if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};
  if(kind==="ligue2-internal"||kind==="ligue3-internal"){
   if(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined)return {ok:false,reason:"extra-time-not-allowed"};
   if(input.homeGoals===input.awayGoals){
    if(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties<0||input.awayPenalties<0||input.homePenalties===input.awayPenalties)return {ok:false,reason:"draw-requires-penalties"};
   }else if(input.homePenalties!==undefined||input.awayPenalties!==undefined)return {ok:false,reason:"penalties-not-required"};
   return matchEngine.record(match,input);
  }
  const first=built.fixtures[0],second=built.fixtures[1];
  if(match.id===second.id&&!resultFor(first))return {ok:false,reason:"first-leg-required"};
  if(match.id===first.id&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-or-penalties-not-allowed"};
  if(match.id===second.id){
   const firstResult=resultFor(first),totals=new Map([[participants[0],0],[participants[1],0]]);
   totals.set(first.home,totals.get(first.home)+firstResult.homeGoals);totals.set(first.away,totals.get(first.away)+firstResult.awayGoals);
   const current=new Map(totals);current.set(second.home,current.get(second.home)+input.homeGoals);current.set(second.away,current.get(second.away)+input.awayGoals);
   const tied=current.get(participants[0])===current.get(participants[1]);
   const hasET=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
   if(tied&&!hasET)return {ok:false,reason:"extra-time-required"};
   if(!tied&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-not-required"};
   if(hasET){
    if(!Number.isInteger(input.extraTimeHomeGoals)||input.extraTimeHomeGoals<0||!Number.isInteger(input.extraTimeAwayGoals)||input.extraTimeAwayGoals<0)return {ok:false,reason:"invalid-extra-time"};
    const totalET=new Map(current);totalET.set(second.home,totalET.get(second.home)+input.extraTimeHomeGoals);totalET.set(second.away,totalET.get(second.away)+input.extraTimeAwayGoals);
    const tiedET=totalET.get(participants[0])===totalET.get(participants[1]);
    if(tiedET&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties<0||input.awayPenalties<0||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
    if(!tiedET&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
   }
  }
  return matchEngine.record(match,input);
 }
 const getFixtures=()=>getBuilt().fixtures.map(f=>({...f,...(resultFor(f)?{...resultFor(f),status:"played"}:{})}));
 const getProgress=()=>{
  const b=getBuilt(),played=b.fixtures.filter(f=>resultFor(f)).length;
  return {competitionId,seasonYear,totalMatches:b.fixtures.length,matchesPlayed:played,competitionComplete:b.complete,champion:b.winner,runnerUp:b.runnerUp,finalRanking:b.complete?[b.winner,b.runnerUp]:null,phases:b.phases};
 };
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,recordMatchResult,getResults:()=>matchEngine.getResults().filter(result=>getFixtures().some(fixture=>fixture.id===result.matchId)),getProgress,getGroups:()=>[{id:"playoff",name:"Playoff de acesso",clubIds:participants}],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:getBuilt().fixtures.length,matchesPlayed:getProgress().matchesPlayed}),getRules:()=>({kind,participants,format:kind.endsWith("barrage")?"Ida e volta, sem regra de gol fora; empate no agregado após 90 minutos: prorrogação e, persistindo, pênaltis.":"Jogo único; empate após 90 minutos decidido por pênaltis."}),getNationalPlaces:()=>({status:getProgress().competitionComplete?"completed":"awaiting-playoff",places:{promotionPlayoff:{clubs:getProgress().finalRanking??[],required:1,status:getProgress().competitionComplete?"decided":"pending"}}})});
}
