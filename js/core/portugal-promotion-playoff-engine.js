import { createMatchEngine } from "./match-engine.js";
const unique=values=>[...new Set((values??[]).filter(Boolean))];
function winner(first,second,participants){
 if(!first||!second)return null;
 const totals=new Map([[participants[0],0],[participants[1],0]]);
 for(const [result,fixture] of [[first,{home:participants[0],away:participants[1]}],[second,{home:participants[1],away:participants[0]}]]){
  totals.set(fixture.home,totals.get(fixture.home)+result.homeGoals+(result.extraTimeHomeGoals??0));
  totals.set(fixture.away,totals.get(fixture.away)+result.awayGoals+(result.extraTimeAwayGoals??0));
 }
 if(totals.get(participants[0])!==totals.get(participants[1]))return totals.get(participants[0])>totals.get(participants[1])?participants[0]:participants[1];
 if(Number.isInteger(second.homePenalties)&&Number.isInteger(second.awayPenalties)&&second.homePenalties!==second.awayPenalties)return second.homePenalties>second.awayPenalties?participants[1]:participants[0];
 return null;
}
export function createPortugalPromotionPlayoffEngine({competitionId="portugal-promotion-playoff-2026-27",seasonYear=2027,participants=[],savedResults=[]}={}){
 if(competitionId!=="portugal-promotion-playoff-2026-27"||!Array.isArray(participants)||participants.length!==2||unique(participants).length!==2)throw new TypeError("Play-off português exige dois clubes distintos.");
 const [challenger,incumbent]=participants,engine=createMatchEngine(savedResults);\n const shiftDate=value=>String(seasonYear+(Number(value.slice(0,4))-2027))+value.slice(4);
 const fixtures=[
  {id:competitionId+"-"+seasonYear+"-first-leg",competitionId,seasonYear,phase:"playoff",round:1,home:challenger,away:incumbent,date:shiftDate("2027-05-29"),status:"scheduled"},
  {id:competitionId+"-"+seasonYear+"-second-leg",competitionId,seasonYear,phase:"playoff",round:2,home:incumbent,away:challenger,date:shiftDate("2027-06-06"),status:"scheduled",allowExtraTime:true,allowExtraTimeOnAggregateTie:true,allowPenalties:true}
 ];
 const resultFor=match=>engine.getResults().find(item=>item.matchId===match.id)??null;
 const progress=()=>{
  const first=resultFor(fixtures[0]),second=resultFor(fixtures[1]),champion=winner(first,second,participants),matchesPlayed=Number(Boolean(first))+Number(Boolean(second));
  return {competitionId,seasonYear,totalMatches:2,matchesPlayed,competitionComplete:Boolean(champion),champion,runnerUp:champion?participants.find(id=>id!==champion):null,finalRanking:champion?[champion,participants.find(id=>id!==champion)]:null,promoted:champion===challenger?[challenger]:[],relegated:champion===incumbent?[challenger]:[],phases:[{id:"playoff",name:"Play-off de acesso/permanência — ida e volta",state:champion?"completed":matchesPlayed?"in-progress":"scheduled",matches:fixtures.map(match=>({...match,...(resultFor(match)?{...resultFor(match),status:"played"}:{})}))}]};
 };
 return Object.freeze({
  getFixtures:()=>fixtures.map(match=>({...match})),
  getAvailableMatches:()=>fixtures.map(match=>({...match,...(resultFor(match)?{...resultFor(match),status:"played"}:{})})),
  getResults:()=>engine.getResults(),getProgress:progress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],
  recordMatchResult:(id,input)=>{
   const match=fixtures.find(item=>item.id===id);if(!match)return {ok:false,reason:"match-not-available"};
   if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};
   if(match.round===2&&!resultFor(fixtures[0]))return {ok:false,reason:"first-leg-required"};
   if(match.round===1&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-not-allowed"};
   if(match.round===2){
    const first=resultFor(fixtures[0]);
    const totalA=first.homeGoals+input.awayGoals+(input.extraTimeAwayGoals??0);
    const totalB=first.awayGoals+input.homeGoals+(input.extraTimeHomeGoals??0);
    const tiedAfterRegulation=first.homeGoals+input.awayGoals===first.awayGoals+input.homeGoals;
    const hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
    if(tiedAfterRegulation&&!hasExtra)return {ok:false,reason:"extra-time-required"};
    if(hasExtra&&(!Number.isInteger(input.extraTimeHomeGoals)||input.extraTimeHomeGoals<0||!Number.isInteger(input.extraTimeAwayGoals)||input.extraTimeAwayGoals<0))return {ok:false,reason:"invalid-extra-time"};
    if(hasExtra&&totalA===totalB&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties<0||input.awayPenalties<0||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
    if(hasExtra&&totalA!==totalB&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
   }
   return engine.record(match,input);
  },
  getStatistics:()=>({totalMatches:2,matchesPlayed:progress().matchesPlayed}),
  getRules:()=>({format:"Ida e volta; sem gol fora; prorrogação e pênaltis se o agregado terminar empatado."}),
  getNationalPlaces:()=>({status:"not-applicable",places:{}})
 });
}
