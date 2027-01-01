import { createNationalLeagueEngine } from "./national-league-engine.js";
export function createAlbaniaLeagueSeasonEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if (teams.length!==10) throw new RangeError("A Abissnet Superiore deve ter exatamente 10 clubes.");
  const base=createNationalLeagueEngine({competitionId:"albania-superiore-2026-27",seasonYear,teams,startDate:"2026-08-22",calendar:{roundIntervals:Array(26).fill(7)},savedResults,relegationPlaces:0});
  const api={getFixtures:base.getFixtures,getAvailableMatches:base.getAvailableMatches,recordMatchResult:base.recordMatchResult,getResults:base.getResults,getProgress:base.getProgress,getGroups:base.getGroups,getStandings:base.getStandings,getTopScorers:base.getTopScorers,getStatistics:base.getStatistics,getRules:base.getRules,getNationalPlaces:base.getNationalPlaces,getCoverage:()=>"27 rodadas regulares; divisão em play-off dos seis primeiros e play-out dos quatro últimos. O calendário e as fases finais exigem motor específico."};
  return Object.freeze(api);
}
