import { footballContinents, getCountryById, getCompetitionsForCountry } from "../data/football-geography.js";
import { getCompetitionById } from "../data/competitions.js";
import { getClubsForCompetition, getClubById } from "../data/clubs.js";
import { playerMarketEngine } from "../data/rosters/index.js";

export function getPlayableCompetitionsForCountry(countryId) {
  return getCompetitionsForCountry(countryId).filter(item =>
    item.status === "available" &&
    getCompetitionById(item.id) !== null &&
    getClubsForCompetition(item.id).length > 0
  );
}

export function isValidCareerSelection({ continentId, countryId, competitionId, clubId }) {
  const continent = footballContinents.find(item => item.id === continentId);
  const country = getCountryById(countryId);
  const competition = getPlayableCompetitionsForCountry(countryId).find(item => item.id === competitionId);
  const club = getClubById(clubId);
  return Boolean(
    continent &&
    country &&
    continent.countries.some(item => item.id === countryId) &&
    competition &&
    club &&
    club.competitionIds.includes(competitionId) &&
    (competitionId !== "brasileirao-serie-a-2027" || playerMarketEngine.hasRoster(clubId))
  );
}
