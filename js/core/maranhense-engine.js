import { maranhense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const ID="maranhense-2027", CLUBS=new Map(maranhense2027Clubs.map(c=>[c.id,c]));
const R=[
[["iape","sampaio-correa-ma","2027-01-09","16:00","Castelão"],["imperatriz","lago-verde","2027-01-09","19:30","Frei Epifânio"],["maranhao","luminense","2027-01-10","16:00","Castelão"],["moto-club","araioses","2027-01-10","16:00","Nhozinho Santos"]],
[["iape","moto-club","2027-01-16","16:00","Nhozinho Santos"],["lago-verde","maranhao","2027-01-16","18:00","Coqueirão"],["sampaio-correa-ma","araioses","2027-01-17","16:00","Castelão"],["luminense","imperatriz","2027-01-17","16:00","Dário Santos"]],
[["maranhao","imperatriz","2027-01-20","19:30","Castelão"],["sampaio-correa-ma","lago-verde","2027-01-20","19:30","Nhozinho Santos"],["luminense","moto-club","2027-01-20","19:30","Dário Santos"],["araioses","iape","2027-01-21","19:30","Nhozinho Santos"]],
[["imperatriz","sampaio-correa-ma","2027-01-23","19:30","Frei Epifânio"],["moto-club","maranhao","2027-01-23","16:00","Nhozinho Santos"],["iape","luminense","2027-01-24","16:00","Nhozinho Santos"],["araioses","lago-verde","2027-01-24","16:00","Castelão"]],
[["imperatriz","moto-club","2027-01-30","19:30","Frei Epifânio"],["luminense","araioses","2027-01-30","16:00","Dário Santos"],["lago-verde","iape","2027-01-31","18:00","Coqueirão"],["maranhao","sampaio-correa-ma","2027-01-31","16:00","Castelão"]],
[["iape","imperatriz","2027-02-10","19:30","Nhozinho Santos"],["sampaio-correa-ma","luminense","2027-02-10","19:30","Castelão"],["moto-club","lago-verde","2027-02-11","19:30","Nhozinho Santos"],["araioses","maranhao","2027-02-11","19:30","Castelão"]],
[["maranhao","iape","2027-02-14","16:00","Nhozinho Santos"],["sampaio-correa-ma","moto-club","2027-02-14","16:00","Castelão"],["lago-verde","luminense","2027-02-14","16:00","Coqueirão"],["imperatriz","araioses","2027-02-14","16:00","Frei Epifânio"]]
];
const mapOf=rs=>new Map(rs.map(r=>[r.matchId,r]));
const scored=(m,r)=>Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));
const row=c=>({clubId:c.id,clubName:c.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
function fixture(id,phase,round,home,away,date,year,x={}){return{id:id.replaceAll("2027",String(year)),competitionId:ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:x.dateSource??"official-detailed-table",...(x.time?{time:x.time}:{}),...(x.venue?{venue:x.venue}:{}),...(x.leg?{leg:x.leg}:{}),...(x.allowPenalties?{allowPenalties:true}:{})};}
function firstFixtures(year){return R.flatMap((games,ri)=>games.map((g,mi)=>fixture("maranhense-2027-first-"+String(ri*4+mi+1).padStart(2,"0"),"first",ri+1,g[0],g[1],g[2],year,{time:g[3],venue:g[4]})));}
function cmp(a,b){return b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");}
function table(matches,map){const rows=new Map(maranhense2027Clubs.map(c=>[c.id,row(c)]));for(const m of matches){const r=map.get(m.id);if(!scored(m,r))continue;const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}return[...rows.values()].map(x=>({...x,goalDifference:x.goalsFor-x.goalsAgainst})).sort(cmp);}
function points(m,r,id){const home=m.home===id,gf=home?r.homeGoals:r.awayGoals,ga=home?r.awayGoals:r.homeGoals;return gf>ga?3:gf<ga?0:1;}
function winner(a,b,map){const x=map.get(a.id),y=map.get(b.id);if(!x||!y)return null;const ids=[a.home,a.away],pts=ids.map(id=>points(a,x,id)+points(b,y,id));if(pts[0]!==pts[1])return pts[0]>pts[1]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};const gd=ids.map(id=>(a.home===id?x.homeGoals-x.awayGoals:x.awayGoals-x.homeGoals)+(b.home===id?y.homeGoals-y.awayGoals:y.awayGoals-y.homeGoals));if(gd[0]!==gd[1])return gd[0]>gd[1]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};if(Number.isInteger(y.homePenalties)&&Number.isInteger(y.awayPenalties)&&y.homePenalties!==y.awayPenalties)return y.homePenalties>y.awayPenalties?{winner:b.home,loser:b.away}:{winner:b.away,loser:b.home};return null;}
const state=(ms,map,done)=>!ms.length?"pending":ms.every(m=>scored(m,map.get(m.id)))?(done?"completed":"awaiting-tiebreak"):ms.some(m=>scored(m,map.get(m.id)))?"in-progress":"scheduled";
const results=(ms,map)=>ms.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));
function legs(prefix,phase,round,awayFirst,homeSecond,year,dates){return[fixture(prefix+"-01",phase,round,awayFirst,homeSecond,dates[0],year,{leg:1,dateSource:"official-date-window"}),fixture(prefix+"-02",phase,round,homeSecond,awayFirst,dates[1],year,{leg:2,allowPenalties:true,dateSource:"official-date-window"})];}
export function createMaranhenseSeasonEngine({seasonYear=2027,savedResults=[]}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults(),mapResults=()=>mapOf(getResults());
 function getProgress(){
  const map=mapResults(),standings=table(first,map),done=first.every(m=>scored(m,map.get(m.id)));
  const semi=done?[...legs("maranhense-2027-semi-1","semifinal",8,standings[3].clubId,standings[0].clubId,seasonYear,["2027-02-20","2027-02-27"]),...legs("maranhense-2027-semi-2","semifinal",8,standings[2].clubId,standings[1].clubId,seasonYear,["2027-02-21","2027-02-28"])]:[];
  const sr=semi.length?[winner(semi[0],semi[1],map),winner(semi[2],semi[3],map)]:[],sd=semi.length===4&&sr.every(Boolean),losers=sd?sr.map(x=>x.loser):[],winners=sd?sr.map(x=>x.winner):[];
  const ordered=sd?[...winners].sort((a,b)=>cmp(standings.find(x=>x.clubId===a),standings.find(x=>x.clubId===b))):[];
  const final=sd?legs("maranhense-2027-final","final",9,ordered[1],ordered[0],seasonYear,["2027-03-06","2027-03-13"]):[];
  const fr=final.length===2?winner(final[0],final[1],map):null;
  const third=sd?[...losers].sort((a,b)=>cmp(standings.find(x=>x.clubId===a),standings.find(x=>x.clubId===b)))[0]:null;
  const fourth=sd?losers.find(id=>id!==third):null;
  const ranking=fr?[fr.winner,fr.loser,third,fourth,...standings.slice(4).map(x=>x.clubId)]:null;
  const phases=[
   {id:"first",name:"1ª fase — turno único",state:state(first,map,done),matches:results(first,map),note:"Oito clubes em grupo único; cada equipe enfrenta as outras sete uma vez. Os quatro primeiros avançam."},
   {id:"semifinal",name:"Semifinais — ida e volta",state:state(semi,map,sd),matches:results(semi,map),note:"1º x 4º e 2º x 3º; os dois primeiros decidem a volta em casa. Empate em pontos e saldo leva aos pênaltis."},
   {id:"final",name:"Final — ida e volta",state:state(final,map,Boolean(fr)),matches:results(final,map),note:"Decisão em dois jogos; o clube de melhor campanha recebe o segundo jogo. Empate em pontos e saldo leva aos pênaltis."}
  ];
  return{phases,firstPhaseComplete:done,qualified:done?standings.slice(0,4).map(x=>x.clubId):[],relegated:done?[standings[7].clubId]:[],champion:fr?.winner??null,runnerUp:fr?.loser??null,thirdPlace:third,fourthPlace:fourth,firstPhaseStandings:standings,finalRanking:ranking,finalRankingTable:ranking?.map((clubId,i)=>({clubId,position:i+1}))??null,competitionComplete:Boolean(fr)};
 }
 const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(matchId,input){
  const m=getAvailableMatches().find(x=>x.id===matchId);if(!m)return{ok:false,reason:"match-not-available"};
  const map=mapResults(),pens=Number.isInteger(input?.homePenalties)&&Number.isInteger(input?.awayPenalties);
  if(m.phase==="first"&&pens)return{ok:false,reason:"penalties-not-allowed"};
  if(m.phase!=="first"){
   if(m.leg===1&&pens)return{ok:false,reason:"penalties-only-in-return-leg"};
   if(m.leg===2){const firstId=m.id.replace(/-02$/,"-01"),firstResult=map.get(firstId);if(!firstResult)return{ok:false,reason:"first-leg-not-played"};const firstMatch=getAvailableMatches().find(x=>x.id===firstId),ids=[firstMatch.home,firstMatch.away],pts=ids.map(id=>points(firstMatch,firstResult,id)+points(m,input,id)),gd=ids.map(id=>(firstMatch.home===id?firstResult.homeGoals-firstResult.awayGoals:firstResult.awayGoals-firstResult.homeGoals)+(m.home===id?input.homeGoals-input.awayGoals:input.awayGoals-input.homeGoals)),tied=pts[0]===pts[1]&&gd[0]===gd[1];if(tied&&!pens)return{ok:false,reason:"aggregate-tie-requires-penalties"};if(!tied&&pens)return{ok:false,reason:"penalties-not-required"};}
  }
  return engine.record(m,input);
 }
 return Object.freeze({
  getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
  getGroups:()=>[{id:"A",name:"Grupo único",clubIds:maranhense2027Clubs.map(c=>c.id)}],
  getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
  getStatistics:()=>({matches:34,firstPhaseMatches:28,semiFinalMatches:4,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,34-getResults().length),clubs:8}),
  getRules:()=>({firstPhase:{type:"single-round-robin",clubs:8,rounds:7,matches:28,qualifiers:4},semiFinals:{type:"two-legs",pairings:["1º x 4º","2º x 3º"],tiebreakers:["points","aggregateGoalDifference","penalties"]},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"]},relegation:{places:1,direct:"8º colocado da primeira fase"},tiebreakers:["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"]}),
  getNationalPlaces:()=>({status:"awaiting-cbf-technical-criteria",places:{copaDoBrasil2028:["champion","runnerUp"],serieD2028:["champion","runnerUp","thirdPlace"]},note:"Vagas nacionais conforme o REC da FMF; elegibilidade, divisão nacional e redistribuição dependem dos critérios da CBF."}),
  getCoverage:()=>"FMF — REC e tabela-base publicados em 19/11/2026. Primeira fase com 28 jogos, sete rodadas e tabela detalhada preservada; semifinais em 20/21 e 27/28 de fevereiro e final em 6/7 e 13 de março. Araioses mantido conforme os documentos oficiais; fontes jornalísticas também mencionam Olímpia."
 });
}
