import { sergipano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const ID="sergipano-2027";
const CLUBS=new Map(sergipano2027Clubs.map(c=>[c.id,c]));
const RAW=[
["sergipe","maruinense","2027-01-09","16:00","Arena Batistão","Aracaju"],
["guarany-se","atletico-gloriense","2027-01-10","15:30","Caio Feitosa","Porto da Folha"],
["confianca","frei-paulistano","2027-01-10","16:00","Arena Batistão","Aracaju"],
["america-propria","itabaiana","2027-01-10","15:30","Durval Feitosa","Propriá"],
["lagarto","falcon","2027-01-09","19:00","Paulo Barreto","Lagarto"],
["atletico-gloriense","sergipe","2027-01-13","15:30","Editon Oliveira","Nossa Senhora da Glória"],
["guarany-se","confianca","2027-01-14","15:30","Caio Feitosa","Porto da Folha"],
["frei-paulistano","america-propria","2027-01-14","15:30","Ariston Azevedo","Nossa Senhora das Dores"],
["itabaiana","lagarto","2027-01-14","15:30","Etelvino Mendonça","Itabaiana"],
["falcon","maruinense","2027-01-14","19:00","Arena Batistão","Aracaju"],
["confianca","sergipe","2027-01-17","17:00","Arena Batistão","Aracaju"],
["america-propria","guarany-se","2027-01-17","15:30","Durval Feitosa","Propriá"],
["lagarto","frei-paulistano","2027-01-16","16:00","Paulo Barreto","Lagarto"],
["maruinense","itabaiana","2027-01-16","19:00","Roberto Silva","Pedrinhas"],
["atletico-gloriense","falcon","2027-01-17","15:30","Editon Oliveira","Nossa Senhora da Glória"],
["sergipe","america-propria","2027-01-20","20:00","Arena Batistão","Aracaju"],
["guarany-se","lagarto","2027-01-20","15:30","Caio Feitosa","Porto da Folha"],
["frei-paulistano","maruinense","2027-01-21","15:30","Ariston Azevedo","Nossa Senhora das Dores"],
["itabaiana","atletico-gloriense","2027-01-20","20:00","Etelvino Mendonça","Itabaiana"],
["falcon","confianca","2027-01-21","20:00","Arena Batistão","Aracaju"],
["lagarto","sergipe","2027-01-23","16:00","Paulo Barreto","Lagarto"],
["maruinense","guarany-se","2027-01-23","15:30","Roberto Silva","Pedrinhas"],
["atletico-gloriense","frei-paulistano","2027-01-23","15:30","Editon Oliveira","Nossa Senhora da Glória"],
["confianca","itabaiana","2027-01-23","17:00","Arena Batistão","Aracaju"],
["america-propria","falcon","2027-01-23","15:30","Durval Feitosa","Propriá"],
["sergipe","lagarto","2027-01-30","A definir","A definir","A definir"],
["guarany-se","maruinense","2027-01-30","A definir","A definir","A definir"],
["frei-paulistano","atletico-gloriense","2027-01-30","A definir","A definir","A definir"],
["itabaiana","confianca","2027-01-30","A definir","A definir","A definir"],
["falcon","america-propria","2027-01-30","A definir","A definir","A definir"],
["america-propria","sergipe","2027-02-06","A definir","A definir","A definir"],
["lagarto","guarany-se","2027-02-06","A definir","A definir","A definir"],
["maruinense","frei-paulistano","2027-02-06","A definir","A definir","A definir"],
["atletico-gloriense","itabaiana","2027-02-06","A definir","A definir","A definir"],
["confianca","falcon","2027-02-06","A definir","A definir","A definir"],
["sergipe","confianca","2027-02-13","A definir","A definir","A definir"],
["guarany-se","america-propria","2027-02-13","A definir","A definir","A definir"],
["frei-paulistano","lagarto","2027-02-13","A definir","A definir","A definir"],
["itabaiana","maruinense","2027-02-13","A definir","A definir","A definir"],
["falcon","atletico-gloriense","2027-02-13","A definir","A definir","A definir"],
["sergipe","atletico-gloriense","2027-02-17","A definir","A definir","A definir"],
["confianca","guarany-se","2027-02-17","A definir","A definir","A definir"],
["america-propria","frei-paulistano","2027-02-17","A definir","A definir","A definir"],
["lagarto","itabaiana","2027-02-17","A definir","A definir","A definir"],
["maruinense","falcon","2027-02-17","A definir","A definir","A definir"],
["maruinense","sergipe","2027-02-20","A definir","A definir","A definir"],
["atletico-gloriense","guarany-se","2027-02-20","A definir","A definir","A definir"],
["frei-paulistano","confianca","2027-02-20","A definir","A definir","A definir"],
["itabaiana","america-propria","2027-02-20","A definir","A definir","A definir"],
["falcon","lagarto","2027-02-20","A definir","A definir","A definir"]
];
const valid=r=>r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals);
const shift=(d,y)=>d.replace("2027",String(y));
function match(home,away,date,time,year,phase,round,suffix,venue="A definir",city="A definir",leg=null){
 return {id:ID+"-"+phase+"-"+suffix+"-"+year,competitionId:ID,phase,round,...(leg?{leg}:{}),home,away,homeName:CLUBS.get(home).name,awayName:CLUBS.get(away).name,date:shift(date,year),time,venue,venueCity:city,dateSource:phase==="first"&&round<=5?"official-base":"official-window",status:"scheduled",homeGoals:null,awayGoals:null,...(["playoff","semifinal","final"].includes(phase)?{allowPenalties:true}:{})};
}
function table(ids,matches,results){
 return ids.map(id=>{const c=CLUBS.get(id),r={clubId:id,clubName:c.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0};
  for(const m of matches){const x=results.get(m.id);if(!valid(x)||![m.home,m.away].includes(id))continue;const own=m.home===id?x.homeGoals:x.awayGoals,opp=m.home===id?x.awayGoals:x.homeGoals;r.played++;r.goalsFor+=own;r.goalsAgainst+=opp;if(own>opp){r.wins++;r.points+=3;}else if(own<opp)r.losses++;else{r.draws++;r.points++;}}
  r.goalDifference=r.goalsFor-r.goalsAgainst;return r;
 }).sort((a,b)=>{
  const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;
  if(basic)return basic;
  let ap=0,bp=0,ag=0,bg=0,meetings=0;
  for(const m of matches){if(!valid(results.get(m.id))||![m.home,m.away].includes(a.clubId)||![m.home,m.away].includes(b.clubId))continue;
   const r=results.get(m.id);meetings++;
   const ga=m.home===a.clubId?r.homeGoals:r.awayGoals,gb=m.home===b.clubId?r.homeGoals:r.awayGoals;
   ag+=ga;bg+=gb;if(ga>gb)ap+=3;else if(gb>ga)bp+=3;else{ap++;bp++;}
  }
  if(meetings&&(ap!==bp||ag!==bg))return bp-ap||bg-ag;
  return a.clubName.localeCompare(b.clubName,"pt-BR");
 });
}
const hydrated=(matches,results)=>matches.map(m=>({...m,...(valid(results.get(m.id))?{...results.get(m.id),status:"played"}:{})}));
function singleWinner(m,results){const r=results.get(m.id);if(!valid(r))return null;if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?m.home:m.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?m.home:m.away;return null;}
function twoLegWinner(legs,results){
 if(legs.length!==2||!legs.every(m=>valid(results.get(m.id))))return null;
 const ids=[legs[0].home,legs[0].away],points={[ids[0]]:0,[ids[1]]:0},goals={[ids[0]]:0,[ids[1]]:0};
 for(const m of legs){const r=results.get(m.id);goals[m.home]+=r.homeGoals;goals[m.away]+=r.awayGoals;if(r.homeGoals>r.awayGoals)points[m.home]+=3;else if(r.awayGoals>r.homeGoals)points[m.away]+=3;else{points[m.home]++;points[m.away]++;}}
 if(points[ids[0]]!==points[ids[1]])return points[ids[0]]>points[ids[1]]?ids[0]:ids[1];
 if(goals[ids[0]]!==goals[ids[1]])return goals[ids[0]]>goals[ids[1]]?ids[0]:ids[1];
 const r=results.get(legs[1].id);if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?legs[1].home:legs[1].away;
 return null;
}
export function createSergipanoSeasonEngine({seasonYear=2027,savedResults=[]}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const groups={A:sergipano2027Clubs.filter(c=>c.group==="A").map(c=>c.id),B:sergipano2027Clubs.filter(c=>c.group==="B").map(c=>c.id)};
 const first=RAW.map((v,i)=>match(v[0],v[1],v[2],v[3],seasonYear,"first",Math.floor(i/5)+1,String(i+1),v[4],v[5]));
 const core=createMatchEngine(savedResults),getResults=()=>core.getResults(),results=()=>new Map(getResults().map(r=>[r.matchId,r]));
 function progress(){
  const map=results(),ids=sergipano2027Clubs.map(c=>c.id),general=table(ids,first,map),a=table(groups.A,first,map),b=table(groups.B,first,map),firstDone=first.every(m=>valid(map.get(m.id))),relegated=firstDone?general.slice(-2).map(r=>r.clubId):[];
  const playoffs=firstDone?[match(a[1].clubId,a[2].clubId,"2027-02-27","A definir",seasonYear,"playoff",11,"A"),match(b[1].clubId,b[2].clubId,"2027-02-27","A definir",seasonYear,"playoff",11,"B")]:[];
  const pw=playoffs.map(m=>singleWinner(m,map)),playoffDone=playoffs.length===2&&pw.every(Boolean);
  const pairs=[];
  if(playoffDone){const q=[a[0].clubId,b[0].clubId,...pw].sort((x,y)=>general.findIndex(r=>r.clubId===x)-general.findIndex(r=>r.clubId===y));pairs.push([q[0],q[3]],[q[1],q[2]]);}
  const semis=[];pairs.forEach((p,i)=>{semis.push(match(p[1],p[0],"2027-03-06","A definir",seasonYear,"semifinal",12,(i+1)+"-1","A definir","Sergipe",1));semis.push(match(p[0],p[1],"2027-03-10","A definir",seasonYear,"semifinal",13,(i+1)+"-2","A definir","Sergipe",2));});
  const sw=pairs.map((_,i)=>twoLegWinner(semis.slice(i*2,i*2+2),map)),semiDone=pairs.length===2&&sw.every(Boolean);
  const finalists=semiDone?sw.slice().sort((x,y)=>general.findIndex(r=>r.clubId===x)-general.findIndex(r=>r.clubId===y)):[];
  const final=semiDone?[match(finalists[1],finalists[0],"2027-03-13","A definir",seasonYear,"final",14,"1","A definir","Sergipe",1),match(finalists[0],finalists[1],"2027-03-20","A definir",seasonYear,"final",15,"2","A definir","Sergipe",2)]:[];
  const champion=final.length?twoLegWinner(final,map):null,runnerUp=champion?finalists.find(id=>id!==champion):null;
  const semiLosers=semiDone?pairs.map((p,i)=>p.find(id=>id!==sw[i])).sort((x,y)=>general.findIndex(r=>r.clubId===x)-general.findIndex(r=>r.clubId===y)):[];
  const playoffLosers=playoffDone?playoffs.map((m,i)=>m.home===pw[i]?m.away:m.home).sort((x,y)=>general.findIndex(r=>r.clubId===x)-general.findIndex(r=>r.clubId===y)):[];
  const top=champion?[champion,runnerUp,...semiLosers]:[],ranking=champion?[...top,...playoffLosers,...general.map(r=>r.clubId).filter(id=>!top.includes(id)&&!playoffLosers.includes(id))]:null;
  const phase=(id,name,matches,done,note)=>({id,name,state:!matches.length?"pending":done?"completed":matches.some(m=>valid(map.get(m.id)))?"in-progress":"scheduled",matches:hydrated(matches,map),note});
  return {phases:[phase("first","Primeira fase — grupos cruzados",first,firstDone,"Dois grupos de cinco; jogos cruzados de ida e volta, dez rodadas e 50 partidas."),phase("playoff","Segunda fase — eliminatória",playoffs,playoffDone,"2º x 3º do mesmo grupo, em jogo único; empate decidido nos pênaltis."),phase("semifinal","Semifinais — ida e volta",semis,semiDone,"Quatro classificados ordenados pela classificação geral; 1º x 4º e 2º x 3º."),phase("final","Final — ida e volta",final,Boolean(champion),"Decisão em duas partidas; o melhor colocado na primeira fase decide em casa.")],standings:general,groupStandings:{A:a,B:b},firstPhaseComplete:firstDone,qualified:firstDone?[a[0].clubId,b[0].clubId,...pw.filter(Boolean)]:[],relegated,champion,runnerUp,competitionComplete:Boolean(champion),finalRanking:ranking};
 }
 const available=()=>progress().phases.flatMap(p=>p.matches);
 function recordMatchResult(id,input){const m=available().find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};if(getResults().some(r=>r.matchId===id))return{ok:false,reason:"result-already-recorded"};return core.record(m,input);}
 return Object.freeze({
  getFixtures:()=>hydrated(first,results()),getAvailableMatches:available,recordMatchResult,getResults,
  getProgress:progress,getGroups:()=>[{id:"A",name:"Grupo A",clubIds:groups.A},{id:"B",name:"Grupo B",clubIds:groups.B}],
  getStandings:g=>g?progress().groupStandings[g]??[]:progress().standings,getTopScorers:()=>[],
  getStatistics:()=>({clubs:10,firstPhaseMatches:50,matches:58,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,58-getResults().length)}),
  getRules:()=>({firstPhase:{format:"cross-group-double-round-robin",groups:2,clubsPerGroup:5,rounds:10,matches:50,matchesPerClub:10},playoff:{format:"single-match",pairings:["2º A x 3º A","2º B x 3º B"],matches:2},semiFinal:{format:"two-legs",pairings:["1º x 4º","2º x 3º"],matches:4},final:{format:"two-legs",matches:2}}),
  getNationalPlaces:()=>{const p=progress();if(!p.competitionComplete)return{status:"awaiting-final-ranking",places:{}};const f=[p.champion,p.runnerUp];return{status:"determined",places:{copaDoBrasil2028:{status:"determined",clubs:f},copaDoNordeste2028:{status:"determined",clubs:f},brasileiraoSerieD2028:{status:"determined",clubs:f}}};},
  getCoverage:()=>"Tabela básica oficial da FSF revisada em 21/12/2026: 50 partidas na primeira fase e fases eliminatórias com datas-base de março de 2027."
 });
}
