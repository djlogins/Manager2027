import { cearense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const COMPETITION_ID = "cearense-2027";
const CLUBS = new Map(cearense2027Clubs.map(club => [club.id, club]));
const ROUNDS = [
[["icasa","maranguape","2027-01-03","17:00","Arena Romeirão"],["ferroviario-ce","floresta","2027-01-05","19:30","Presidente Vargas"],["horizonte","ceara","2027-01-05","21:00","Domingão"],["fortaleza","itapipoca","2027-01-06","21:30","Presidente Vargas"],["maracana","iguatu","2027-01-06","19:30","Almir Dutra"]],
[["itapipoca","ferroviario-ce","2027-01-09","19:00","Perilão"],["floresta","fortaleza","2027-01-09","16:30","Presidente Vargas"],["maranguape","horizonte","2027-01-09","16:00","Moraisão"],["ceara","maracana","2027-01-10","18:00","Presidente Vargas"],["iguatu","icasa","2027-01-10","16:00","Morenão"]],
[["fortaleza","maranguape","2027-01-12","20:00","Presidente Vargas"],["ferroviario-ce","icasa","2027-01-13","19:30","Presidente Vargas"],["iguatu","ceara","2027-01-13","21:30","Morenão"],["maracana","itapipoca","2027-01-13","19:00","Almir Dutra"],["floresta","horizonte","2027-01-14","19:30","Presidente Vargas"]],
[["ceara","ferroviario-ce","2027-01-16","16:30","Presidente Vargas"],["maranguape","itapipoca","2027-01-16","19:00","Moraisão"],["floresta","maracana","2027-01-17","16:00","Presidente Vargas"],["horizonte","iguatu","2027-01-17","16:00","Domingão"],["icasa","fortaleza","2027-01-17","18:00","Arena Romeirão"]],
[["ceara","maranguape","2027-01-20","21:30","Presidente Vargas"],["maracana","ferroviario-ce","2027-01-20","19:30","Almir Dutra"],["itapipoca","floresta","2027-01-20","19:30","Perilão"],["icasa","horizonte","2027-01-20","19:30","Arena Romeirão"],["fortaleza","iguatu","2027-01-21","20:00","Presidente Vargas"]],
[["ceara","icasa","2027-01-23","16:30","Presidente Vargas"],["maranguape","floresta","2027-01-23","19:00","Moraisão"],["ferroviario-ce","fortaleza","2027-01-24","18:00","Presidente Vargas"],["iguatu","itapipoca","2027-01-24","17:00","Morenão"],["horizonte","maracana","2027-01-24","16:30","Domingão"]],
[["ferroviario-ce","maranguape","2027-01-30","17:00","Presidente Vargas"],["maracana","icasa","2027-01-30","16:00","Almir Dutra"],["fortaleza","ceara","2027-01-31","18:00","Arena Castelão"],["floresta","iguatu","2027-01-31","16:00","Presidente Vargas"],["itapipoca","horizonte","2027-01-31","16:00","Perilão"]],
[["fortaleza","maracana","2027-02-06","16:30","Presidente Vargas"],["icasa","itapipoca","2027-02-06","19:00","Arena Romeirão"],["ceara","floresta","2027-02-07","18:00","Presidente Vargas"],["maranguape","iguatu","2027-02-07","16:00","Moraisão"],["ferroviario-ce","horizonte","2027-02-08","19:30","Presidente Vargas"]],
[["floresta","icasa","2027-02-14","18:00","Presidente Vargas"],["iguatu","ferroviario-ce","2027-02-14","18:00","Morenão"],["horizonte","fortaleza","2027-02-14","18:00","Domingão"],["maracana","maranguape","2027-02-14","18:00","Almir Dutra"],["itapipoca","ceara","2027-02-14","18:00","Perilão"]]
];
const resultMap = results => new Map(results.map(result => [result.matchId, result]));
const hasScore = (map, match) => { const r=map.get(match.id); return Boolean(r && Number.isInteger(r.homeGoals) && Number.isInteger(r.awayGoals)); };
const emptyRow = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
function fixture(id,phase,round,home,away,date,year,extra={}) {
 return {id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:extra.dateSource??"official-detailed-table",...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),...(extra.allowPenalties?{allowPenalties:true}:{}),...(extra.leg?{leg:extra.leg}:{})};
}
function firstFixtures(year) {
 return ROUNDS.flatMap((games,ri)=>games.map(([home,away,date,time,venue],mi)=>fixture("cearense-2027-first-"+String(ri*5+mi+1).padStart(2,"0"),"first",ri+1,home,away,date,year,{time,venue})));
}
function headToHeadResult(aId,bId,matches,map){
 const match=matches.find(m=>(m.home===aId&&m.away===bId)||(m.home===bId&&m.away===aId));
 const result=match&&map.get(match.id);if(!result)return 0;
 const aGoals=match.home===aId?result.homeGoals:result.awayGoals;
 const bGoals=match.home===aId?result.awayGoals:result.homeGoals;
 return aGoals>bGoals?-1:aGoals<bGoals?1:0;
}
function standings(matches,map) {
 const rows=new Map(cearense2027Clubs.map(club=>[club.id,emptyRow(club)]));
 for(const m of matches){const r=map.get(m.id);if(!r||!Number.isInteger(r.homeGoals)||!Number.isInteger(r.awayGoals))continue;const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
 const ranked=[...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst}));
 return ranked.sort((a,b)=>{
  const primary=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards;
  if(primary)return primary;
  const tied=ranked.filter(r=>r.points===a.points&&r.wins===a.wins&&r.goalDifference===a.goalDifference&&r.goalsFor===a.goalsFor&&r.redCards===a.redCards&&r.yellowCards===a.yellowCards);
  if(tied.length===2){const direct=headToHeadResult(a.clubId,b.clubId,matches,map);if(direct)return direct;}
  return a.clubName.localeCompare(b.clubName,"pt-BR");
 });
}
function singleWinner(match,map){const r=map.get(match.id);if(!r)return null;if(r.homeGoals>r.awayGoals)return{winner:match.home,loser:match.away};if(r.awayGoals>r.homeGoals)return{winner:match.away,loser:match.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:match.home,loser:match.away,decidedBy:"penalties"}:{winner:match.away,loser:match.home,decidedBy:"penalties"};return null;}
function finalWinner(first,second,map){const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;const hg=a.homeGoals+b.awayGoals,ag=a.awayGoals+b.homeGoals;if(hg>ag)return{winner:first.home,loser:first.away,decidedBy:"aggregate-goals"};if(ag>hg)return{winner:first.away,loser:first.home,decidedBy:"aggregate-goals"};if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away,decidedBy:"penalties"}:{winner:second.away,loser:second.home,decidedBy:"penalties"};return null;}
const phaseState=(matches,map,done)=>!matches.length?"pending":matches.every(m=>hasScore(map,m))?(done?"completed":"awaiting-tiebreak"):matches.some(m=>hasScore(map,m))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));
function campaign(id,first,semis,map){const row=emptyRow(CLUBS.get(id));for(const m of [...first,...semis].filter(m=>(m.home===id||m.away===id)&&hasScore(map,m))){const r=map.get(m.id),home=m.home===id,gf=home?r.homeGoals:r.awayGoals,ga=home?r.awayGoals:r.homeGoals;row.played++;row.goalsFor+=gf;row.goalsAgainst+=ga;row.yellowCards+=Number(home?r.homeYellowCards??0:r.awayYellowCards??0);row.redCards+=Number(home?r.homeRedCards??0:r.awayRedCards??0);if(gf>ga){row.wins++;row.points+=3;}else if(gf<ga)row.losses++;else{row.draws++;row.points++;}}row.goalDifference=row.goalsFor-row.goalsAgainst;return row;}
function compareCampaign(a,b,first,semis,map){const x=campaign(a,first,semis,map),y=campaign(b,first,semis,map);return y.points-x.points||y.wins-x.wins||y.goalDifference-x.goalDifference||y.goalsFor-x.goalsFor||x.redCards-y.redCards||x.yellowCards-y.yellowCards||headToHeadResult(a,b,first,map)||x.clubName.localeCompare(y.clubName,"pt-BR");}
function orderedPair(a,b,first,semis,map){return compareCampaign(a,b,first,semis,map)<=0?[a,b]:[b,a];}
export function createCearenseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults(),mapResults=()=>resultMap(getResults());
 function getProgress(){
  const map=mapResults(),table=standings(first,map),firstDone=first.every(m=>hasScore(map,m)),qualified=firstDone?table.slice(0,4).map(r=>r.clubId):[],relegated=firstDone?table.slice(-2).map(r=>r.clubId):[];
  const semis=firstDone?[fixture("cearense-2027-semi-01","semifinal",10,qualified[0],qualified[3],"2027-02-21",seasonYear,{dateSource:"official-date-only",allowPenalties:true}),fixture("cearense-2027-semi-02","semifinal",10,qualified[1],qualified[2],"2027-02-21",seasonYear,{dateSource:"official-date-only",allowPenalties:true})]:[];
  const semiResults=semis.map(m=>singleWinner(m,map)),semisDone=semis.length===2&&semiResults.every(Boolean),losers=semisDone?semiResults.map(r=>r.loser):[],winners=semisDone?semiResults.map(r=>r.winner):[];
  const third=semisDone?[fixture("cearense-2027-third-place","third-place",11,...orderedPair(losers[0],losers[1],first,semis,map),"2027-02-28",seasonYear,{dateSource:"official-date-only",allowPenalties:true})]:[];
  const pair=semisDone?orderedPair(winners[0],winners[1],first,semis,map):null;
  const final=pair?[fixture("cearense-2027-final-01","final",12,pair[1],pair[0],"2027-02-28",seasonYear,{dateSource:"official-date-only",leg:1}),fixture("cearense-2027-final-02","final",13,pair[0],pair[1],"2027-03-07",seasonYear,{dateSource:"official-date-only",leg:2,allowPenalties:true})]:[];
  const thirdResult=third.length?singleWinner(third[0],map):null,finalResult=final.length===2?finalWinner(final[0],final[1],map):null,fourthPlace=thirdResult?.loser??null;
  const finalRanking=finalResult&&thirdResult?[finalResult.winner,finalResult.loser,thirdResult.winner,fourthPlace,...table.slice(4).map(r=>r.clubId)]:null;
  const interiorChampion=finalRanking?.map(id=>CLUBS.get(id)).find(club=>club&&club.city!=="Fortaleza")?.id??null;
  const phases=[
   {id:"first",name:"1ª fase — turno único",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"Dez clubes em grupo único, nove rodadas e 45 jogos. Os quatro primeiros avançam; os dois últimos são rebaixados."},
   {id:"semifinal",name:"Semifinais — jogo único",state:phaseState(semis,map,semisDone),matches:withResults(semis,map),note:"1º x 4º e 2º x 3º, com mando dos dois melhores. Empate decidido nos pênaltis."},
   {id:"third-place",name:"Disputa do terceiro lugar — jogo único",state:phaseState(third,map,Boolean(thirdResult)),matches:withResults(third,map),note:"Os derrotados das semifinais disputam o terceiro lugar em partida única, com mando do clube de melhor campanha acumulada."},
   {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(finalResult)),matches:withResults(final,map),note:"Os vencedores das semifinais decidem o título em dois jogos; a volta é na casa do clube de melhor campanha acumulada. Empate no agregado vai aos pênaltis."}
  ];
  return{phases,firstPhaseComplete:firstDone,qualified,relegated,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,thirdPlace:thirdResult?.winner??null,fourthPlace,finalRanking,interiorChampion,competitionComplete:Boolean(finalResult&&thirdResult),firstPhaseStandings:table,semifinalWinners:winners,semifinalLosers:losers,finalRankingTable:finalRanking?.map((clubId,index)=>({clubId,position:index+1}))??null};
 }
 const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(matchId,input){
  const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return{ok:false,reason:"match-not-available"};
  const map=mapResults(),current=map.get(matchId);
  if(current){const dependent=match.phase==="first"?["semifinal","third-place","final"]:match.phase==="semifinal"?["third-place","final"]:match.phase==="final"?["final"]:[];if(getAvailableMatches().some(m=>dependent.includes(m.phase)&&m.id!==matchId&&map.has(m.id)))return{ok:false,reason:"dependent-results-exist"};}
  const hasPens=input?.homePenalties!==undefined||input?.awayPenalties!==undefined;
  if(hasPens){
   if(match.phase==="final"){
    if(match.leg!==2)return{ok:false,reason:"penalties-only-in-final-return-leg"};
    const firstLeg=map.get("cearense-2027-final-01".replaceAll("2027",String(seasonYear)));
    if(!firstLeg||firstLeg.homeGoals+input.awayGoals!==firstLeg.awayGoals+input.homeGoals)return{ok:false,reason:"aggregate-not-tied"};
   }else if(input.homeGoals!==input.awayGoals)return{ok:false,reason:"penalties-require-draw"};
  }else if(match.phase==="final"&&match.leg===2){
   const firstLeg=map.get("cearense-2027-final-01".replaceAll("2027",String(seasonYear)));
   if(firstLeg&&firstLeg.homeGoals+input.awayGoals===firstLeg.awayGoals+input.homeGoals)return{ok:false,reason:"aggregate-tied-requires-penalties"};
  }
  return engine.record(match,input);
 }
 return Object.freeze({
  getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
  getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:cearense2027Clubs.map(c=>c.id)}],
  getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
  getStatistics:()=>({matches:50,firstPhaseMatches:45,semiFinalMatches:2,thirdPlaceMatches:1,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,50-getResults().length),clubs:10}),
  getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:4,relegated:2,homeMatches:{topFiveFcfRanking:5,remainingFive:4}},semiFinal:{type:"single-match",pairings:"1º x 4º; 2º x 3º",higherSeedHome:true,aggregateTie:"penalties"},thirdPlace:{type:"single-match",higherCampaignHome:true,tie:"penalties"},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},relegation:{places:2,destination:"cearense-serie-b-2028"},tiebreakers:["wins","goalDifference","goalsFor","redCards","yellowCards","headToHead","draw"]}),
  getNationalPlaces:()=>{const p=getProgress();return p.competitionComplete?{status:"provisional-awaiting-national-status",places:{copaDoBrasil2028:{clubs:p.finalRanking.slice(0,3),required:3,status:"determined-by-state-ranking"},brasileiraoSerieD2028:{clubs:p.finalRanking.slice(0,3),required:3,status:"provisional-awaiting-national-series-status",eligibility:"Excluir clubes com vaga assegurada nas Séries A, B, C ou D de 2028."},copaDoBrasilFourth2028:{competition:"Taça Fares Lopes 2027",fallback:"4º colocado do Cearense se a Taça não ocorrer ou não atingir o quórum mínimo da CBF."}}}:{status:"awaiting-final-ranking",places:{}};},
  getCoverage:()=>"FCF — REC do Cearense Série A 2027 e tabela detalhada publicada em 16/12/2026. A estreia Icasa x Maranguape foi antecipada para 03/01 pela IMT 01CSA/27. Os 45 jogos da primeira fase preservam datas, horários e estádios divulgados; as datas das fases finais são oficiais, mas horários e estádios ainda não constam na tabela consultada."
 });
}
