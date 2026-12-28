import { roraimense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "roraimense-2027";
const CLUBS = new Map(roraimense2027Clubs.map(club => [club.id, club]));
const RAW = [
 ["bare","sao-raimundo-rr","2027-01-16","17:00"],
 ["gas","nautico-rr","2027-01-16","19:00"],
 ["real-rr","monte-roraima","2027-01-19","19:00"],
 ["sao-raimundo-rr","atletico-roraima","2027-01-19","21:00"],
 ["nautico-rr","real-rr","2027-01-23","17:00"],
 ["gas","bare","2027-01-23","19:00"],
 ["monte-roraima","sao-raimundo-rr","2027-01-26","19:00"],
 ["bare","atletico-roraima","2027-01-26","21:00"],
 ["atletico-roraima","monte-roraima","2027-01-30","17:00"],
 ["real-rr","sao-raimundo-rr","2027-01-30","19:00"],
 ["monte-roraima","gas","2027-02-02","19:00"],
 ["real-rr","bare","2027-02-02","21:00"],
 ["sao-raimundo-rr","nautico-rr","2027-02-06","17:00"],
 ["atletico-roraima","gas","2027-02-06","19:00"],
 ["gas","real-rr","2027-02-09","19:00"],
 ["monte-roraima","nautico-rr","2027-02-09","21:00"],
 ["atletico-roraima","real-rr","2027-02-13","17:00"],
 ["nautico-rr","bare","2027-02-13","19:00"],
 ["bare","monte-roraima","2027-02-16","19:00"],
 ["nautico-rr","atletico-roraima","2027-02-20","17:00"],
 ["sao-raimundo-rr","gas","2027-02-20","19:00"]
];
const valid = result => result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals);
const dateFor = (date, year) => date.replace("2027", String(year));
const makeMatch = (home, away, date, time, year, phase, round, suffix) => ({
 id: `${ID}-${phase}-${suffix}-${year}`, competitionId: ID, phase, round,
 home, away, homeName: CLUBS.get(home).name, awayName: CLUBS.get(away).name,
 date: dateFor(date, year), time, venue: "Estádio Canarinho", venueCity: "Boa Vista",
 dateSource: "official-base", status: "scheduled", homeGoals: null, awayGoals: null
});
function tableFor(clubIds, matches, results) {
 return clubIds.map(id => {
  const club=CLUBS.get(id), row={clubId:id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0};
  for(const match of matches){const result=results.get(match.id);if(!valid(result)||![match.home,match.away].includes(id))continue;
   const own=match.home===id?result.homeGoals:result.awayGoals,opp=match.home===id?result.awayGoals:result.homeGoals;
   row.played++;row.goalsFor+=own;row.goalsAgainst+=opp;
   if(own>opp){row.wins++;row.points+=3;}else if(own<opp)row.losses++;else{row.draws++;row.points++;}
  }
  row.goalDifference=row.goalsFor-row.goalsAgainst;return row;
 }).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"pt-BR"));
}
const withResults=(matches,results)=>matches.map(match=>({...match,...(valid(results.get(match.id))?{...results.get(match.id),status:"played"}:{})}));
const winner=(match,results)=>{const r=results.get(match.id);if(!valid(r))return null;if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?match.home:match.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;return null;};

