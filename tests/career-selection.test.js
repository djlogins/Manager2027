import test from "node:test";
import assert from "node:assert/strict";
import { getPlayableCompetitionsForCountry, isValidCareerSelection } from "../js/core/career-selection.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { copaDoBrasil2027Participants } from "../js/data/copa-do-brasil-2027.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";

test("Brasil oferece somente competições cadastradas e jogáveis", () => {
  const options = getPlayableCompetitionsForCountry("brazil");
  assert.deepEqual(options.map(item => item.id), ["amapaense-2027", "amazonense-2027", "brasileirao-serie-a-2027", "brasileirao-serie-b-2027", "brasileirao-serie-c-2027", "brasileirao-serie-d-2027", "acreano-2027", "alagoano-2027", "baiano-2027", "catarinense-2027", "gaucho-2027", "potiguar-2027", "brasiliense-2027", "capixaba-2027", "carioca-2027", "cearense-2027", "copa-centro-oeste-2027", "copa-do-brasil-2027", "copa-do-nordeste-2027", "copa-norte-2027", "goiano-2027", "maranhense-2027", "mato-grossense-2027", "mineiro-2027", "paraibano-2027", "paranaense-2027", "paraense-2027", "paulista-a1-2027", "pernambucano-2027", "piauiense-2027", "rondoniense-2027", "roraimense-2027", "sergipano-2027", "sul-mato-grossense-2027", "tocantinense-2027"]);
});

test("Copa do Brasil aparece na carreira com seus 128 clubes participantes", () => {
  const options = getPlayableCompetitionsForCountry("brazil");
  assert.ok(options.some(item => item.id === "copa-do-brasil-2027"));
  const clubs = getClubsForCompetition("copa-do-brasil-2027");
  assert.equal(clubs.length, 128);
  assert.deepEqual(
    clubs.map(club => club.id).sort(),
    copaDoBrasil2027Participants.map(club => club.id).sort()
  );
  assert.equal(isValidCareerSelection({
    continentId: "south-america",
    countryId: "brazil",
    competitionId: "copa-do-brasil-2027",
    clubId: "vasco"
  }), true);
});

test("Argentina libera a Liga Profesional e países sem competição implementada continuam bloqueados", () => {
  assert.deepEqual(getPlayableCompetitionsForCountry("argentina").map(item => item.id), ["liga-profesional-argentina-2027"]);
  const argentinaCompetitions = getCompetitionsForCountry("argentina");
  assert.ok(argentinaCompetitions.some(item => item.id === "copa-argentina-2027" && item.status === "available"));
  assert.equal(argentinaCompetitions.find(item => item.id === "copa-argentina-2027").careerSelectable, false);
  assert.deepEqual(getPlayableCompetitionsForCountry("germany").map(item => item.id), ["germany-2-bundesliga-2026-27", "germany-3-liga-2026-27", "germany-bundesliga-2026-27", "germany-dfb-pokal-2026-27"]);
});

test("valida a sequência geográfica e clube participante", () => {
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "carioca-2027", clubId: "vasco"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "amapaense-2027", clubId: "santos-ap"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "amazonense-2027", clubId: "nacional-am"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "roraimense-2027", clubId: "bare"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "sergipano-2027", clubId: "sergipe"
  }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "sul-mato-grossense-2027", clubId: "operario-ms" }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "tocantinense-2027", clubId: "tocantinopolis" }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "amazonense-2027", clubId: "fast-clube"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "baiano-2027", clubId: "bahia"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "baiano-2027", clubId: "feira-forte"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "amapaense-2027", clubId: "santos"
  }), false);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "paulista-a1-2027", clubId: "vasco"
  }), false);
  assert.equal(isValidCareerSelection({
    continentId: "europe", countryId: "brazil",
    competitionId: "carioca-2027", clubId: "vasco"
  }), false);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "baiano-2027", clubId: "vasco"
  }), false);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-a-2027", clubId: "vasco" }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-a-2027", clubId: "botafogo-rj" }), false);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "paraibano-2027", clubId: "atletico-pb"
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "south-america", countryId: "brazil",
    competitionId: "paraibano-2027", clubId: "vasco"
  }), false);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "paraense-2027", clubId: "paysandu" }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "paraense-2027", clubId: "vasco" }), false);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "paranaense-2027", clubId: "parana-clube" }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "paranaense-2027", clubId: "vasco" }), false);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "piauiense-2027", clubId: "river-pi" }), true);
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "piauiense-2027", clubId: "vasco" }), false);
});


test("Espanha libera as quatro novas competições e mantém a LaLiga sem cartão duplicado", () => {
  const options = getPlayableCompetitionsForCountry("spain");
  assert.deepEqual(options.map(item => item.id), [
    "spain-copa-del-rey-2026-27",
    "spain-laliga-2026-27",
    "spain-primera-federacion-2026-27",
    "spain-segunda-2026-27",
    "spain-supercopa-2026-27"
  ]);
  for (const competitionId of options.map(item => item.id)) {
    assert.ok(getClubsForCompetition(competitionId).length > 0, competitionId);
  }
  assert.equal(isValidCareerSelection({
    continentId: "europe", countryId: "spain",
    competitionId: "spain-segunda-2026-27", clubId: getClubsForCompetition("spain-segunda-2026-27")[0].id
  }), true);
  assert.equal(isValidCareerSelection({
    continentId: "europe", countryId: "spain",
    competitionId: "spain-copa-del-rey-2026-27", clubId: "barcelona"
  }), true);
});


test("Itália libera Serie A, Serie B, Serie C e Coppa Italia com participantes", () => {
  const options = getPlayableCompetitionsForCountry("italy");
  assert.deepEqual(options.map(item => item.id), [
    "italy-coppa-italia-2026-27",
    "italy-serie-a-2026-27",
    "italy-serie-b-2026-27",
    "italy-serie-c-2026-27"
  ]);
  const coppaClubs = getClubsForCompetition("italy-coppa-italia-2026-27");
  assert.equal(coppaClubs.length, 44);
  assert.equal(new Set(coppaClubs.map(club => club.id)).size, 44);
  for (const club of coppaClubs) {
    assert.equal(isValidCareerSelection({
      continentId: "europe", countryId: "italy",
      competitionId: "italy-coppa-italia-2026-27", clubId: club.id
    }), true, `clube participante não foi aceito: ${club.id}`);
  }
});
