import { alagoano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "alagoano-2027";
const CLUBS = new Map(alagoano2027Clubs.map(club => [club.id, club]));
const clone = value => JSON.parse(JSON.stringify(value));
const PAIR = (a,b) => [a,b].sort().join("|");
const KNOWN = [
 ["crb","sporting-al","2027-01-09","16:00","Estádio Rei Pelé"],
 ["murici","csa","2027-01-09","17:00","Estádio José Gomes da Costa"],
 ["penedense","asa","2027-01-09","17:00","Estádio Alfredo Leahy"],
 ["cruzeiro-al","coruripe","2027-01-10","16:00","Estádio Coaracy da Mata Fonseca"],
 ["murici","penedense","2027-01-13","19:00","Estádio José Gomes da Costa"],
 ["coruripe","csa","2027-01-13","19:30","Estádio Gerson Amaral"],
 ["crb","cruzeiro-al","2027-01-13","19:30","Estádio Rei Pelé"],
 ["asa","sporting-al","2027-01-13","20:00","Estádio Coaracy da Mata Fonseca"],
 ["csa","asa","2027-01-16","16:00","Estádio Rei Pelé"],
 ["cruzeiro-al","murici","2027-01-16","17:00","Estádio Coaracy da Mata Fonseca"],
 ["penedense","crb","2027-01-16","19:00","Estádio Alfredo Leahy"],
 ["sporting-al","coruripe","2027-01-17","16:00",null],
 ["csa","cruzeiro-al","2027-01-19","19:30","Estádio Rei Pelé"],
 ["asa","murici","2027-01-19","20:00","Estádio Coaracy da Mata Fonseca"],
 ["crb","coruripe","2027-01-20","20:00","Estádio Rei Pelé"],
 ["sporting-al","penedense","2027-01-21","19:00",null],
 ["crb","csa","2027-01-23","16:00","Estádio Rei Pelé"],
 ["cruzeiro-al","asa","2027-01-23","17:00","Estádio Coaracy da Mata Fonseca"],
 ["murici","sporting-al","2027-01-24","16:00","Estádio José Gomes da Costa"],
 ["coruripe","penedense","2027-01-24","17:00","Estádio Gerson Amaral"],
 ["asa","crb","2027-01-30","16:00","Estádio Coaracy da Mata Fonseca"],
 ["penedense","cruzeiro-al","2027-01-30","19:00","Estádio Alfredo Leahy"],
 ["coruripe","murici","2027-01-30","19:00","Estádio Gerson Amaral"],
 ["csa","sporting-al","2027-01-31","16:00","Estádio Rei Pelé"],
 ["csa","penedense","2027-02-06","16:00","Estádio Rei Pelé"],
 ["murici","crb","2027-02-06","16:00","Estádio José Gomes da Costa"],
 ["asa","coruripe","2027-02-06","16:00","Estádio Coaracy da Mata Fonseca"],
 ["sporting-al","cruzeiro-al","2027-02-06","16:00",null]
];
function fixture(id,phase,round,home,away,date,year,extra={}) {
 return {id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,
 homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,
 date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,
 dateSource:extra.dateSource??"official-detailed-table",
 ...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),
 ...(extra.allowPenalties?{allowPenalties:true}:{}),...(extra.dateWindow?{dateWindow:extra.dateWindow.map(d=>String(year)+d.slice(4))}:{})};
}
function firstFixtures(year) {
 return KNOWN.map((x,i)=>fixture(`alagoano-2027-first-${i+1}`,"first",Math.floor(i/4)+1,x[0],x[1],x[2],year,{time:x[3],venue:x[4]??undefined}));
}
const empty=club=>({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap=results=>new Map(results.map(x=>[x.matchId,x]));
const scored=(map,m)=>{const r=map.get(m.id);return Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));};
function standings(matches,map) {
 const rows=new Map(alagoano2027Clubs.map(c=>[c.id,empty(c)]));
 for(const m of matches){const r=map.get(m.id);if(!r||!Number.isInteger(r.homeGoals)||!Number.isInteger(r.awayGoals))continue;
 const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;
 h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
 if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}
 }
 return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
}
function legWinner(a,b,map) {
 const x=map.get(a.id),y=map.get(b.id);if(!x||!y)return null;
 const home=x.homeGoals+y.awayGoals,away=x.awayGoals+y.homeGoals;
 if(home>away)return {winner:a.home,loser:a.away};if(away>home)return {winner:a.away,loser:a.home};
 if(Number.isInteger(y.homePenalties)&&Number.isInteger(y.awayPenalties)&&y.homePenalties!==y.awayPenalties)return y.homePenalties>y.awayPenalties?{winner:b.home,loser:b.away}:{winner:b.away,loser:b.home};
 return null;
}
function singleWinner(m,map){const r=map.get(m.id);if(!r)return null;if(r.homeGoals>r.awayGoals)return {winner:m.home,loser:m.away};if(r.awayGoals>r.homeGoals)return {winner:m.away,loser:m.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:m.home,loser:m.away}:{winner:m.away,loser:m.home};return null;}
const phaseState=(matches,map)=>!matches.length?"pending":matches.every(m=>scored(map,m))?"completed":matches.some(m=>scored(map,m))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));
export function createAlagoanoSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
 function getProgress(){
  const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(m=>scored(map,m));
  let semis=[],semiResults=[],final=[];
  if(firstDone){
   const top=table.slice(0,4).map(r=>r.clubId);
   semis=[
    fixture("alagoano-2027-semi-1-leg-1","semifinal",8,top[2],top[0],"2027-02-13",seasonYear,{dateSource:"official-date-window",dateWindow:["2027-02-13","2027-02-14"],allowPenalties:true}),
    fixture("alagoano-2027-semi-2-leg-1","semifinal",8,top[3],top[1],"2027-02-13",seasonYear,{dateSource:"official-date-window",dateWindow:["2027-02-13","2027-02-14"],allowPenalties:true}),
    fixture("alagoano-2027-semi-1-leg-2","semifinal",9,top[0],top[2],"2027-02-20",seasonYear,{dateSource:"official-date-window",dateWindow:["2027-02-20","2027-02-21"],allowPenalties:true}),
    fixture("alagoano-2027-semi-2-leg-2","semifinal",9,top[1],top[3],"2027-02-20",seasonYear,{dateSource:"official-date-window",dateWindow:["2027-02-20","2027-02-21"],allowPenalties:true})
   ];
   semiResults=[legWinner(semis[0],semis[2],map),legWinner(semis[1],semis[3],map)];
  }
  const semisDone=semis.length===4&&semiResults.every(Boolean);
  if(semisDone)final=[
   fixture("alagoano-2027-final-leg-1","final",10,semiResults[0].winner,semiResults[1].winner,"2027-02-27",seasonYear,{dateSource:"official-date",allowPenalties:true}),
   fixture("alagoano-2027-final-leg-2","final",11,semiResults[1].winner,semiResults[0].winner,"2027-03-06",seasonYear,{dateSource:"official-date",allowPenalties:true})
  ];
  const finalResult=final.length?legWinner(final[0],final[1],map):null;
  const ranking=finalResult?[finalResult.winner,finalResult.loser,...table.slice(4).map(r=>r.clubId)]:null;
  const phases=[
   {id:"first",name:"1ª fase — turno único",state:phaseState(first,map),matches:withResults(first,map),note:"Oito clubes em turno único, sete rodadas e 28 partidas. Os quatro primeiros avançam às semifinais; o último colocado é rebaixado."},
   {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map),matches:withResults(semis,map),note:"1º x 4º e 2º x 3º. Os clubes de melhor campanha fazem o segundo jogo em casa; empate no agregado decidido nos pênaltis."},
   {id:"final",name:"Final — ida e volta",state:phaseState(final,map),matches:withResults(final,map),note:"Decisão em dois jogos; empate no placar agregado decidido nos pênaltis."}
  ];
  return {phases,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,4).map(r=>r.clubId):[],relegated:firstDone?[table[7].clubId]:null,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,finalRanking:ranking,competitionComplete:Boolean(finalResult),firstPhaseStandings:table};
 }
 const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(matchId,input){
  const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
  const map=resultMap(getResults());
  if(map.has(matchId)){
   const dependent=match.phase==="first"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
   if(getAvailableMatches().some(m=>dependent.includes(m.phase)&&map.has(m.id)))return {ok:false,reason:"dependent-results-exist"};
  }
  return engine.record(match,input);
 }
 return Object.freeze({
  getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
  getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:alagoano2027Clubs.map(c=>c.id)}],
  getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
  getStatistics:()=>({matches:34,firstPhaseMatches:28,semifinalMatches:4,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,34-getResults().length),clubs:8}),
  getRules:()=>({firstPhase:{type:"single-round-robin",clubs:8,rounds:7,matches:28,qualifiers:4,relegated:1},semiFinal:{type:"two-legs",pairings:"1º x 4º; 2º x 3º",higherSeedHomeSecondLeg:true,penaltiesOnAggregateTie:true},final:{type:"two-legs",penaltiesOnAggregateTie:true}}),
  getNationalPlaces:()=>({status:"format-published",places:{copaDoBrasil2028:{clubs:getProgress().finalRanking?.slice(0,2)??[]}}}),
  getCoverage:()=>"Tabela detalhada da FAF publicada em 18/12/2026. Rodadas 1 a 7 preservam datas, horários e estádios publicados; estádios ainda indefinidos não foram inventados. Semifinais e final usam as janelas oficiais divulgadas."
 });
}
