import { getClubsForCompetition } from "../data/clubs.js";
import { frenchLigue1Clubs2026_27, frenchLigue2Clubs2026_27, frenchLigue3Clubs2026_27 } from "../data/french-leagues-2026-27.js";
import { createMatchEngine } from "./match-engine.js";
const ID="france-coupe-de-france-2026-27";
const dates={"ligue3-entry":"2026-10-17","ligue2-entry":"2026-11-14","lower-play-in":"2026-12-05","round-of-32":"2026-12-19","round-of-16":"2027-01-09","round-of-8":"2027-02-03","quarter-final":"2027-03-03","final":"2027-05-15"};
const names={"ligue3-entry":"Entrada da Ligue 3","ligue2-entry":"Entrada da Ligue 2","lower-play-in":"Repescagem dos classificados das divisões inferiores","round-of-32":"16 avos de final","round-of-16":"Oitavas de final","round-of-8":"Quartas de final","quarter-final":"Semifinais",final:"Final"};
function shuffle(values,seed){const out=[...values];let n=0;for(let i=out.length-1;i>0;i--){n=(n*9301+49297+seed.charCodeAt(n%seed.length))%233280;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
function winner(match,result){if(!result)return null;const h=result.homeGoals??0,a=result.awayGoals??0;if(h!==a)return h>a?match.home:match.away;const eh=result.extraTimeHomeGoals,ea=result.extraTimeAwayGoals;if(Number.isInteger(eh)&&Number.isInteger(ea)&&eh!==ea)return eh>ea?match.home:match.away;if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?match.home:match.away;return null;}
export function createFrenchCoupeDeFranceSeasonEngine({seasonYear=2027,savedResults=[],participants=null,ligue1Teams=null,ligue2Teams=null,ligue3Teams=null}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada da Coupe de France inválida.");
 const teams=participants??getClubsForCompetition(ID);
 const l1=ligue1Teams??frenchLigue1Clubs2026_27,l2=ligue2Teams??frenchLigue2Clubs2026_27,l3=ligue3Teams??frenchLigue3Clubs2026_27;
 const dateForSeason=value=>String(Number(value.slice(0,4))+(value.startsWith("2026-")?seasonYear-2027:seasonYear-2027))+value.slice(4);
 if(!Array.isArray(teams)||teams.length!==54||new Set(teams.map(t=>t.id)).size!==54)throw new TypeError("A Coupe de France adaptada exige 54 clubes únicos.");
 const byId=new Map(teams.map(t=>[t.id,t]));
 const engine=createMatchEngine(savedResults.filter(r=>String(r.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const results=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const make=(phase,index,home,away,extra={})=>({id:ID+"-"+seasonYear+"-"+phase+"-"+String(index+1).padStart(2,"0"),competitionId:ID,seasonYear,phase,round:Object.keys(names).indexOf(phase)+1,home,away,date:dateForSeason(dates[phase]),status:"scheduled",allowExtraTime:true,allowPenalties:true,dateSource:"manager-adaptation",...extra});
 function build(){
  const played=results(),phases=[];
  const stage=(phase,ids,target)=>{
   const shuffled=shuffle(ids,ID+"-"+seasonYear+"-"+phase);
   const matchCount=shuffled.length-target;
   const byeCount=shuffled.length-2*matchCount;
   const byes=shuffled.slice(0,byeCount),playing=shuffled.slice(byeCount);
   const matches=[];for(let i=0;i<playing.length;i+=2)matches.push(make(phase,i/2,playing[i],playing[i+1],phase==="final"?{neutralVenue:true,venue:"Stade de France"}:{}));
   const winners=matches.map(m=>winner(m,played.get(m.id)));
   phases.push({id:phase,name:names[phase],state:winners.every(Boolean)?"completed":matches.some(m=>played.has(m.id))?"in-progress":"scheduled",matches,byeClubIds:byes});
   return winners.every(Boolean)?[...byes,...winners]:null;
  };
  let winners=stage("ligue3-entry",l3.map(t=>t.id),9);
  if(!winners)return {phases,complete:false};
  winners=stage("ligue2-entry",[...winners,...l2.map(t=>t.id)],16);
  if(!winners)return {phases,complete:false};
  winners=stage("lower-play-in",winners,14);
  if(!winners)return {phases,complete:false};
  winners=stage("round-of-32",[...winners,...l1.map(t=>t.id)],16);
  if(!winners)return {phases,complete:false};
  const later=[["round-of-16",8],["round-of-8",4],["quarter-final",2],["final",1]];
  for(const [phase,target] of later){
   winners=stage(phase,winners,target);
   if(!winners)return {phases,complete:false};
  }
  return {phases,complete:true,champion:winners[0]};
 }
 const getFixtures=()=>{const built=build(),played=results();return built.phases.flatMap(p=>p.matches).map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(played.has(m.id)?{...played.get(m.id),status:"played"}:{})}));};
 const getProgress=()=>{const built=build(),fixtures=getFixtures();return {competitionId:ID,seasonYear,totalMatches:53,matchesPlayed:fixtures.filter(m=>m.status==="played").length,competitionComplete:built.complete,champion:built.champion??null,participants:teams.map(t=>t.id),phases:built.phases.map(p=>({id:p.id,name:p.name,state:p.state,totalMatches:p.matches.length,completedMatches:p.matches.filter(m=>results().has(m.id)).length,byeClubIds:p.byeClubIds??[]})),format:"54 clubes profissionais; eliminatória em jogo único; Ligue 3, depois Ligue 2 e por fim Ligue 1 entram progressivamente."};};
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,recordMatchResult:(id,input)=>{const match=getFixtures().find(m=>m.id===id);if(!match)return {ok:false,reason:"match-not-available"};if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};if(input.homeGoals===input.awayGoals){if(!Number.isInteger(input.extraTimeHomeGoals)||!Number.isInteger(input.extraTimeAwayGoals))return {ok:false,reason:"extra-time-required"};if(input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};}return engine.record(match,input);},getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:53,matchesPlayed:getProgress().matchesPlayed,matchesRemaining:53-getProgress().matchesPlayed}),getRules:()=>({participants:54,format:"Copa adaptada do Manager2027: Ligue 3 inicia a fase preliminar, Ligue 2 entra na fase seguinte e Ligue 1 entra nos 32 avos. Eliminação direta, prorrogação e pênaltis.",amateurClubs:false,officialFormat:false}),getNationalPlaces:()=>({status:"not-applicable",places:{}})});
}