export function createRoraimenseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const ids=roraimense2027Clubs.map(club=>club.id);
 const first=RAW.map(([home,away,date,time],i)=>makeMatch(home,away,date,time,seasonYear,"first",Math.floor(i/4)+1,String(i+1)));
 const engine=createMatchEngine(savedResults),getResults=()=>engine.getResults(),resultMap=()=>new Map(getResults().map(result=>[result.matchId,result]));
 function progress(){
  const results=resultMap(),table=tableFor(ids,first,results),firstDone=first.every(match=>valid(results.get(match.id)));
  const semis=[];
  if(firstDone){
   for(const [i,[high,low]] of [[table[0].clubId,table[3].clubId],[table[1].clubId,table[2].clubId]].entries()){
    const match=makeMatch(high,low,"2027-02-27",i===0?"17:00":"19:00",seasonYear,"semifinal",7,String(i+1));
    match.allowPenalties=true;semis.push(match);
   }
  }
  const semiWinners=semis.map(match=>winner(match,results));
  const semiDone=semis.length===2&&semiWinners.every(Boolean);
  const finalists=semiDone?[...semiWinners].sort((a,b)=>table.findIndex(row=>row.clubId===a)-table.findIndex(row=>row.clubId===b)): [];
  const final=semiDone?[makeMatch(finalists[0],finalists[1],"2027-03-06","19:00",seasonYear,"final",8,"1")]:[];
  if(final.length)final[0].allowPenalties=true;
  const champion=final.length?winner(final[0],results):null;
  const runnerUp=champion?(final[0].home===champion?final[0].away:final[0].home):null;
  const semifinalLosers=semiDone?semis.map((match,i)=>semiWinners[i]===match.home?match.away:match.home).sort((a,b)=>table.findIndex(row=>row.clubId===a)-table.findIndex(row=>row.clubId===b)):[];
  const finalRanking=champion?[champion,runnerUp,...semifinalLosers,...table.map(row=>row.clubId).filter(id=>![champion,runnerUp,...semifinalLosers].includes(id))]:null;
  const phase=(id,name,matches,done,note)=>({id,name,state:!matches.length?"pending":done?"completed":matches.some(match=>valid(results.get(match.id)))?"in-progress":"scheduled",matches:withResults(matches,results),note});
  return {phases:[
   phase("first","Primeira fase — turno único",first,firstDone,"Sete clubes em grupo único; cada equipe disputa seis partidas."),
   phase("semifinal","Semifinais — jogo único",semis,semiDone,"1º x 4º e 2º x 3º; mando dos dois melhores da primeira fase. Empate decidido nos pênaltis."),
   phase("final","Final — jogo único",final,Boolean(champion),"Decisão em 6 de março; o melhor colocado da primeira fase entre os finalistas tem o mando. Empate decidido nos pênaltis.")
  ],standings:table,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,4).map(row=>row.clubId):[],champion,runnerUp,competitionComplete:Boolean(champion),finalRanking};
 }
 const available=()=>progress().phases.flatMap(phase=>phase.matches);
 function recordMatchResult(id,input){
  const match=available().find(item=>item.id===id);if(!match)return{ok:false,reason:"match-not-available"};
  const results=resultMap();
  if(results.has(id)){const later=match.phase==="first"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];if(available().some(item=>later.includes(item.phase)&&results.has(item.id)))return{ok:false,reason:"dependent-results-exist"};}
  return engine.record(match,input);
 }
 return Object.freeze({
  getFixtures:()=>withResults(first,resultMap()),getAvailableMatches:available,recordMatchResult,getResults,
  getProgress:progress,getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:ids}],
  getStandings:()=>progress().standings,getTopScorers:()=>[],
  getStatistics:()=>({clubs:7,firstPhaseMatches:21,matches:24,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,24-getResults().length)}),
  getRules:()=>({firstPhase:{format:"single-round-robin",clubs:7,rounds:6,matches:21,qualifiers:4},semiFinal:{format:"single-match",pairings:["1º x 4º","2º x 3º"],date:"2027-02-27"},final:{format:"single-match",date:"2027-03-06",higherCampaignHome:true}}),
  getNationalPlaces:()=>{const p=progress();if(!p.competitionComplete)return{status:"awaiting-final-ranking",places:{}};const clubs=[p.champion,p.runnerUp];return{status:"determined",places:{copaDoBrasil2028:{status:"determined",clubs},copaNorte2028:{status:"determined",clubs},brasileiraoSerieD2028:{status:"determined",clubs}}};},
  getCoverage:()=>"Tabela detalhada publicada pela FRF: 21 jogos da primeira fase, semifinais e final; todos os jogos previstos para o Estádio Canarinho."
 });
}
