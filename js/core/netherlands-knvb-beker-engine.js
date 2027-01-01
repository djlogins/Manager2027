import { createMatchEngine } from "./match-engine.js";
import { netherlandsCupEligibleClubs2026_27 } from "../data/netherlands-leagues-2026-27.js";
const ID="netherlands-knvb-beker-2026-27";
const shuffle=(a,seed)=>{const x=[...a];let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;for(let i=x.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[x[i],x[j]]=[x[j],x[i]];}return x;};
const winner=(m,r)=>{if(!r)return null;const h=r.homeGoals+(r.extraTimeHomeGoals??0),a=r.awayGoals+(r.extraTimeAwayGoals??0);if(h!==a)return h>a?m.home:m.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?m.home:m.away;return null;};
export function createNetherlandsCupSeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 const teams=participants??netherlandsCupEligibleClubs2026_27;if(!Array.isArray(teams)||teams.length!==34||new Set(teams.map(t=>t.id)).size!==34||teams.some(t=>t.reserveTeam||t.cupEligible===false))throw new TypeError("KNVB Beker adaptada exige os 34 clubes elegíveis das duas divisões.");
 const byId=new Map(teams.map(t=>[t.id,t])),engine=createMatchEngine(savedResults.filter(r=>String(r.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const dates={"preliminary":["2026-10-27","2026-10-28"],"round-of-32":["2026-11-03","2026-11-04","2026-11-05"],"round-of-16":["2026-12-15","2026-12-16","2026-12-17"],"quarter-final":["2027-01-19","2027-01-20"],"semi-final":["2027-03-02","2027-03-03"],final:["2027-04-18"]};
 const phases=["preliminary","round-of-32","round-of-16","quarter-final","semi-final","final"];
 const results=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const make=(phase,i,h,a,date)=>({id:ID+"-"+seasonYear+"-"+phase+"-"+String(i+1).padStart(2,"0"),competitionId:ID,seasonYear,phase,round:phases.indexOf(phase)+1,home:h,away:a,date,status:"scheduled",allowExtraTime:true,allowPenalties:true});
 function build(){
  const played=results(),out=[],base=shuffle(teams.map(t=>t.id),ID+"-"+seasonYear);
  let fixtures=[make("preliminary",0,base[0],base[1],dates.preliminary[0]),make("preliminary",1,base[2],base[3],dates.preliminary[1])];
  let wins=fixtures.map(m=>winner(m,played.get(m.id)));out.push({id:"preliminary",name:"Fase preliminar",matches:fixtures,byes:base.slice(4),state:wins.every(Boolean)?"completed":wins.some(Boolean)?"in-progress":"scheduled"});
  if(!wins.every(Boolean))return {out,complete:false};
  let pool=[...wins,...base.slice(4)];
  for(const phase of phases.slice(1)){
   const draw=shuffle(pool,ID+"-"+seasonYear+"-"+phase),pairs=[];while(draw.length)pairs.push([draw.shift(),draw.shift()]);
   fixtures=pairs.map(([h,a],i)=>make(phase,i,h,a,dates[phase][i%dates[phase].length]));
   wins=fixtures.map(m=>winner(m,played.get(m.id)));out.push({id:phase,name:({ "round-of-32":"16 avos de final","round-of-32":"16 avos de final","round-of-16":"Oitavas de final","quarter-final":"Quartas de final","semi-final":"Semifinais",final:"Final"})[phase],matches:fixtures,state:wins.every(Boolean)?"completed":wins.some(Boolean)?"in-progress":"scheduled"});
   if(!wins.every(Boolean))return {out,complete:false};
   pool=wins;
  }
  return {out,complete:pool.length===1,champion:pool[0]??null};
 }
 const getFixtures=()=>build().out.flatMap(p=>p.matches).map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(results().has(m.id)?{...results().get(m.id),status:"played"}:{})}));
 const getProgress=()=>{const b=build(),fixtures=getFixtures();return {competitionId:ID,seasonYear,totalMatches:33,matchesPlayed:fixtures.filter(m=>m.status==="played").length,competitionComplete:b.complete,champion:b.champion??null,participants:teams.map(t=>t.id),phases:b.out.map(p=>({id:p.id,name:p.name,state:p.state,totalMatches:p.matches.length,byes:p.byes??[]})),format:"34 clubes profissionais elegíveis; dois jogos preliminares para reduzir a 32, seguidos de 16 avos, oitavas, quartas, semifinais e final em jogo único."};};
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:33,matchesPlayed:getProgress().matchesPlayed}),getRules:()=>({participants:34,format:"Eliminação direta; fase preliminar com dois jogos e 30 folgas; oitavas, quartas, semifinais e final. Empate: prorrogação e pênaltis."}),getNationalPlaces:()=>({status:"not-applicable",places:{}}),recordMatchResult:(id,input)=>{const m=getFixtures().find(x=>x.id===id);if(!m)return {ok:false,reason:"match-not-available"};if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};const tied=input.homeGoals===input.awayGoals,extra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;if(tied&&!extra)return {ok:false,reason:"extra-time-required"};if(extra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};return engine.record(m,input);}});
}
