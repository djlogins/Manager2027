import { pernambucano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "pernambucano-2027";
const CLUBS = new Map(pernambucano2027Clubs.map(club => [club.id, club]));
const RAW = [
["2027-01-02","16:30","sport","decisao","Ilha do Retiro"],["2027-01-02","19:00","ibis","maguary","Aflitos"],["2027-01-03","16:00","petrolina","santa-cruz","Paulo Coelho"],["2027-01-03","18:15","nautico","central-pe","Aflitos"],["2027-01-03","20:30","retro","vitoria-pe","Cláudio Rodrigues Correia"],
["2027-01-06","18:30","maguary","petrolina","Arthur Tavares"],["2027-01-06","20:30","central-pe","santa-cruz","Lacerdão"],["2027-01-07","19:00","vitoria-pe","sport","Lacerdão"],["2027-01-07","21:00","nautico","retro","Aflitos"],["2027-02-06","17:00","decisao","ibis","Cláudio Rodrigues Correia"],
["2027-01-09","16:30","santa-cruz","maguary","Arruda"],["2027-01-09","19:00","decisao","central-pe","Cláudio Rodrigues Correia"],["2027-01-10","16:00","ibis","vitoria-pe","Aflitos"],["2027-01-10","18:00","sport","nautico","Ilha do Retiro"],["2027-01-10","20:00","retro","petrolina","Cláudio Rodrigues Correia"],
["2027-01-12","20:00","central-pe","maguary","Lacerdão"],["2027-01-13","17:30","petrolina","ibis","Paulo Coelho"],["2027-01-13","19:30","vitoria-pe","santa-cruz","Lacerdão"],["2027-01-13","21:30","sport","retro","Ilha do Retiro"],["2027-01-14","20:00","nautico","decisao","Aflitos"],
["2027-01-16","16:30","santa-cruz","sport","Arruda"],["2027-01-16","19:00","ibis","central-pe","Aflitos"],["2027-01-17","16:00","maguary","vitoria-pe","Arthur Tavares"],["2027-01-17","18:00","nautico","petrolina","Aflitos"],["2027-01-17","20:00","decisao","retro","Cláudio Rodrigues Correia"],
["2027-01-20","17:30","maguary","decisao","Arthur Tavares"],["2027-01-20","19:30","vitoria-pe","nautico","Lacerdão"],["2027-01-20","21:30","santa-cruz","ibis","Arruda"],["2027-01-21","18:00","retro","central-pe","Cláudio Rodrigues Correia"],["2027-01-21","20:00","petrolina","sport","Paulo Coelho"],
["2027-01-23","16:30","nautico","santa-cruz","Aflitos"],["2027-01-23","19:00","decisao","vitoria-pe","Cláudio Rodrigues Correia"],["2027-01-24","16:00","retro","maguary","Cláudio Rodrigues Correia"],["2027-01-24","18:00","sport","ibis","Ilha do Retiro"],["2027-01-24","20:00","central-pe","petrolina","Lacerdão"],
["2027-01-30","16:30","sport","maguary","Ilha do Retiro"],["2027-01-30","19:00","decisao","petrolina","Cláudio Rodrigues Correia"],["2027-01-31","16:00","vitoria-pe","central-pe","Lacerdão"],["2027-01-31","18:00","santa-cruz","retro","Arruda"],["2027-02-01","20:00","ibis","nautico","Aflitos"],
["2027-02-14","18:00","retro","ibis","Cláudio Rodrigues Correia"],["2027-02-14","18:00","santa-cruz","decisao","Arruda"],["2027-02-14","18:00","maguary","nautico","Arthur Tavares"],["2027-02-14","18:00","central-pe","sport","Lacerdão"],["2027-02-14","18:00","petrolina","vitoria-pe","Paulo Coelho"]
];
const empty = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const valid = result => Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
const shift = (date,year) => date.replace("2027",String(year));
function fixture(id,phase,round,home,away,date,year,options={}) {
 return {id:id.replaceAll("2027",String(year)),competitionId:ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:shift(date,year),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:options.dateSource??"official-detailed-table",...(options.time?{time:options.time}:{}),...(options.venue?{venue:options.venue}:{}),...(options.leg?{leg:options.leg}:{}),...(options.allowPenalties?{allowPenalties:true}:{}),...(options.dateWindow?{dateWindow:options.dateWindow.map(day=>shift(day,year))}:{})};
}
const FIRST = RAW.map((item,index) => fixture("pernambucano-2027-first-"+String(index+1).padStart(2,"0"),"first",Math.floor(index/5)+1,item[2],item[3],item[0],2027,{time:item[1],venue:item[4]}));
function standings(fixtures,results) {
 const rows=new Map(pernambucano2027Clubs.map(club=>[club.id,empty(club)]));
 for(const match of fixtures){const r=results.get(match.id);if(!valid(r))continue;const h=rows.get(match.home),a=rows.get(match.away);if(!h||!a)continue;
  h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;
  h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
  if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}
 }
 const list=[...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst}));
 const h2h=(a,b)=>{const m=fixtures.find(x=>(x.home===a.clubId&&x.away===b.clubId)||(x.home===b.clubId&&x.away===a.clubId));const r=m&&results.get(m.id);if(!m||!valid(r))return 0;const x=m.home===a.clubId?r.homeGoals:r.awayGoals,y=m.home===a.clubId?r.awayGoals:r.homeGoals;return x>y?1:x<y?-1:0;};
 return list.sort((a,b)=>{let d=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;if(d)return d;const tied=list.filter(x=>x.points===a.points).length;if(tied===2){d=h2h(a,b);if(d)return -d;}return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");});
}
const withResults=(matches,map)=>matches.map(match=>({...match,...(valid(map.get(match.id))?{...map.get(match.id),status:"played"}:{})}));
const phaseState=(matches,map,done)=>!matches.length?"pending":done?"completed":matches.some(m=>valid(map.get(m.id)))?"in-progress":"scheduled";
function singleWinner(match,map){const r=map.get(match.id);if(!valid(r))return null;if(r.homeGoals>r.awayGoals)return{winner:match.home,loser:match.away};if(r.awayGoals>r.homeGoals)return{winner:match.away,loser:match.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:match.home,loser:match.away}:{winner:match.away,loser:match.home};return null;}
function tieWinner(first,second,map){const a=map.get(first.id),b=map.get(second.id);if(!valid(a)||!valid(b))return null;const points=(x,y)=>x>y?3:x===y?1:0;const hp=points(a.homeGoals,a.awayGoals)+points(b.awayGoals,b.homeGoals),ap=points(a.awayGoals,a.homeGoals)+points(b.homeGoals,b.awayGoals);if(hp!==ap)return hp>ap?{winner:first.home,loser:first.away}:{winner:first.away,loser:first.home};const hg=a.homeGoals+b.awayGoals,ag=a.awayGoals+b.homeGoals;if(hg!==ag)return hg>ag?{winner:first.home,loser:first.away}:{winner:first.away,loser:first.home};if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away}:{winner:second.away,loser:second.home};return null;}
export function createPernambucanoSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=FIRST.map(m=>({...m,date:shift(m.date,seasonYear),id:m.id.replaceAll("2027",String(seasonYear))})),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
 function getProgress(){
  const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(m=>valid(map.get(m.id))),rank=new Map(table.map((r,i)=>[r.clubId,i+1]));
  let second=[],secondResults=[],semi=[],semiResults=[],final=[],title=null;
  if(firstDone){for(const [index,[high,low]] of [[2,5],[3,4]].entries()){const a=table[high].clubId,b=table[low].clubId;second.push(fixture("pernambucano-2027-second-"+(index+1)+"-leg-1","second",10,b,a,index===0?"2027-02-17":"2027-02-18",seasonYear,{leg:1,dateSource:"official-window",dateWindow:["2027-02-17","2027-02-18"]}));second.push(fixture("pernambucano-2027-second-"+(index+1)+"-leg-2","second",11,a,b,index===0?"2027-02-20":"2027-02-21",seasonYear,{leg:2,allowPenalties:true,dateSource:"official-window",dateWindow:["2027-02-20","2027-02-21"]}));}secondResults=[[second[0],second[1]],[second[2],second[3]]].map(pair=>tieWinner(pair[0],pair[1],map));}
  const secondDone=secondResults.length===2&&secondResults.every(Boolean);
  if(secondDone){const wb=secondResults[0].winner,wc=secondResults[1].winner;semi=[fixture("pernambucano-2027-semi-1","semifinal",12,table[0].clubId,wc,"2027-02-27",seasonYear,{allowPenalties:true,dateSource:"official-window",dateWindow:["2027-02-27","2027-02-28"]}),fixture("pernambucano-2027-semi-2","semifinal",12,table[1].clubId,wb,"2027-02-28",seasonYear,{allowPenalties:true,dateSource:"official-window",dateWindow:["2027-02-27","2027-02-28"]})];semiResults=semi.map(m=>singleWinner(m,map));}
  const semiDone=semiResults.length===2&&semiResults.every(Boolean);
  if(semiDone){const a=semiResults[0].winner,b=semiResults[1].winner,home=rank.get(a)<rank.get(b)?a:b,away=home===a?b:a;final=[fixture("pernambucano-2027-final-leg-1","final",13,away,home,"2027-03-07",seasonYear,{leg:1,time:"18:00",dateSource:"official-detailed-table",dateWindow:["2027-03-07","2027-03-07"]}),fixture("pernambucano-2027-final-leg-2","final",14,home,away,"2027-03-13",seasonYear,{leg:2,time:"16:30",allowPenalties:true,dateSource:"official-detailed-table",dateWindow:["2027-03-13","2027-03-13"]})];title=tieWinner(final[0],final[1],map);}
  const finalRanking=title?[title.winner,title.loser,...semiResults.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b)),...secondResults.map(r=>r.loser).sort((a,b)=>rank.get(a)-rank.get(b)),...table.slice(6).map(r=>r.clubId)]:null;
  const phases=[
   {id:"first",name:"1ª fase — turno único",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"Dez clubes em grupo único, nove rodadas e 45 partidas. Os dois primeiros avançam diretamente à semifinal; do 3º ao 6º disputam a segunda fase."},
   {id:"second",name:"2ª fase — eliminatória, ida e volta",state:phaseState(second,map,secondDone),matches:withResults(second,map),note:firstDone?"3º x 6º e 4º x 5º. O clube de melhor campanha decide em casa; empate em pontos, saldo de gols e pênaltis.":"Aguardando a classificação da primeira fase."},
   {id:"semifinal",name:"Semifinais — jogo único",state:phaseState(semi,map,semiDone),matches:withResults(semi,map),note:secondDone?"1º x vencedor do Grupo C; 2º x vencedor do Grupo B. Mando dos dois primeiros; empate decidido nos pênaltis.":"Aguardando a definição dos semifinalistas."},
   {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(title)),matches:withResults(final,map),note:semiDone?"Dois jogos; melhor campanha decide em casa. Empate em pontos, saldo de gols e pênaltis.":"Aguardando a definição dos finalistas."}
  ];
  return{phases,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,6).map(r=>r.clubId):[],eliminated:firstDone?table.slice(6).map(r=>r.clubId):null,champion:title?.winner??null,runnerUp:title?.loser??null,finalRanking,competitionComplete:Boolean(title),firstPhaseStandings:table};
 }
 const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(matchId,input){const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return{ok:false,reason:"match-not-available"};const map=resultMap(getResults());if(map.has(matchId)){const later=match.phase==="first"?["second","semifinal","final"]:match.phase==="second"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];if(getAvailableMatches().some(m=>later.includes(m.phase)&&map.has(m.id)))return{ok:false,reason:"dependent-results-exist"};}return engine.record(match,input);}
 return Object.freeze({
  getFixtures:()=>withResults(first,resultMap(getResults())),getAvailableMatches,recordMatchResult,getResults,getProgress,
  getGroups:()=>[{id:"A",name:"Grupo A",clubIds:pernambucano2027Clubs.map(c=>c.id)}],
  getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
  getStatistics:()=>({matches:53,firstPhaseMatches:45,secondPhaseMatches:4,semiFinalMatches:2,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,53-getResults().length),clubs:10}),
  getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:6,directSemiFinalists:2,secondPhasePlaces:[3,6]},secondPhase:{type:"two-legs",pairings:"3º x 6º; 4º x 5º",higherSeedHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"]},semiFinal:{type:"single",pairings:"1º x vencedor do Grupo C; 2º x vencedor do Grupo B",higherSeedHome:true,draw:"penalties"},final:{type:"two-legs",higherSeedHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"]},nationalQualification:{copaDoBrasil:{places:4,season:2028},copaDoNordeste:{places:2,season:2028},serieD:{places:2,excludeNationalSeries:["A","B","C","D"],season:2028}}}),
  getNationalPlaces:()=>({status:"subject-to-final-ranking-and-national-rules",places:{copaDoBrasil:4,copaDoNordeste:2,serieD:2}}),
  getCoverage:()=>"FPF-PE — REC e tabela detalhada do Turno Frevo 2027 publicados em 11/12/2026. Dez clubes, nove rodadas, 45 jogos; segunda fase 3º x 6º e 4º x 5º em ida e volta; semifinais em jogo único; final em ida e volta. Horários e estádios das fases eliminatórias não publicados permanecem sem preenchimento."
 });
}
