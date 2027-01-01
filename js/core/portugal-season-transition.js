import { clubs as clubCatalog } from "../data/clubs.js";
import { portugalPrimeiraLigaClubs2026_27, portugalSegundaLigaClubs2026_27, portugalCupEligibleClubs2026_27 } from "../data/portugal-leagues-2026-27.js";
const IDS=Object.freeze({first:"portugal-liga-1-2026-27",second:"portugal-liga-2-2026-27",cup:"portugal-taca-de-portugal-2026-27",playoff:"portugal-promotion-playoff-2026-27"});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
const ids=values=>(values??[]).map(item=>typeof item==="string"?item:item?.id).filter(Boolean);
function snapshot(state,year,id){const value=state?.seasons?.[String(year)]?.competitions?.[id];return value?.progressSnapshot??value??null;}
function objects(values){const byId=new Map(clubCatalog.map(club=>[club.id,club]));return ids(values).map(id=>byId.get(id)).filter(Boolean).map(club=>({...club}));}
function eligibleRanking(ranking,teams){const byId=new Map(teams.map(team=>[team.id,team]));return (ranking??[]).filter(id=>byId.get(id)?.promotionEligible!==false&&!byId.get(id)?.reserveTeam);}
function base(){return {portugalPrimeiraLiga:portugalPrimeiraLigaClubs2026_27.map(c=>({...c})),portugalSegundaLiga:portugalSegundaLigaClubs2026_27.map(c=>({...c})),portugalCup:portugalCupEligibleClubs2026_27.map(c=>({...c}))};}
export function getPortugalPlayoffParticipants(state,seasonYear,competitionId=null){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 const first=snapshot(state,seasonYear,IDS.first),second=snapshot(state,seasonYear,IDS.second),cup=snapshot(state,seasonYear,IDS.cup),result={};
 if(cup?.competitionComplete&&cup.champion)result.portugalCupWinner=cup.champion;
 if(first?.competitionComplete&&second?.competitionComplete&&Array.isArray(first.finalRanking)&&Array.isArray(second.finalRanking)){
  const previous=state?.seasonParticipants?.[String(seasonYear)]??(seasonYear===2027?base():null);
  const secondTeams=previous?.portugalSegundaLiga??portugalSegundaLigaClubs2026_27;
  const candidate=eligibleRanking(second.finalRanking,secondTeams)[2],incumbent=first.finalRanking[15];
  if(candidate&&incumbent)result.portugalPromotionPlayoff=[candidate,incumbent];
 }
 return Object.keys(result).length?result:null;
}
export function getPortugalSeasonParticipants(state,seasonYear){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 const stored=state?.seasonParticipants?.[String(seasonYear)];
 if(stored&&["portugalPrimeiraLiga","portugalSegundaLiga"].every(key=>Array.isArray(stored[key]))){
  return {...stored,portugalCup:stored.portugalCup??[...stored.portugalPrimeiraLiga,...stored.portugalSegundaLiga.filter(c=>c.cupEligible!==false&&!c.reserveTeam)]};
 }
 if(seasonYear===2027)return base();
 const previous=seasonYear-1,first=snapshot(state,previous,IDS.first),second=snapshot(state,previous,IDS.second),playoff=snapshot(state,previous,IDS.playoff);
 if(!first?.competitionComplete||!second?.competitionComplete||!Array.isArray(first.finalRanking)||!Array.isArray(second.finalRanking)||!playoff?.competitionComplete)return null;
 const prior=state?.seasonParticipants?.[String(previous)]??(previous===2027?base():null);if(!prior)return null;
 const priorFirst=ids(prior.portugalPrimeiraLiga),priorSecond=ids(prior.portugalSegundaLiga),secondTeams=prior.portugalSegundaLiga??portugalSegundaLigaClubs2026_27;
 const eligible=eligibleRanking(second.finalRanking,secondTeams),direct=eligible.slice(0,2),challenger=eligible[2],winner=playoff.champion,loser=playoff.runnerUp;
 if(direct.length!==2||!challenger||!winner||!loser)return null;
 const firstBottom=first.finalRanking.slice(-2),firstSixteenth=first.finalRanking[15];
 const firstRelegated=unique([...firstBottom,...(winner===challenger?[firstSixteenth]:[])]);
 const secondPromoted=unique([...direct,...(winner===challenger?[challenger]:[])]);
 const nextFirst=unique([...priorFirst.filter(id=>!firstRelegated.includes(id)),...secondPromoted]);
 const nextSecond=unique([...priorSecond.filter(id=>!direct.includes(id)&&!(winner===challenger&&id===challenger)),...firstBottom,...(winner===challenger?[firstSixteenth]:[])]);
 const portugalPrimeiraLiga=objects(nextFirst).map(club=>({...club,competitionIds:[IDS.first,IDS.cup],reserveTeam:false,cupEligible:true,promotionEligible:true}));
 const portugalSegundaLiga=objects(nextSecond).map(club=>{const reserve=["benfica-b","porto-b","sporting-cp-b"].includes(club.id);return {...club,competitionIds:reserve?[IDS.second]:[IDS.second,IDS.cup],reserveTeam:reserve,cupEligible:!reserve,promotionEligible:!reserve};});
 const portugalCup=[...portugalPrimeiraLiga,...portugalSegundaLiga.filter(c=>c.cupEligible&&!c.reserveTeam)];
 if(portugalPrimeiraLiga.length!==18||portugalSegundaLiga.length!==18||portugalCup.length!==33||new Set([...nextFirst,...nextSecond]).size!==36)return null;
 return {seasonYear,status:"complete",portugalPrimeiraLiga,portugalSegundaLiga,portugalCup,transition:{fromSeason:previous,firstDivisionRelegated:firstRelegated,secondDivisionPromoted:secondPromoted,secondDivisionRelegated:[],playoffWinner:winner,playoffLoser:loser}};
}
