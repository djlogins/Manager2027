import { createNationalLeagueEngine } from "./national-league-engine.js";
import { getCompetitionRules } from "../data/competition-rules.js";
import { netherlandsEredivisieClubs2026_27, netherlandsEersteDivisieClubs2026_27 } from "../data/netherlands-leagues-2026-27.js";
const IDS={first:"netherlands-eredivisie-2026-27",second:"netherlands-eerste-divisie-2026-27"};
const unique=v=>[...new Set((v??[]).filter(Boolean))];
export function createNetherlandsLeagueSeasonEngine({competition,competitionId,seasonYear=2027,teams,savedResults=[],participants={}}={}){
 const id=competitionId??competition?.id;if(!Object.values(IDS).includes(id))throw new TypeError("Competitie neerlandesa inválida.");
 const clubs=teams??(id===IDS.first?netherlandsEredivisieClubs2026_27:netherlandsEersteDivisieClubs2026_27);
 const start=id===IDS.first?"2026-08-07":"2026-08-07";
 const end=id===IDS.first?"2027-05-23":"2027-05-14";
 const year=seasonYear-2027;
 const shift=d=>String(Number(d.slice(0,4))+year)+d.slice(4);
 const rounds=id===IDS.first?34:38;
 const intervals=id===IDS.first?Array(33).fill(8):Array(37).fill(7);
 intervals[id===IDS.first?17:19]=id===IDS.first?33:28;
 const league=createNationalLeagueEngine({competitionId:id,seasonYear,teams:clubs,startDate:shift(start),calendar:{roundIntervals:intervals,minRestDays:3},savedResults,relegationPlaces:id===IDS.first?2:0,tiebreakers:getCompetitionRules(id)?.tiebreakers??["goalDifference","goalsFor","wins"]});
 const rawFixtures=league.getFixtures();
 const dateForRound=round=>{const date=new Date(shift(start)+"T12:00:00Z");for(let n=0;n<round-1;n++)date.setUTCDate(date.getUTCDate()+intervals[n]);return date.toISOString().slice(0,10);};
 const getFixtures=()=>rawFixtures.map(m=>({...m,date:dateForRound(m.round)}));
 const getAvailableMatches=()=>getFixtures().map(m=>({...m,...(league.getResults().find(r=>r.matchId===m.id)?{...league.getResults().find(r=>r.matchId===m.id),status:"played"}:{})}));
 const periodWinners=ranking=>{
  if(id!==IDS.second)return [];
  const ranges=[[1,10],[11,19],[20,29],[30,38]],results=new Map(league.getResults().map(r=>[r.matchId,r])),selected=[];
  for(const [from,to] of ranges){
   const rows=new Map(clubs.map(c=>[c.id,{id:c.id,points:0,gd:0,gf:0,wins:0}]));
   for(const m of rawFixtures.filter(x=>x.round>=from&&x.round<=to)){
    const r=results.get(m.id);if(!r)continue;const h=rows.get(m.home),a=rows.get(m.away);h.gf+=r.homeGoals;h.gd+=r.homeGoals-r.awayGoals;a.gf+=r.awayGoals;a.gd+=r.awayGoals-r.homeGoals;
    if(r.homeGoals>r.awayGoals){h.points+=3;h.wins++;}else if(r.awayGoals>r.homeGoals){a.points+=3;a.wins++;}else{h.points++;a.points++;}
   }
   const ranked=[...rows.values()].sort((a,b)=>b.points-a.points||b.gd-a.gd||b.gf-a.gf||b.wins-a.wins);
   const champion=ranked.find(row=>clubs.find(c=>c.id===row.id)?.promotionEligible!==false&&!selected.includes(row.id)&&!ranking.slice(0,2).includes(row.id));
   if(champion)selected.push(champion.id);
  }
  return selected;
 };
 const getProgress=()=>{
  const base=league.getProgress(),ranking=base.finalRanking??[];
  if(id===IDS.second){
   const eligible=ranking.filter(clubId=>clubs.find(c=>c.id===clubId)?.promotionEligible!==false),promoted=eligible.slice(0,2),periods=periodWinners(ranking).filter(id=>!promoted.includes(id));
   const playoffCandidates=unique([...periods,...eligible.filter(id=>!promoted.includes(id)&&!periods.includes(id))]).slice(0,6);
   return {...base,promoted,relegated:[],periodChampions:periods,promotionPlayoffCandidates:playoffCandidates,promotionPlaces:promoted.length,customRelegationPolicy:"none"};
  }
  return {...base,relegated:base.relegated??[],promotionPlayoffCandidate:ranking[15]??null};
 };
 const getNationalPlaces=()=>{
  if(id!==IDS.first)return {status:"not-applicable",places:{}};
  const progress=league.getProgress(),ranking=progress.competitionComplete?(progress.finalRanking??[]):[],cupWinner=participants.netherlandsCupWinner??null;
  if(!progress.competitionComplete)return {status:"awaiting-season-completion",accessList:"UEFA 2027/28",associationRank:6,places:{}};
  if(!cupWinner)return {status:"awaiting-knvb-beker-winner",accessList:"UEFA 2027/28",associationRank:6,places:{championsLeagueLeaguePhase:{clubs:ranking.slice(0,1),required:1,status:"provisional"},championsLeagueQualifying:{clubs:ranking.slice(1,2),required:1,status:"provisional",round:"third-qualifying-round"},europaLeagueQualifying:{clubs:ranking.slice(2,3),required:1,status:"provisional",round:"second-qualifying-round"},conferenceLeaguePlayoff:{clubs:ranking.slice(3,7),required:4,status:"provisional"}}};
  const cupPosition=ranking.indexOf(cupWinner)+1;
  const europaPhase=cupPosition>=1&&cupPosition<=3?[ranking[3]]:[cupWinner];
  const europaQualifying=[ranking[2]];
  let conference=cupPosition>=1&&cupPosition<=3?ranking.slice(4,8):ranking.slice(3,8).filter(id=>id!==cupWinner).slice(0,4);
  return {status:"provisional",accessList:"UEFA 2027/28",associationRank:6,cupWinner,places:{championsLeagueLeaguePhase:{clubs:ranking.slice(0,1),required:1,status:"qualified"},championsLeagueQualifying:{clubs:ranking.slice(1,2),required:1,round:"third-qualifying-round",status:"qualified"},europaLeagueLeaguePhase:{clubs:unique(europaPhase),required:1,status:"qualified"},europaLeagueQualifying:{clubs:unique(europaQualifying),required:1,round:"second-qualifying-round",status:"qualified"},conferenceLeaguePlayoff:{clubs:unique(conference),required:4,status:"playoff-candidates",round:"playoff-for-conference-league"}}};
 };
 return Object.freeze({getFixtures,getAvailableMatches,recordMatchResult:league.recordMatchResult,getResults:league.getResults,getProgress,getGroups:league.getGroups,getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:league.getStatistics,getRules:()=>getCompetitionRules(id),getNationalPlaces});
}
