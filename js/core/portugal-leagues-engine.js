import { createNationalLeagueEngine } from "./national-league-engine.js";
import { getCompetitionRules } from "../data/competition-rules.js";
import { portugalPrimeiraLigaClubs2026_27, portugalSegundaLigaClubs2026_27 } from "../data/portugal-leagues-2026-27.js";
const IDS=Object.freeze({first:"portugal-liga-1-2026-27",second:"portugal-liga-2-2026-27"});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
const ids=values=>(values??[]).map(item=>typeof item==="string"?item:item?.id).filter(Boolean);
function shiftYear(value,year){return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)?String(year)+value.slice(4):value;}
function eligibleRanking(ranking,teams){const byId=new Map(teams.map(team=>[team.id,team]));return ranking.filter(id=>byId.get(id)?.promotionEligible!==false&&!byId.get(id)?.reserveTeam);}
export function createPortugalLeagueSeasonEngine({competition,competitionId,seasonYear=2027,teams,savedResults=[],participants={}}={}){
 const item=competition??{id:competitionId,name:competitionId,startDate:"2026-08-09",endDate:"2027-05-16",gameCalendar:{},participantCount:18};
 const id=competitionId??item.id;if(!Object.values(IDS).includes(id))throw new TypeError("Liga portuguesa inválida.");
 const clubs=teams??(id===IDS.first?(participants.portugalPrimeiraLiga??portugalPrimeiraLigaClubs2026_27):(participants.portugalSegundaLiga??portugalSegundaLigaClubs2026_27));
 const league=createNationalLeagueEngine({competitionId:id,seasonYear,teams:clubs,startDate:shiftYear(item.startDate,seasonYear-1),calendar:{roundIntervals:Array(33).fill(7),minRestDays:3,...(item.gameCalendar??{})},savedResults,relegationPlaces:id===IDS.first?2:0,tiebreakers:getCompetitionRules(id)?.tiebreakers??null});
 const getFixtures=()=>league.getFixtures();
 const getResults=()=>league.getResults();
 const getProgress=()=>{
  const base=league.getProgress(),ranking=base.finalRanking??[];
  if(id===IDS.second){
   const eligible=eligibleRanking(ranking,clubs),promoted=eligible.slice(0,2),candidate=eligible[2]??null;
   return {...base,promoted,relegated:[],promotionPlayoffCandidate:candidate,promotionPlaces:promoted.length,customRelegationPolicy:"none"};
  }
  return {...base,relegated:base.relegated??[],promotionPlayoffCandidate:ranking[15]??null,awaitingPromotionPlayoff:base.competitionComplete};
 };
 const recordMatchResult=(matchId,input)=>{
  if(league.getFixtures().some(match=>match.id===matchId))return league.recordMatchResult(matchId,input);
  return {ok:false,reason:"match-not-available"};
 };
 const getNationalPlaces=()=>{
  if(id!==IDS.first)return {status:"not-applicable",places:{}};
  const progress=league.getProgress(),ranking=progress.competitionComplete?(progress.finalRanking??[]):[],cupWinner=participants.portugalCupWinner??null;
  if(!progress.competitionComplete)return {status:"awaiting-season-completion",accessList:"UEFA 2027/28",associationRank:6,places:{}};
  if(!cupWinner)return {status:"awaiting-taca-de-portugal-winner",accessList:"UEFA 2027/28",associationRank:6,places:{championsLeagueLeaguePhase:{clubs:ranking.slice(0,2),required:2,status:"provisional"},championsLeagueQualifying:{clubs:ranking.slice(2,3),required:1,status:"provisional",round:"third-qualifying-round"},europaLeagueLeaguePhase:{clubs:[],required:1,status:"awaiting-cup-winner"},europaLeagueQualifying:{clubs:ranking.slice(3,4),required:1,status:"provisional",round:"second-qualifying-round"},conferenceLeagueQualifying:{clubs:ranking.slice(4,5),required:1,status:"provisional",round:"second-qualifying-round"}}};
  const cupPosition=ranking.indexOf(cupWinner)+1;
  let europaPhase=[],europaQualifying=[],conference=[];
  if(cupPosition>=1&&cupPosition<=4){europaPhase=ranking.slice(3,4);europaQualifying=ranking.slice(4,5);conference=ranking.slice(5,6);}
  else if(cupPosition===5){europaPhase=[cupWinner];europaQualifying=ranking.slice(3,4);conference=ranking.slice(5,6);}
  else if(cupPosition===6){europaPhase=[cupWinner];europaQualifying=ranking.slice(3,4);conference=ranking.slice(4,5);}
  else{europaPhase=[cupWinner];europaQualifying=ranking.slice(3,4);conference=ranking.slice(4,5);}
  return {status:"qualified",accessList:"UEFA 2027/28",associationRank:6,cupWinner,cupWinnerLeaguePosition:cupPosition||null,places:{
   championsLeagueLeaguePhase:{clubs:ranking.slice(0,2),required:2,status:"qualified",source:"1º e 2º da Primeira Liga — fase de liga da Champions League."},
   championsLeagueQualifying:{clubs:ranking.slice(2,3),required:1,status:"qualified",round:"third-qualifying-round",source:"3º da Primeira Liga — terceira pré-eliminatória da Champions League."},
   europaLeagueLeaguePhase:{clubs:unique(europaPhase),required:1,status:"qualified",source:"Vencedor da Taça de Portugal ou vaga redistribuída à classificação."},
   europaLeagueQualifying:{clubs:unique(europaQualifying),required:1,status:"qualified",round:"second-qualifying-round",source:"2ª pré-eliminatória da Europa League."},
   conferenceLeagueQualifying:{clubs:unique(conference),required:1,status:"qualified",round:"second-qualifying-round",source:"2ª pré-eliminatória da Conference League."}
  }};
 };
 return Object.freeze({getFixtures,getAvailableMatches:()=>getFixtures().map(match=>({...match,status:getResults().some(result=>result.matchId===match.id)?"played":"scheduled"})),getResults,getProgress,recordMatchResult,getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:()=>({totalMatches:getFixtures().length,matchesPlayed:getProgress().matchesPlayed}),getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:clubs.map(club=>club.id)}],getRules:()=>getCompetitionRules(id),getNationalPlaces});
}
