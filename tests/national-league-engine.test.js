import test from "node:test";
import assert from "node:assert/strict";
import { createNationalLeagueEngine } from "../js/core/national-league-engine.js";
import { brasileiraoSerieA2027Clubs, brazilianNationalCompetitions, getBrazilianNationalCompetition } from "../js/data/brazilian-national-competitions.js";
import { brazilianStateChampionships } from "../js/data/brazilian-state-competitions.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";

test("catálogo nacional identifica as quatro divisões e a Copa do Brasil", () => {
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-a-2027").status, "available");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-b-2027").status, "available");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-b-2027").startDate, "2027-03-20");
  assert.deepEqual(getBrazilianNationalCompetition("brasileirao-serie-b-2027").accessPlayoffDates, ["2027-11-23", "2027-11-27"]);
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-c-2027").startDate, "2027-04-04");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-c-2027").endDate, "2027-10-31");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-d-2027").startDate, "2027-04-04");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-d-2027").endDate, "2027-09-12");
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-c-2027").participantCount, 24);
  assert.equal(getBrazilianNationalCompetition("brasileirao-serie-d-2027").participantCount, 96);
  assert.equal(getBrazilianNationalCompetition("copa-do-brasil-2027").participantCount, 128);
});

test("Brasileirão Série A gera 380 partidas em 38 rodadas sem repetir confrontos", () => {
  const engine = createNationalLeagueEngine({
    competitionId: "brasileirao-serie-a-2027",
    teams: brasileiraoSerieA2027Clubs,
    calendar: getBrazilianNationalCompetition("brasileirao-serie-a-2027").calendar
  });
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 380);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 380);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 38);
  const openingRound = fixtures.filter(match => match.round === 1).map(match => [match.home, match.away]);
  assert.deepEqual(openingRound, [
    ["fluminense", "mirassol"], ["vasco", "corinthians"], ["palmeiras", "fortaleza"],
    ["sao-paulo", "bahia"], ["novorizontino", "coritiba"], ["atletico-mg", "juventude"],
    ["gremio", "red-bull-bragantino"], ["athletico-pr", "santos"], ["vitoria", "cruzeiro"],
    ["vila-nova", "flamengo"]
  ]);
  assert.equal(fixtures.find(match => match.round === 19).date, "2027-06-17");
  assert.equal(fixtures.find(match => match.round === 20).date, "2027-07-28");
  assert.equal(fixtures.find(match => match.round === 38).date, "2027-12-01");
  assert.ok(Array.from({ length: 38 }, (_, index) => fixtures.filter(match => match.round === index + 1).length).every(count => count === 10));
  for (const team of brasileiraoSerieA2027Clubs) {
    const matches = fixtures.filter(match => match.home === team.id || match.away === team.id);
    assert.equal(matches.length, 38);
    assert.equal(matches.filter(match => match.home === team.id).length, 19);
    assert.equal(matches.filter(match => match.away === team.id).length, 19);
  }
});

test("classificação aplica três pontos por vitória e um por empate", () => {
  const engine = createNationalLeagueEngine({ competitionId: "brasileirao-serie-a-2027", teams: brasileiraoSerieA2027Clubs });
  const first = engine.getFixtures().slice(0, 10);
  for (const match of first) assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 1 }).ok, true);
  const table = engine.getStandings();
  assert.equal(table.reduce((sum, row) => sum + row.played, 0), 20);
  assert.equal(table.reduce((sum, row) => sum + row.wins, 0), 10);
  assert.equal(table.reduce((sum, row) => sum + row.points, 0), 30);
});

test("resultado inválido ou duplicado não altera a classificação", () => {
  const engine = createNationalLeagueEngine({ competitionId: "brasileirao-serie-a-2027", teams: brasileiraoSerieA2027Clubs });
  const match = engine.getFixtures()[0];
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: -1, awayGoals: 0 }).reason, "invalid-score");
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).reason, "result-already-recorded");
});

