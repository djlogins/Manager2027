import { getClubsForCompetition } from "../data/clubs.js";
import { frenchLigue1Clubs2026_27, frenchLigue2Clubs2026_27, frenchLigue3Clubs2026_27 } from "../data/french-leagues-2026-27.js";
import { createMatchEngine } from "./match-engine.js";
const ID="france-coupe-de-france-2026-27";
const dates={"preliminary":"2026-10-17","entry-round":"2026-11-14","round-of-32":"2026-12-19","round-of-16":"2027-01-09","quarter-final":"2027-02-03","semi-final":"2027-04-21","final":"2027-05-15"};
const names={preliminary:"Fase preliminar", "entry-round":"Entrada da Ligue 1", "round-of-32":"32 avos de final","round-of-16":"Oitavas de final","quarter-final":"Quartas de final","semi-final":"Semifinais",final:"Final"};
function shuffle(values,seed){const out=[...values];let n=0;for(let i=out.length-1;i>0;i--){n=(n*9301+49297+seed.charCodeAt(n%seed.length))%233280;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
function winner(match,result){if(!result)return null;const h=result.homeGoals??0,a=result.awayGoals??0;if(h!==a)return h>a?match.home:match.away;const eh=result.extraTimeHomeGoals,ea=result.extraTimeAwayGoals;if(Number.isInteger(eh)&&Number.isInteger(ea)&&eh!==ea)return eh>ea?match.home:match.away;if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?match.home:match.away;return null;}
export function createFrenchCoupeDeFranceSeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 if(seasonYear!==2027)throw new Error("A edição francesa cadastrada é 2026/27; as próximas listas dependem da transição de temporada.");
 const teams=participants??getClubsForCompetition(ID);
 if(!Array.isArray(teams)||teams.length!==54||new Set(teams.map(t=>t.id)).size!==54)throw new TypeError("A Coupe de France adaptada exige 54 clubes únicos.");
 const byId=new Map(teams.map(t=>[t.id,t]));
 const engine=createMatchEngine(savedResults.filter(r=>String(r.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const results=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const make=(phase,index,home,away,extra={})=>({id:ID+"-"+seasonYear+"-"+phase+"-"+String(index+1).padStart(2,"0"),competitionId:ID,seasonYear,phase,round:Object.keys(names).indexOf(phase)+1,home,away,date:dates[phase],status:"scheduled",allowExtraTime:true,allowPenalties:true,dateSource:"manager-adaptation",...extra});
 function build(){
  const played=results(),phases=[];
  const first=shuffle([...frenchLigue2Clubs2026_27,...frenchLigue3Clubs2026_27].map(t=>t.id),ID+"-"+seasonYear+"-first");
  let matches=[];for(let i=0;i<first.length;i+=2)matches.push(make("preliminary",i/2,first[i],first[i+1]));
  let winners=matches.map(m=>winner(m,played.get(m.id)));
  phases.push({id:"preliminary",name:names.preliminary,state:winners.every(Boolean)?"completed":matches.some(m=>played.has(m.id))?"in-progress":"scheduled",matches});
  if(!winners.every(Boolean))return {phases,complete:false};
  winners=[...winners,...frenchLigue1Clubs2026_27.map(t=>t.id)];
  const roundNames=["entry-round","round-of-32","round-of-16","quarter-final","semi-final","final"];
  for(const phase of roundNames){
   const shuffled=shuffle(winners,ID+"-"+seasonYear+"-"+phase);
   const target=phase==="entry-round"?32:Math.pow(2,Math.floor(Math.log2(shuffled.length)));
   const matchCount=shuffled.length-target;const byeCount=shuffled.length-2*matchCount;
   const byes=shuffled.slice(0,byeCount),playing=shuffled.slice(byeCount);
   matches=[];for(let i=0;i<playing.length;i+=2)matches.push(make(phase,i/2,playing[i],playing[i+1],phase==="final"?{neutralVenue:true,venue:"Stade de France"}:{}));
   const roundWinners=matches.map(m=>winner(m,played.get(m.id)));
   phases.push({id:phase,name:names[phase],state:roundWinners.every(Boolean)?"completed":matches.some(m=>played.has(m.id))?"in-progress":"scheduled",matches,byeClubIds:byes});
   if(!roundWinners.every(Boolean))return {phases,complete:false};
   winners=[...byes,...roundWinners];
   if(phase==="final")return {phases,complete:true,champion:winners[0]};
  }
  return {phases,complete:false};
 }
 const getFixtures=()=>{const built=build(),played=results();return built.phases.flatMap(p=>p.matches).map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(played.has(m.id)?{...played.get(m.id),status:"played"}:{})}));};
 const getProgress=()=>{const built=build(),fixtures=getFixtures();return {competitionId:ID,seasonYear,totalMatches:53,matchesPlayed:fixtures.filter(m=>m.status==="played").length,competitionComplete:built.complete,champion:built.champion??null,participants:teams.map(t=>t.id),phases:built.phases.map(p=>({id:p.id,name:p.name,state:p.state,totalMatches:p.matches.length,completedMatches:p.matches.filter(m=>results().has(m.id)).length,byeClubIds:p.byeClubIds??[]})),format:"54 clubes profissionais; eliminatória em jogo único; Ligue 2 e Ligue 3 iniciam antes da entrada da Ligue 1."};};
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,recordMatchResult:(id,input)=>{const match=getFixtures().find(m=>m.id===id);if(!match)return {ok:false,reason:"match-not-available"};if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};if(input.homeGoals===input.awayGoals){if(!Number.isInteger(input.extraTimeHomeGoals)||!Number.isInteger(input.extraTimeAwayGoals))return {ok:false,reason:"extra-time-required"};if(input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};}return engine.record(match,input);},getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:53,matchesPlayed:getProgress().matchesPlayed,matchesRemaining:53-getProgress().matchesPlayed}),getRules:()=>({participants:54,format:"Copa adaptada do Manager2027: clubes da Ligue 2 e Ligue 3 iniciam a fase preliminar; Ligue 1 entra na fase seguinte. Eliminação direta, prorrogação e pênaltis.",amateurClubs:false,officialFormat:false}),getNationalPlaces:()=>({status:"not-applicable",places:{}})});
}
