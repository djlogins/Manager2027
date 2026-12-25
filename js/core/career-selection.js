import { footballContinents, getCountryById, getCompetitionsForCountry } from "../data/football-geography.js";
import { getCompetitionById } from "../data/competitions.js";
import { getClubsForCompetition, getClubById } from "../data/clubs.js";
import { playerMarketEngine } from "../data/rosters/index.js";
import { getFifaAssociationById } from "../data/fifa-associations.js";

const confederationByContinent = Object.freeze({
  africa: "CAF", "central-america": "CONCACAF", "north-america": "CONCACAF",
  "south-america": "CONMEBOL", asia: "AFC", europe: "UEFA", oceania: "OFC"
});

export function getPlayableCompetitionsForCountry(countryId) {
  return getCompetitionsForCountry(countryId).filter(item =>
    item.status === "available" &&
    getCompetitionById(item.id) !== null &&
    getClubsForCompetition(item.id).length > 0
  );
}

export function isValidCareerSelection({ continentId, countryId, competitionId, clubId }) {
  const continent = footballContinents.find(item => item.id === continentId);
  const association = getFifaAssociationById(countryId);
  const country = getCountryById(countryId) ?? association;
  const expectedConfederation = confederationByContinent[continentId];
  const competition = getPlayableCompetitionsForCountry(countryId).find(item => item.id === competitionId);
  const club = getClubById(clubId);
  const countryBelongsToSelection = association
    ? association.confederation === expectedConfederation
    : Boolean(country && continent?.countries.some(item => item.id === countryId));
  return Boolean(
    continent &&
    country &&
    countryBelongsToSelection &&
    competition &&
    club &&
    club.competitionIds.includes(competitionId) &&
    (competitionId !== "brasileirao-serie-a-2027" || playerMarketEngine.hasRoster(clubId))
  );
}