test("temporada incompleta não declara campeão nem rebaixados; temporada completa preserva ranking", () => {
  const engine = createNationalLeagueEngine({ competitionId: "brasileirao-serie-a-2027", teams: brasileiraoSerieA2027Clubs });
  assert.equal(engine.getProgress().champion, null);
  for (const match of engine.getFixtures()) engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 });
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.equal(progress.relegated.length, 4);
  assert.equal(progress.finalRanking.length, 20);
});

test("motor gera datas coerentes para a temporada seguinte sem repetir a pausa de 2027", () => {
  const engine = createNationalLeagueEngine({
    competitionId: "brasileirao-serie-a-2028",
    seasonYear: 2028,
    teams: brasileiraoSerieA2027Clubs,
    startDate: "2028-01-27",
    calendar: { round19Date: "2027-06-17", returnDate: "2027-07-28" }
  });
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.find(match => match.round === 19).date, "2028-06-17");
  assert.equal(fixtures.find(match => match.round === 20).date, "2028-07-28");
  assert.equal(fixtures.find(match => match.round === 38).date, "2028-12-01");
  assert.equal(new Set(fixtures.map(match => match.date)).size, 38);
});

test("critério de confronto direto só é aplicado quando exatamente dois clubes empatam", () => {
  const teams = [
    { id: "a", name: "A" }, { id: "b", name: "B" },
    { id: "c", name: "C" }, { id: "d", name: "D" }
  ];
  const engine = createNationalLeagueEngine({ competitionId: "test-league", teams, relegationPlaces: 0 });
  const fixtures = engine.getFixtures();
  const aVsB = fixtures.find(match => match.home === "a" && match.away === "b");
  const bVsA = fixtures.find(match => match.home === "b" && match.away === "a");
  engine.recordMatchResult(aVsB.id, { homeGoals: 1, awayGoals: 0 });
  engine.recordMatchResult(bVsA.id, { homeGoals: 0, awayGoals: 0 });
  const table = engine.getStandings();
  assert.ok(table.findIndex(row => row.clubId === "a") < table.findIndex(row => row.clubId === "b"));
  for (const match of fixtures) {
    if (!engine.getResults().some(result => result.matchId === match.id)) {
      engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 });
    }
  }
  assert.deepEqual(engine.getProgress().relegated, []);
});

test("gravação nacional retorna o histórico completo no formato esperado pelo pós-jogo", () => {
  const engine = createNationalLeagueEngine({ competitionId: "brasileirao-serie-a-2027", teams: brasileiraoSerieA2027Clubs });
  const match = engine.getFixtures()[0];
  const first = engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 1 });
  assert.equal(first.ok, true);
  assert.equal(first.results.length, 1);
  assert.equal(first.results[0].matchId, match.id);
  const updated = engine.updateMatchResult(match.id, { homeGoals: 1, awayGoals: 1 });
  assert.equal(updated.ok, true);
  assert.equal(updated.results.length, 1);
  assert.equal(updated.results[0].homeGoals, 1);
});


test("catálogo brasileiro contém os 26 estados e o Distrito Federal, sem duplicidades", () => {
  assert.equal(brazilianStateChampionships.length, 27);
  assert.equal(new Set(brazilianStateChampionships.map(item => item.state)).size, 27);
  assert.equal(new Set(brazilianStateChampionships.map(item => item.id)).size, 27);
  assert.ok(brazilianStateChampionships.every(item => item.season === 2027 && item.tier === "first-division"));
});

test("as 28 primeiras divisões estaduais aparecem no Brasil; Maranhense e demais competições implementadas seguem disponíveis", () => {
  const catalog = getCompetitionsForCountry("brazil");
  for (const stateCompetition of brazilianStateChampionships) {
    const entry = catalog.find(item => item.id === stateCompetition.id);
    assert.ok(entry, stateCompetition.id);
    assert.equal(entry.status, ["carioca-2027", "paulista-a1-2027", "amapaense-2027", "baiano-2027", "amazonense-2027", "acreano-2027", "alagoano-2027", "brasiliense-2027", "capixaba-2027", "catarinense-2027", "cearense-2027", "copa-verde-2027", "gaucho-2027", "goiano-2027", "maranhense-2027", "mato-grossense-2027", "mineiro-2027", "paraibano-2027", "paranaense-2027", "paraense-2027", "pernambucano-2027", "piauiense-2027", "potiguar-2027", "rondoniense-2027", "roraimense-2027", "sergipano-2027", "sul-mato-grossense-2027", "tocantinense-2027"].includes(entry.id) ? "available" : "planned");
  }
  assert.equal(catalog.find(item => item.id === "brasileirao-serie-c-2027")?.status, "available");
  assert.equal(catalog.find(item => item.id === "brasileirao-serie-d-2027")?.status, "available");
});


