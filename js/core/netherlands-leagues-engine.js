import { createNationalLeagueEngine } from "./national-league-engine.js";
import { getCompetitionRules } from "../data/competition-rules.js";
import { netherlandsEredivisieClubs2026_27, netherlandsEersteDivisieClubs2026_27 } from "../data/netherlands-leagues-2026-27.js";
const IDS={first:"netherlands-eredivisie-2026-27",second:"netherlands-eerste-divisie-2026-27"};
const unique=v=>[...new Set((v??[]).filter(Boolean))];
export function createNetherlandsLeagueSeasonEngine({competition,competitionId,seasonYear=2027,teams,savedResults=[],participants={}}={}){
 const id=competitionId??competition?.id;if(!Object.values(IDS).includes(id))throw new TypeError("Competitie neerlandesa inválida.");
 const clubs=teams??(id===IDS.first?netherlandsEredivisieClubs2026_27:netherlandsEersteDivisieClubs2026_27);
 const start=id===IDS.first?"2026-08-14":"2026-08-07";
 const end=id===IDS.first?"2027-05-16":"2027-05-14";
 const year=seasonYear-2027;
 const shift=d=>String(Number(d.slice(0,4))+year)+d.slice(4);
 const rounds=id===IDS.first?34:38;
 const league=createNationalLeagueEngine({competitionId:id,seasonYear,teams:clubs,startDate:shift(start),endDate:shift(end),calendar:{roundIntervals:Array(rounds-1).fill(7),minRestDays:3},savedResults,relegationPlaces:id===IDS.first?2:0,tiebreakers:getCompetitionRules(id)?.tiebreakers??["goalDifference","goalsFor","wins"]});
 const getProgress=()=>{
  const base=league.getProgress(),ranking=base.finalRanking??[];
  if(id===IDS.second){
   const eligible=ranking.filter(clubId=>clubs.find(c=>c.id===clubId)?.promotionEligible!==false);
   return {...base,promoted:eligible.slice(0,2),relegated:[],promotionPlayoffCandidates:eligible.slice(2,8),promotionPlaces:Math.min(2,eligible.length),customRelegationPolicy:"none"};
  }
  return {...base,relegated:base.relegated??[],promotionPlayoffCandidate:ranking[15]??null};
 };
 return Object.freeze({getFixtures:league.getFixtures,getAvailableMatches:league.getAvailableMatches,recordMatchResult:league.recordMatchResult,getResults:league.getResults,getProgress,getGroups:league.getGroups,getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:league.getStatistics,getRules:()=>getCompetitionRules(id),getNationalPlaces:()=>id===IDS.first?{status:"awaiting-season-completion",accessList:"UEFA 2027/28",places:{}}:{status:"not-applicable",places:{}}});
}
