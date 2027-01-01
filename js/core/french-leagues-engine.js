import { createNationalLeagueEngine } from "./national-league-engine.js";
import { createFrenchPromotionPlayoffEngine } from "./french-promotion-playoff-engine.js";
import { getCompetitionRules } from "../data/competition-rules.js";

const IDS=Object.freeze({ligue1:"france-ligue-1-2026-27",ligue2:"france-ligue-2-2026-27",ligue3:"france-ligue-3-2026-27"});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
function shiftYear(value,year){return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)?String(year)+value.slice(4):value;}
function playedResults(engine){return engine.getResults();}
function resultWinner(progress){return progress?.competitionComplete?progress.champion:null;}

export function createFrenchLeagueSeasonEngine({competition,competitionId,seasonYear=2027,teams,savedResults=[],participants={}}={}){
 const item=competition??{id:competitionId,startDate:seasonYear+"-08-01",gameCalendar:{},relegationPlaces:0,participantCount:18};
 const id=competitionId??item.id;
 if(!Object.values(IDS).includes(id))throw new TypeError("Liga francesa inválida.");
 const league=createNationalLeagueEngine({competitionId:id,seasonYear,teams,startDate:shiftYear(item.startDate,seasonYear-1),calendar:item.gameCalendar??{},savedResults,relegationPlaces:item.relegationPlaces??0,tiebreakers:getCompetitionRules(id)?.tiebreakers??null});
 let internal=null,barrage=null;
 function ensurePlayoffs(){
  const base=league.getProgress();
  if(!base.competitionComplete)return {base,internal:null,barrage:null};
  const ranking=base.finalRanking??[];
  if(id===IDS.ligue3&&!internal&&ranking.length===18)internal=createFrenchPromotionPlayoffEngine({competitionId:id,seasonYear,kind:"ligue3-internal",participants:ranking.slice(2,6),savedResults});
  if(id===IDS.ligue2&&!internal&&ranking.length===18)internal=createFrenchPromotionPlayoffEngine({competitionId:id,seasonYear,kind:"ligue2-internal",participants:ranking.slice(2,5),savedResults});
  const barrageChallenger=id===IDS.ligue2?participants.franceLigue3PromotionWinner:id===IDS.ligue1?participants.franceLigue2PromotionWinner:null;
  const barrageParticipants=barrageChallenger&&ranking[15]?[barrageChallenger,ranking[15]]:null;
  if(barrageParticipants?.length===2&&!barrage)barrage=createFrenchPromotionPlayoffEngine({competitionId:id,seasonYear,kind:id===IDS.ligue2?"ligue3-ligue2-barrage":"ligue2-ligue1-barrage",participants:barrageParticipants,savedResults});
  return {base,internal,barrage,barrageParticipants};
 }
 function fixtures(){
  const p=ensurePlayoffs();
  return [...league.getFixtures(),...(p.internal?.getFixtures()??[]),...(p.barrage?.getFixtures()??[])];
 }
 function progress(){
  const p=ensurePlayoffs(),base=p.base;
  if(!base.competitionComplete)return {...base,phases:[{id:"league",name:item.name+" — pontos corridos",state:base.matchesPlayed?"in-progress":"scheduled"}]};
  const internalProgress=p.internal?.getProgress()??null,barrageProgress=p.barrage?.getProgress()??null;
  const internalRequired=id===IDS.ligue2||id===IDS.ligue3;
  const barrageRequired=id===IDS.ligue2||id===IDS.ligue1;
  const internalComplete=!internalRequired||internalProgress?.competitionComplete===true;
  const barrageComplete=!barrageRequired||barrageProgress?.competitionComplete===true;
  const complete=internalComplete&&barrageComplete;
  const ranking=base.finalRanking??[];
  const promoted=id===IDS.ligue2?ranking.slice(0,2):id===IDS.ligue3?ranking.slice(0,2):[];
  const relegated=id===IDS.ligue1||id===IDS.ligue2?ranking.slice(-2):[];
  if(barrageProgress?.competitionComplete&&barrageProgress.champion===p.barrageParticipants?.[0])relegated.push(p.barrageParticipants[1]);
  const phases=[{id:"league",name:item.name+" — pontos corridos",state:"completed",matches:league.getFixtures()}];
  if(internalProgress)phases.push(...internalProgress.phases);
  if(barrageProgress)phases.push(...barrageProgress.phases);
  const matchesPlayed=league.getResults().length+(p.internal?.getProgress().matchesPlayed??0)+(p.barrage?.getProgress().matchesPlayed??0);
  const totalMatches=league.getFixtures().length+(p.internal?.getFixtures().length??0)+(p.barrage?.getFixtures().length??0);
  return {...base,totalMatches,matchesPlayed,competitionComplete:complete,promoted:unique(promoted),relegated:unique(relegated),
   promotionPlayoffCandidates:id===IDS.ligue2?ranking.slice(2,5):id===IDS.ligue3?ranking.slice(2,6):[],
   relegationPlayoffCandidate:id===IDS.ligue1||id===IDS.ligue2?ranking[15]??null:null,
   promotionPlayoffWinner:internalProgress?.champion??null,promotionPlayoffRunnerUp:internalProgress?.runnerUp??null,
   promotionBarrageWinner:barrageProgress?.champion??null,promotionBarrageLoser:barrageProgress?.runnerUp??null,promotionBarrageParticipants:p.barrageParticipants??null,
   phases,awaitingPromotionBarrage:barrageRequired&&!p.barrage};
 }
 function recordMatchResult(matchId,input){
  if(league.getFixtures().some(match=>match.id===matchId))return league.recordMatchResult(matchId,input);
  const p=ensurePlayoffs();
  if(p.internal?.getFixtures().some(match=>match.id===matchId))return p.internal.recordMatchResult(matchId,input);
  if(p.barrage?.getFixtures().some(match=>match.id===matchId))return p.barrage.recordMatchResult(matchId,input);
  return {ok:false,reason:"match-not-available"};
 }
 function getNationalPlaces(){
  if(id!==IDS.ligue1)return {status:"not-applicable",places:{}};
  const base=league.getProgress(),ranking=base.competitionComplete?(base.finalRanking??[]):[];
  const cupWinner=participants.franceCupWinner??null;
  if(!base.competitionComplete)return {status:"awaiting-season-completion",accessList:"UEFA 2027/28",associationRank:5,places:{}};
  if(!cupWinner)return {status:"awaiting-coupe-de-france-winner",accessList:"UEFA 2027/28",associationRank:5,places:{championsLeagueLeaguePhase:{clubs:ranking.slice(0,3),required:3,status:"provisional"},championsLeagueQualifying:{clubs:ranking.slice(3,4),required:1,status:"provisional"},europaLeagueLeaguePhase:{clubs:ranking.slice(4,5),required:2,status:"awaiting-cup-winner"},conferenceLeagueQualifying:{clubs:ranking.slice(5,6),required:1,status:"awaiting-cup-winner"}}};
  const cupPosition=ranking.indexOf(cupWinner)+1;
  const europa=cupPosition>=1&&cupPosition<=6?unique([ranking[4],ranking[5]]):unique([ranking[4],cupWinner]);
  const conferencePosition=cupPosition>=1&&cupPosition<=6?7:cupPosition===7?8:6;
  const conference=ranking[conferencePosition-1]?[ranking[conferencePosition-1]]:[];
  return {status:"qualified",accessList:"UEFA 2027/28",associationRank:5,places:{
   championsLeagueLeaguePhase:{clubs:ranking.slice(0,3),required:3,status:"qualified",source:"1º ao 3º da Ligue 1 — fase de liga da Champions League."},
   championsLeagueQualifying:{clubs:ranking.slice(3,4),required:1,status:"qualified",source:"4º da Ligue 1 — terceira pré-eliminatória e playoff da Champions; se eliminado, entra na fase de liga da Europa League."},
   europaLeagueLeaguePhase:{clubs:europa,required:2,status:"qualified",source:"Vencedor da Coupe de France e vagas redistribuídas pela classificação da Ligue 1."},
   conferenceLeagueQualifying:{clubs:conference,required:1,status:"qualified",source:"Vaga da Conference League redistribuída conforme a posição do vencedor da Coupe de France."}
  },cupWinner,cupWinnerLeaguePosition:cupPosition||null,note:"Distribuição francesa de sete vagas europeias; a vaga da Coupe de France é redistribuída quando o campeão já se classifica pela Ligue 1."};
 }
 const getFixtures=fixtures;
 const getAvailableMatches=()=>fixtures().map(match=>({...match,status:league.getResults().some(r=>r.matchId===match.id)||(internal?.getResults().some(r=>r.matchId===match.id))||(barrage?.getResults().some(r=>r.matchId===match.id))?"played":"scheduled"}));
 return Object.freeze({getFixtures,getAvailableMatches,recordMatchResult,getResults:()=>{const byId=new Map(league.getResults().map(result=>[result.matchId,result]));for(const result of internal?.getResults()??[])byId.set(result.matchId,result);for(const result of barrage?.getResults()??[])byId.set(result.matchId,result);return [...byId.values()];},getProgress:progress,getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:()=>({totalMatches:fixtures().length,matchesPlayed:progress().matchesPlayed}),getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:teams.map(team=>team.id)}],getRules:()=>getCompetitionRules(id),getNationalPlaces,getCoverage:()=>item.participantCount+" clubes; 34 rodadas e playoffs automáticos de acesso/permanência."});
}