test("competições regionais brasileiras 2027 usam janela CBF e identificam projeções de 2026", () => {
  const ids = ["copa-do-nordeste-2027","copa-sul-sudeste-2027","copa-norte-2027","copa-centro-oeste-2027","copa-verde-2027"];
  for (const id of ids) {
    const competition = getBrazilianNationalCompetition(id);
    assert.ok(competition, id);
    assert.equal(competition.status, id === "copa-verde-2027" ? "available" : "planned");
    assert.equal(competition.startDate, "2027-03-24");
    assert.equal(competition.endDate, "2027-06-13");
    assert.equal(competition.season, 2027);
    assert.equal(competition.projectedFormat.referenceSeason, 2026);
  }
  assert.equal(getBrazilianNationalCompetition("copa-do-nordeste-2027").participantCount, 20);
  assert.equal(getBrazilianNationalCompetition("copa-sul-sudeste-2027").participantCount, 12);
  assert.equal(getBrazilianNationalCompetition("copa-verde-2027").participantCount, 2);
  assert.equal(new Set(brazilianNationalCompetitions.map(item => item.id)).size, brazilianNationalCompetitions.length);
});

test("Copa do Nordeste, Norte, Centro-Oeste e decisão da Copa Verde estão disponíveis; Sul-Sudeste segue planejada", () => {
  const catalog = getCompetitionsForCountry("brazil");
  assert.equal(catalog.find(item => item.id === "copa-do-nordeste-2027")?.status, "available");
  assert.equal(catalog.find(item => item.id === "copa-centro-oeste-2027")?.status, "available");
  assert.equal(catalog.find(item => item.id === "copa-norte-2027")?.status, "available");
  assert.equal(catalog.find(item => item.id === "copa-verde-2027")?.status, "available");
  assert.equal(catalog.find(item => item.id === "copa-sul-sudeste-2027")?.status, "planned");
});


test("Oceania contém as 11 associações OFC e caminhos para a Champions League 2027", async () => {
  const { getContinentalPathwaysByConfederation } = await import("../js/data/world-continental-qualifiers.js");
  const expected = ["american-samoa","cook-islands","fiji","new-caledonia","new-zealand","papua-new-guinea","samoa","solomon-islands","tahiti","tonga","vanuatu"];
  const pathways = getContinentalPathwaysByConfederation("OFC");
  assert.equal(pathways.length, 11);
  for (const associationId of expected) {
    const pathway = pathways.find(item => item.associationId === associationId);
    assert.ok(pathway, associationId);
    assert.equal(pathway.status, "planned");
    assert.equal(pathway.qualificationPath, "national-champion");
    assert.equal(pathway.continentalCompetition, "OFC Men's Champions League");
    const countryCompetition = getCompetitionsForCountry(associationId);
    assert.equal(countryCompetition.length, 1, associationId);
    assert.equal(countryCompetition[0].status, "planned");
  }
});

test("Austrália permanece na Oceania geográfica, mas sua rota continental é AFC", async () => {
  const { getContinentalPathwaysForAssociation, getContinentalPathwaysByConfederation } = await import("../js/data/world-continental-qualifiers.js");
  assert.equal(getCompetitionsForCountry("australia")[0].id, "australia-a-league");
  assert.ok(getContinentalPathwaysForAssociation("australia").every(item => item.confederation === "AFC"));
  assert.equal(getContinentalPathwaysByConfederation("OFC").some(item => item.associationId === "australia"), false);
});
