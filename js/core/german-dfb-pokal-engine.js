import { createMatchEngine } from "./match-engine.js";
import { getClubsForCompetition } from "../data/clubs.js";
import { germanDfbPokalFirstRound2026_27 } from "../data/german-dfb-pokal-2026-27.js";
const ID="germany-dfb-pokal-2026-27";
const PRO_IDS=new Set(getClubsForCompetition("germany-bundesliga-2026-27").concat(getClubsForCompetition("germany-2-bundesliga-2026-27")).map(club=>club.id));
const shuffle=(values,seed)=>{
 const out=[...values];let state=2166136261;
 for(const char of seed)state=Math.imul(state^char.charCodeAt(0),16777619)>>>0;
 for(let i=out.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
};
const resolve=(match,results)=>{
 const r=results.get(match.id);if(!r)return null;
 const home=r.homeGoals+Number(r.extraTimeHomeGoals??0),away=r.awayGoals+Number(r.extraTimeAwayGoals??0);
 if(home!==away)return home>away?match.home:match.away;
 if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;
 return null;
};
const dates=Object.freeze({
 "second-round":["2026-10-27","2026-10-27","2026-10-27","2026-10-27","2026-10-27","2026-10-27","2026-10-27","2026-10-27","2026-10-28","2026-10-28","2026-10-28","2026-10-28","2026-10-28","2026-10-28","2026-10-28","2026-10-28"],
 "round-of-16":["2026-12-01","2026-12-01","2026-12-01","2026-12-01","2026-12-02","2026-12-02","2026-12-02","2026-12-02"],
 "quarter-final":["2027-02-02","2027-02-03","2027-02-09","2027-02-10"],
 "semi-final":["2027-04-20","2027-04-21"],final:["2027-05-29"]
});
const phaseNames={"first-round":"Primeira fase","second-round":"Segunda fase","round-of-16":"Oitavas de final","quarter-final":"Quartas de final","semi-final":"Semifinais",final:"Final"};
function drawSecondRound(winners,seed){
 const unseeded=shuffle(winners.filter(id=>!PRO_IDS.has(id)),seed+"-unseeded");
 const seeded=shuffle(winners.filter(id=>PRO_IDS.has(id)),seed+"-seeded");
 const pairs=[];
 while(unseeded.length&&seeded.length)pairs.push([unseeded.shift(),seeded.shift()]);
 const remaining=shuffle([...unseeded,...seeded],seed+"-remaining");
 while(remaining.length)pairs.push([remaining.shift(),remaining.shift()]);
 return pairs;
}
function drawLaterRound(winners,seed){
 const draw=shuffle(winners,seed),pairs=[];
 while(draw.length){
  const first=draw.shift(),second=draw.shift();
  if(!second)break;
  if(PRO_IDS.has(first)!==PRO_IDS.has(second))pairs.push(PRO_IDS.has(first)?[second,first]:[first,second]);
  else pairs.push([first,second]);
 }
 return pairs;
}
export function createGermanDfbPokalSeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 if(seasonYear!==2027)throw new Error("A DFB-Pokal 2026/27 usa os 64 participantes oficiais desta edição; a próxima lista depende dos campeões das copas regionais.");
 const teams=participants??getClubsForCompetition(ID);
 if(!Array.isArray(teams)||teams.length!==64||new Set(teams.map(team=>team?.id)).size!==64)throw new TypeError("A DFB-Pokal exige 64 participantes únicos.");
 const byId=new Map(teams.map(team=>[team.id,team]));
 const missing=germanDfbPokalFirstRound2026_27.flatMap(match=>[match.home,match.away]).filter(id=>!byId.has(id));
 if(missing.length)throw new Error("Participantes ausentes da DFB-Pokal: "+[...new Set(missing)].join(", "));
 const engine=createMatchEngine(savedResults.filter(result=>String(result.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const results=()=>new Map(engine.getResults().map(result=>[result.matchId,result]));
 const make=(phase,index,home,away,date,extra={})=>({id:ID+"-"+seasonYear+"-"+phase+"-"+String(index+1).padStart(2,"0"),competitionId:ID,seasonYear,phase,round:({"first-round":1,"second-round":2,"round-of-16":3,"quarter-final":4,"semi-final":5,final:6})[phase],home,away,date,status:"scheduled",allowExtraTime:true,allowPenalties:true,varEnabled:phase!=="first-round",dateSource:phase==="first-round"?"official-fixture-list":"official-competition-window",...extra});
 function build(){
  const played=results(),phases=[];
  let fixtures=germanDfbPokalFirstRound2026_27.map((item,index)=>make("first-round",index,item.home,item.away,item.date));
  let winners=fixtures.map(match=>resolve(match,played));
  phases.push({id:"first-round",name:phaseNames["first-round"],state:winners.every(Boolean)?"completed":fixtures.some(match=>played.has(match.id))?"in-progress":"scheduled",matches:fixtures});
  if(!winners.every(Boolean))return {phases,complete:false};
  const rounds=[["second-round",drawSecondRound(winners,ID+"-"+seasonYear+"-r2")],["round-of-16",null],["quarter-final",null],["semi-final",null],["final",null]];
  for(let index=0;index<rounds.length;index++){
   const [phase,pairs]=rounds[index];
   const currentPairs=pairs??drawLaterRound(winners,ID+"-"+seasonYear+"-"+phase);
   fixtures=currentPairs.map(([home,away],i)=>make(phase,i,home,away,dates[phase][i],phase==="final"?{neutralVenue:true,venue:"Olympiastadion Berlin",kickoff:"20:00",dateSource:"official-final-date"}:{}));
   winners=fixtures.map(match=>resolve(match,played));
   phases.push({id:phase,name:phaseNames[phase],state:winners.length&&winners.every(Boolean)?"completed":fixtures.some(match=>played.has(match.id))?"in-progress":"scheduled",matches:fixtures});
   if(!winners.length||!winners.every(Boolean))return {phases,complete:false};
  }
  const finalMatch=fixtures[0];
  return {phases,complete:true,champion:winners[0],runnerUp:finalMatch.home===winners[0]?finalMatch.away:finalMatch.home};
 }
 function getFixtures(){
  const built=build(),played=results();
  return built.phases.flatMap(phase=>phase.matches).map(match=>({...match,homeName:byId.get(match.home)?.name??match.home,awayName:byId.get(match.away)?.name??match.away,...(played.has(match.id)?{...played.get(match.id),status:"played"}:{})}));
 }
 function getProgress(){
  const built=build(),fixtures=getFixtures(),played=fixtures.filter(match=>match.status==="played").length;
  return {competitionId:ID,seasonYear,totalMatches:63,matchesPlayed:played,competitionComplete:built.complete,champion:built.champion??null,runnerUp:built.runnerUp??null,participants:teams.map(team=>team.id),phases:built.phases.map(({id,name,state,matches})=>({id,name,state,totalMatches:matches.length,completedMatches:matches.filter(match=>results().has(match.id)).length})),format:"64 clubes; seis fases eliminatórias, todas em jogo único."};
 }
 return Object.freeze({
  getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),
  recordMatchResult:(id,input)=>{
   const match=getFixtures().find(item=>item.id===id);
   if(!match)return {ok:false,reason:"match-not-available"};
   if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};
   const tied=input.homeGoals===input.awayGoals,hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
   if(tied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
   if(!tied&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-not-required"};
   if(hasExtra){
    if(!Number.isInteger(input.extraTimeHomeGoals)||input.extraTimeHomeGoals<0||!Number.isInteger(input.extraTimeAwayGoals)||input.extraTimeAwayGoals<0)return {ok:false,reason:"invalid-extra-time"};
    const extraTied=input.extraTimeHomeGoals===input.extraTimeAwayGoals;
    if(extraTied&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties<0||input.awayPenalties<0||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
    if(!extraTied&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
   }
   return engine.record(match,input);
  },
  getProgress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],
  getStatistics:()=>({totalMatches:63,matchesPlayed:getProgress().matchesPlayed,matchesRemaining:63-getProgress().matchesPlayed}),
  getRules:()=>({participants:64,format:"32 confrontos na primeira fase, 16 na segunda, oitavas, quartas, semifinais e final; todos os jogos em partida única.",draw:"Primeira fase e segunda fase com dois potes; a partir das oitavas, sorteio em pote único. Nas partidas entre clube profissional e amador, o amador tem mando.",decider:"Empate após 90 minutos: prorrogação de 2x15 minutos; persistindo, disputa de pênaltis.",discipline:"Quinta advertência amarela no torneio gera suspensão de uma partida; expulsões geram suspensão e podem transitar para a edição seguinte.",var:"VAR a partir da segunda fase."}),
  getNationalPlaces:()=>({status:"not-applicable",places:{}})
 });
}
