import { createMatchEngine } from "./match-engine.js";
import { portugalPrimeiraLigaClubs2026_27, portugalCupEligibleClubs2026_27, portugalSegundaLigaClubs2026_27 } from "../data/portugal-leagues-2026-27.js";
const ID="portugal-taca-de-portugal-2026-27";
const shuffle=(values,seed)=>{const out=[...values];let state=2166136261;for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;for(let i=out.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;};
const singleWinner=(match,result)=>{if(!result)return null;const home=result.homeGoals+(result.extraTimeHomeGoals??0),away=result.awayGoals+(result.extraTimeAwayGoals??0);if(home!==away)return home>away?match.home:match.away;if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?match.home:match.away;return null;};
const aggregateWinner=(first,second,firstFixture,secondFixture)=>{if(!first||!second)return null;const home=first.homeGoals+second.awayGoals+(second.extraTimeAwayGoals??0),away=first.awayGoals+second.homeGoals+(second.extraTimeHomeGoals??0);if(home!==away)return home>away?firstFixture.home:firstFixture.away;if(Number.isInteger(second.homePenalties)&&Number.isInteger(second.awayPenalties)&&second.homePenalties!==second.awayPenalties)return second.homePenalties>second.awayPenalties?secondFixture.home:secondFixture.away;return null;};
const dates={"first-round":["2026-09-19","2026-09-20","2026-09-20","2026-09-20","2026-09-20","2026-09-20","2026-09-20"],"second-round":["2026-10-17","2026-10-17","2026-10-17","2026-10-18","2026-10-18","2026-10-18","2026-10-18","2026-10-18","2026-10-18","2026-10-18"],"round-of-16":["2026-12-15","2026-12-15","2026-12-16","2026-12-16","2026-12-16","2026-12-17","2026-12-17","2026-12-17"],"quarter-final":["2027-01-20","2027-01-20","2027-01-21","2027-01-21"],"semi-final-first":["2027-02-10","2027-02-11"],"semi-final-second":["2027-04-21","2027-04-22"],final:["2027-05-23"]};
const names={"first-round":"1ª eliminatória","second-round":"2ª eliminatória","round-of-16":"Oitavas de final","quarter-final":"Quartas de final","semi-final":"Semifinais",final:"Final"};
export function createPortugalTacaDePortugalSeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 const teams=participants??(seasonYear===2027?portugalCupEligibleClubs2026_27:null);
 const shiftDate=value=>String(Number(value.slice(0,4))+(seasonYear-2027))+value.slice(4);
 if(!Array.isArray(teams)||teams.length!==33||new Set(teams.map(t=>t.id)).size!==33||teams.some(t=>t.reserveTeam||t.cupEligible===false))throw new TypeError("A Taça de Portugal adaptada exige 33 clubes elegíveis e sem equipes B.");
 const byId=new Map(teams.map(t=>[t.id,t])),first=teams.filter(t=>t.competitionIds.includes("portugal-liga-1-2026-27")).map(t=>t.id),second=teams.filter(t=>t.competitionIds.includes("portugal-liga-2-2026-27")).map(t=>t.id);
 if(first.length!==18||second.length!==15)throw new Error("A Taça exige 18 clubes da Primeira Liga e 15 elegíveis da Segunda Liga.");
 const engine=createMatchEngine(savedResults.filter(r=>String(r.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const results=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const make=(phase,index,home,away,date,extra={})=>({id:ID+"-"+seasonYear+"-"+phase+"-"+String(index+1).padStart(2,"0"),competitionId:ID,seasonYear,phase,round:({ "first-round":1,"second-round":2,"round-of-16":3,"quarter-final":4,"semi-final-first":5,"semi-final-second":6,final:7})[phase],home,away,date:shiftDate(date),status:"scheduled",allowExtraTime:!phase.startsWith("semi-final"),allowPenalties:!phase.startsWith("semi-final"),...extra});
 const resolvePhase=(fixtures,played)=>fixtures.map(match=>singleWinner(match,played.get(match.id)));
 function build(){
  const played=results(),phases=[];
  const firstDraw=shuffle(second,ID+"-"+seasonYear+"-first").slice(),bye=firstDraw.pop(),firstPairs=[];
  while(firstDraw.length)firstPairs.push([firstDraw.shift(),firstDraw.shift()]);
  let fixtures=firstPairs.map(([h,a],i)=>make("first-round",i,h,a,dates["first-round"][i]));
  let winners=resolvePhase(fixtures,played);phases.push({id:"first-round",name:names["first-round"],state:winners.every(Boolean)?"completed":fixtures.some(m=>played.has(m.id))?"in-progress":"scheduled",matches:fixtures,bye});
  if(!winners.every(Boolean))return {phases,complete:false};
  winners=[...winners,bye];
  const seeded=shuffle(first,ID+"-"+seasonYear+"-byes"),byeIds=seeded.slice(0,6),entrants=[...winners,...seeded.slice(6)];
  const draw=shuffle(entrants,ID+"-"+seasonYear+"-second"),pairs=[];while(draw.length)pairs.push([draw.shift(),draw.shift()]);
  fixtures=pairs.map(([h,a],i)=>make("second-round",i,h,a,dates["second-round"][i]));
  winners=resolvePhase(fixtures,played);phases.push({id:"second-round",name:names["second-round"],state:winners.every(Boolean)?"completed":fixtures.some(m=>played.has(m.id))?"in-progress":"scheduled",matches:fixtures,byes:byeIds});
  if(!winners.every(Boolean))return {phases,complete:false};
  winners=[...winners,...byeIds];
  const rounds=[["round-of-16",8],["quarter-final",4]];
  for(const [phase,count] of rounds){
   const drawRound=shuffle(winners,ID+"-"+seasonYear+"-"+phase),pairs=[];while(drawRound.length)pairs.push([drawRound.shift(),drawRound.shift()]);
   fixtures=pairs.map(([h,a],i)=>make(phase,i,h,a,dates[phase][i]));
   winners=resolvePhase(fixtures,played);phases.push({id:phase,name:names[phase],state:winners.every(Boolean)?"completed":fixtures.some(m=>played.has(m.id))?"in-progress":"scheduled",matches:fixtures});
   if(!winners.every(Boolean))return {phases,complete:false};
  }
  const semiDraw=shuffle(winners,ID+"-"+seasonYear+"-semi-final"),semiPairs=[];while(semiDraw.length)semiPairs.push([semiDraw.shift(),semiDraw.shift()]);
  const firstLegs=semiPairs.map(([h,a],i)=>make("semi-final-first",i,h,a,dates["semi-final-first"][i]));
  const secondLegs=semiPairs.map(([h,a],i)=>make("semi-final-second",i,a,h,dates["semi-final-second"][i],{allowExtraTime:true,allowExtraTimeOnAggregateTie:true,allowPenalties:true}));
  const semiWinners=semiPairs.map((pair,i)=>aggregateWinner(played.get(firstLegs[i].id),played.get(secondLegs[i].id),firstLegs[i],secondLegs[i]));
  phases.push({id:"semi-final",name:names["semi-final"],state:semiWinners.every(Boolean)?"completed":firstLegs.some(m=>played.has(m.id))||secondLegs.some(m=>played.has(m.id))?"in-progress":"scheduled",matches:[...firstLegs,...secondLegs]});
  if(!semiWinners.every(Boolean))return {phases,complete:false};
  fixtures=[make("final",0,semiWinners[0],semiWinners[1],dates.final[0],{neutralVenue:true,venue:"Estádio Nacional do Jamor"})];
  winners=resolvePhase(fixtures,played);phases.push({id:"final",name:names.final,state:winners.every(Boolean)?"completed":played.has(fixtures[0].id)?"in-progress":"scheduled",matches:fixtures});
  return {phases,complete:winners.every(Boolean),champion:winners[0]??null,runnerUp:winners[0]?semiWinners.find(id=>id!==winners[0]):null};
 }
 const getFixtures=()=>{const built=build(),played=results();return built.phases.flatMap(p=>p.matches).map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(played.has(m.id)?{...played.get(m.id),status:"played"}:{})}));};
 const getProgress=()=>{const built=build(),fixtures=getFixtures(),matchesPlayed=fixtures.filter(m=>m.status==="played").length;return {competitionId:ID,seasonYear,totalMatches:34,matchesPlayed,competitionComplete:built.complete,champion:built.champion??null,runnerUp:built.runnerUp??null,participants:teams.map(t=>t.id),phases:built.phases.map(p=>({id:p.id,name:p.name,state:p.state,totalMatches:p.matches.length,completedMatches:p.matches.filter(m=>results().has(m.id)).length,byes:p.byes??(p.bye?[p.bye]:[])})),format:"33 clubes elegíveis; 7 jogos na 1ª eliminatória, 10 jogos e seis folgas na 2ª, oitavas, quartas, semifinais em ida e volta e final única."};};
 return Object.freeze({
  getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,
  recordMatchResult:(id,input)=>{
   const match=getFixtures().find(m=>m.id===id);if(!match)return {ok:false,reason:"match-not-available"};
   if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};
   if(match.phase==="semi-final-first"&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-not-allowed"};
   if(match.phase==="semi-final-second"){
    const firstId=match.id.replace("semi-final-second","semi-final-first"),first=results().get(firstId);if(!first)return {ok:false,reason:"first-leg-required"};
    const tied=first.homeGoals+input.awayGoals===first.awayGoals+input.homeGoals,hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
    if(tied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
    const aggHome=first.homeGoals+input.awayGoals+(input.extraTimeAwayGoals??0),aggAway=first.awayGoals+input.homeGoals+(input.extraTimeHomeGoals??0);
    if(hasExtra&&aggHome===aggAway&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
    if(hasExtra&&aggHome!==aggAway&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
   }else{
    const tied=input.homeGoals===input.awayGoals,hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
    if(tied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
    if(!tied&&hasExtra)return {ok:false,reason:"extra-time-not-required"};
    if(hasExtra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
   }
   return engine.record(match,input);
  },
  getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:34,matchesPlayed:getProgress().matchesPlayed}),getNationalPlaces:()=>({status:"not-applicable",places:{}}),
  getRules:()=>({participants:33,firstRound:"15 clubes da Liga 2: sete jogos e uma folga.",secondRound:"Entram os 18 da Liga 1; dez jogos e seis folgas.",knockout:"Oitavas e quartas em jogo único; semifinais em ida e volta; final única. Prorrogação e pênaltis conforme regulamento."})
 });
}
