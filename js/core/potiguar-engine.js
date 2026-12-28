import { potiguar2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const ID="potiguar-2027", CLUBS=new Map(potiguar2027Clubs.map(c=>[c.id,c]));
const RAW=[
["2027-01-09","16:00","qfc","palmeira","Francisco Ribeiro"],["2027-01-09","16:00","america-rn","alecrim","Arena América"],
["2027-01-10","15:00","potiguar","santa-cruz-rn","CT do MEC"],["2027-01-10","16:00","abc","laguna","Frasqueirão"],
["2027-01-13","15:00","potiguar","qfc","CT do MEC"],["2027-01-13","15:30","alecrim","laguna","Municipal de Nísia Floresta"],["2027-01-13","20:00","palmeira","abc","Domição"],["2027-01-13","20:00","santa-cruz-rn","america-rn","Frasqueirão"],
["2027-01-16","15:00","laguna","santa-cruz-rn","Frasqueirão"],["2027-01-16","16:00","qfc","abc","Francisco Ribeiro"],["2027-01-17","15:30","palmeira","alecrim","Domição"],["2027-01-17","16:00","america-rn","potiguar","Arena América"],
["2027-01-20","15:00","potiguar","laguna","CT do MEC"],["2027-01-20","15:30","alecrim","qfc","Municipal de Nísia Floresta"],["2027-01-20","20:00","abc","america-rn","Frasqueirão"],["2027-01-21","16:00","santa-cruz-rn","palmeira","Frasqueirão"],
["2027-01-23","15:00","laguna","america-rn","Frasqueirão"],["2027-01-24","15:30","palmeira","potiguar","Domição"],["2027-01-24","16:00","qfc","santa-cruz-rn","Francisco Ribeiro"],["2027-01-24","16:00","abc","alecrim","Frasqueirão"],
["2027-01-30","15:00","potiguar","abc","CT do MEC"],["2027-01-30","16:00","santa-cruz-rn","alecrim","Frasqueirão"],["2027-01-31","15:00","laguna","palmeira","Frasqueirão"],["2027-01-31","16:00","america-rn","qfc","Arena América"],
["2027-02-13","15:30","alecrim","potiguar","Municipal de Nísia Floresta"],["2027-02-13","16:00","america-rn","palmeira","Arena América"],["2027-02-14","16:00","qfc","laguna","Francisco Ribeiro"],["2027-02-14","16:00","abc","santa-cruz-rn","Frasqueirão"]
];
const valid=r=>Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));
const resultMap=rs=>new Map(rs.map(r=>[r.matchId,r]));
const shift=(d,y)=>d.replace("2027",String(y));
const fixture=(id,phase,round,home,away,date,year,o={})=>({id:id.replaceAll("2027",String(year)),competitionId:ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:shift(date,year),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:o.source??"official-detailed-table",...(o.time?{time:o.time}:{}),...(o.venue?{venue:o.venue}:{}),...(o.leg?{leg:o.leg}:{}),...(o.penalties?{allowPenalties:true}:{}),...(o.window?{dateWindow:o.window.map(d=>shift(d,year))}:{})});
const FIRST=RAW.map((x,i)=>fixture("potiguar-2027-first-"+String(i+1).padStart(2,"0"),"first",Math.floor(i/4)+1,x[2],x[3],x[0],2027,{time:x[1],venue:x[4]}));
const blank=c=>({clubId:c.id,clubName:c.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
function standings(matches,rs){
 const rows=new Map(potiguar2027Clubs.map(c=>[c.id,blank(c)]));
 for(const m of matches){const r=rs.get(m.id);if(!valid(r))continue;const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
 const list=[...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst}));
 const head=(a,b)=>{const m=matches.find(x=>(x.home===a.clubId&&x.away===b.clubId)||(x.home===b.clubId&&x.away===a.clubId));const r=m&&rs.get(m.id);if(!valid(r))return 0;const x=m.home===a.clubId?r.homeGoals:r.awayGoals,y=m.home===a.clubId?r.awayGoals:r.homeGoals;return x>y?1:x<y?-1:0;};
 return list.sort((a,b)=>{let d=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;if(d)return d;const tied=list.filter(x=>x.points===a.points).length;if(tied===2){d=head(a,b);if(d)return -d;}return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");});
}
const withResults=(ms,rs)=>ms.map(m=>({...m,...(valid(rs.get(m.id))?{...rs.get(m.id),status:"played"}:{})}));
const phaseState=(ms,rs,done)=>!ms.length?"pending":done?"completed":ms.some(m=>valid(rs.get(m.id)))?"in-progress":"scheduled";
function tieWinner(a,b,rs){const x=rs.get(a.id),y=rs.get(b.id);if(!valid(x)||!valid(y))return null;const home=x.homeGoals+y.awayGoals,away=x.awayGoals+y.homeGoals;if(home!==away)return home>away?{winner:a.home,loser:a.away}:{winner:a.away,loser:a.home};if(Number.isInteger(y.homePenalties)&&Number.isInteger(y.awayPenalties)&&y.homePenalties!==y.awayPenalties)return y.homePenalties>y.awayPenalties?{winner:b.home,loser:b.away}:{winner:b.away,loser:b.home};return null;}
export function createPotiguarSeasonEngine({seasonYear=2027,savedResults=[]}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=FIRST.map(m=>({...m,date:shift(m.date,seasonYear),id:m.id.replaceAll("2027",String(seasonYear))})),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
 function progress(){
  const rs=resultMap(getResults()),table=standings(first,rs),firstDone=first.every(m=>valid(rs.get(m.id))),rank=new Map(table.map((r,i)=>[r.clubId,i+1]));
  let playoffs=[],playoffW=[],semis=[],semiW=[],final=[],champ=null;
  if(firstDone){
   for(const [i,[high,low]] of [[table[2].clubId,table[5].clubId],[table[3].clubId,table[4].clubId]].entries()){
    const a="potiguar-2027-playoff-"+(i+1);
    playoffs.push(fixture(a+"-leg-1","playoff",8,low,high,i===0?"2027-02-17":"2027-02-17",seasonYear,{leg:1,source:"official-date-time-pending",window:["2027-02-17","2027-02-18"]}));
    playoffs.push(fixture(a+"-leg-2","playoff",9,high,low,i===0?"2027-02-20":"2027-02-21",seasonYear,{leg:2,penalties:true,source:"official-date-time-pending",window:[i===0?"2027-02-20":"2027-02-21",i===0?"2027-02-20":"2027-02-21"]}));
   }
   playoffW=[[playoffs[0],playoffs[1]],[playoffs[2],playoffs[3]]].map(p=>tieWinner(p[0],p[1],rs));
  }
  const playoffsDone=playoffW.length===2&&playoffW.every(Boolean);
  if(playoffsDone){
   const sorted=[...playoffW].sort((a,b)=>rank.get(a.winner)-rank.get(b.winner));
   const pairs=[[sorted[1].winner,table[0].clubId],[sorted[0].winner,table[1].clubId]];
   pairs.forEach((p,i)=>{const start=i===0?"2027-02-27":"2027-02-28",ret=i===0?"2027-03-07":"2027-03-06";semis.push(fixture("potiguar-2027-semi-"+(i+1)+"-leg-1","semifinal",10,p[0],p[1],start,seasonYear,{leg:1,source:"official-date-time-pending",window:[start,start]}),fixture("potiguar-2027-semi-"+(i+1)+"-leg-2","semifinal",11,p[1],p[0],ret,seasonYear,{leg:2,penalties:true,source:"official-date-time-pending",window:[ret,ret]}));});
   semiW=[[semis[0],semis[1]],[semis[2],semis[3]]].map(p=>tieWinner(p[0],p[1],rs));
  }
  const semisDone=semiW.length===2&&semiW.every(Boolean);
  if(semisDone){
   const finalist1=semiW[0].winner,finalist2=semiW[1].winner;
   final=[fixture("potiguar-2027-final-leg-1","final",12,finalist2,finalist1,"2027-03-14",seasonYear,{leg:1,source:"official-window-date-pending",window:["2027-03-13","2027-03-14"],venue:"Arena das Dunas"}),fixture("potiguar-2027-final-leg-2","final",13,finalist1,finalist2,"2027-03-21",seasonYear,{leg:2,penalties:true,source:"official-window-date-pending",window:["2027-03-20","2027-03-21"],venue:"Arena das Dunas"})];
   champ=tieWinner(final[0],final[1],rs);
  }
  const relegated=firstDone?table.slice(-2).map(r=>r.clubId):null;
  const finalRanking=champ?[champ.winner,champ.loser,...semiW.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b)),...playoffW.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b)),...table.slice(6).map(r=>r.clubId)]:null;
  const phases=[
   {id:"first",name:"1ª fase — grupo único",state:phaseState(first,rs,firstDone),matches:withResults(first,rs),note:"Oito clubes em turno único; 1º e 2º avançam direto, 3º a 6º disputam o mata-mata e 7º e 8º são rebaixados."},
   {id:"playoff",name:"Mata-mata classificatório — ida e volta",state:phaseState(playoffs,rs,playoffsDone),matches:withResults(playoffs,rs),note:firstDone?"3º x 6º e 4º x 5º; os melhores colocados decidem em casa.":"Aguardando a primeira fase."},
   {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,rs,semisDone),matches:withResults(semis,rs),note:playoffsDone?"1º enfrenta o classificado de pior índice técnico; 2º enfrenta o de melhor índice.":"Aguardando o mata-mata classificatório."},
   {id:"final",name:"Final — ida e volta",state:phaseState(final,rs,Boolean(champ)),matches:withResults(final,rs),note:semisDone?"Os dois jogos da decisão estão previstos para a Arena das Dunas.":"Aguardando os finalistas."}
  ];
  return {phases,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,6).map(r=>r.clubId):[],relegated,champion:champ?.winner??null,runnerUp:champ?.loser??null,finalRanking,competitionComplete:Boolean(champ),firstPhaseStandings:table,thirdPlace:semisDone?semiW.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b))[0]:null,fourthPlace:semisDone?semiW.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b))[1]:null};
 }
 const available=()=>progress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(id,input){const m=available().find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};const rs=resultMap(getResults());if(rs.has(id)){const later=m.phase==="first"?["playoff","semifinal","final"]:m.phase==="playoff"?["semifinal","final"]:m.phase==="semifinal"?["final"]:[];if(available().some(x=>later.includes(x.phase)&&rs.has(x.id)))return{ok:false,reason:"dependent-results-exist"};}return engine.record(m,input);}
 return Object.freeze({getFixtures:()=>withResults(first,resultMap(getResults())),getAvailableMatches:available,recordMatchResult,getResults,getProgress:progress,getGroups:()=>[{id:"A",name:"Grupo único",clubIds:potiguar2027Clubs.map(c=>c.id)}],getStandings:()=>progress().firstPhaseStandings,getTopScorers:()=>[],getStatistics:()=>({matches:38,firstPhaseMatches:28,playoffMatches:4,semiFinalMatches:4,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,38-getResults().length),clubs:8}),getRules:()=>({firstPhase:{type:"single-round-robin",clubs:8,rounds:7,matches:28,qualifiers:2,playoffPlaces:[3,4,5,6],relegated:2},playoff:{type:"two-legs",pairings:"3º x 6º; 4º x 5º",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},semiFinal:{type:"two-legs",topTwoDirect:true,firstPlaceFacesLowerTechnicalWinner:true,secondPlaceFacesHigherTechnicalWinner:true,aggregateTie:"penalties"},final:{type:"two-legs",venue:"Arena das Dunas",aggregateTie:"penalties"}}),getNationalPlaces:()=>({status:"subject-to-official-national-allocation-and-club-eligibility",places:{copaDoBrasil:null,copaDoNordeste:null,serieD:null}}),getCoverage:()=>"FNF/ge — tabela detalhada com datas, horários e estádios para as sete rodadas. Datas dos mata-matas publicadas, sem horários/estádios individuais. Final prevista em dois jogos na Arena das Dunas, datas dentro das janelas oficiais; horário pendente."});
}
