import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { simulateGlobalFootball } from "../js/core/global-football-simulation.js";
import { getPlayableCompetitionsForCountry, isValidCareerSelection } from "../js/core/career-selection.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getBrazilianNationalCompetition, brasileiraoSerieB2027Clubs, brasileiraoSerieC2027Clubs, brasileiraoSerieD2027Clubs } from "../js/data/brazilian-national-competitions.js";

test("Brasileirão Série A está disponível com os 20 participantes no catálogo de clubes", () => {
  const competition = getBrazilianNationalCompetition("brasileirao-serie-a-2027");
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 20);
  const clubs = getClubsForCompetition("brasileirao-serie-a-2027");
  assert.equal(clubs.length, 20);
  assert.equal(new Set(clubs.map(club => club.id)).size, 20);
  for (const club of clubs) {
    assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-a-2027", clubId: club.id }), true, `${club.name} deve estar disponível para seleção`);
  }
});

test("Série A integra o motor de temporada e atualiza classificação com resultados", () => {
  const engine = createSeasonEngine("brasileirao-serie-a-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 380);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 38);
  assert.ok(Array.from({ length: 38 }, (_, index) => fixtures.filter(match => match.round === index + 1).length).every(count => count === 10));
  assert.equal(engine.getStandings().length, 20);
  const first = fixtures[0];
  assert.equal(engine.recordMatchResult(first.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  assert.equal(engine.getProgress().matchesPlayed, 1);
  assert.equal(engine.getFixtures().find(match => match.id === first.id).status, "played");
  assert.equal(engine.getStandings().reduce((sum, row) => sum + row.played, 0), 2);
  assert.equal(engine.recordMatchResult(first.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.getResults()[0].homeGoals, 1);
});

test("Brasileirão Série B está disponível com 20 participantes confirmados", () => {
  const competition = getBrazilianNationalCompetition("brasileirao-serie-b-2027");
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 20);
  assert.equal(competition.directPromotionPlaces, 2);
  assert.deepEqual(competition.accessPlayoffPlaces, [3, 4, 5, 6]);
  assert.equal(brasileiraoSerieB2027Clubs.length, 20);
  assert.equal(getClubsForCompetition("brasileirao-serie-b-2027").length, 20);
  assert.equal(new Set(brasileiraoSerieB2027Clubs.map(club => club.id)).size, 20);
});

test("Série B gera 380 partidas e reconhece as zonas de acesso e rebaixamento", () => {
  const engine = createSeasonEngine("brasileirao-serie-b-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 380);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 38);
  assert.ok(Array.from({ length: 38 }, (_, index) => fixtures.filter(match => match.round === index + 1).length).every(count => count === 10));
  assert.equal(engine.getStandings().length, 20);
  assert.deepEqual(engine.getRules().accessPlayoffPlaces, [3, 4, 5, 6]);
  assert.equal(engine.getProgress().competitionComplete, false);
});

test("Série B aparece como opção de carreira e aceita seus clubes", () => {
  const options = getPlayableCompetitionsForCountry("brazil");
  assert.ok(options.some(item => item.id === "brasileirao-serie-b-2027"));
  assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-b-2027", clubId: "internacional" }), true);
});

test("simulação global processa partidas da Série A sem simular a partida do treinador", () => {
  const engine = createSeasonEngine("brasileirao-serie-a-2027");
  const date = engine.getFixtures()[0].date;
  const career = { id: "career-brasileirao-global", clubId: "fluminense", competitionId: "brasileirao-serie-a-2027", currentDate: date, matchResults: [] };
  const result = simulateGlobalFootball(career, { fromDate: date, toDate: date, competitionIds: ["brasileirao-serie-a-2027"], getPlayers: () => [], getTeamStrength: () => 70 });
  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, 9);
  assert.equal(result.career.globalFootballState.competitions["brasileirao-serie-a-2027"].results.length, 9);
  assert.equal(result.career.globalFootballState.seasons["2027"].competitions["brasileirao-serie-a-2027"].standings[0].rows.length, 20);
});

test("estatísticas e artilharia são agregadas a partir dos lances simulados", () => {
  const engine = createSeasonEngine("brasileirao-serie-a-2027");
  const match = engine.getFixtures()[0];
  engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 1, homeYellowCards: 2, awayYellowCards: 1, simulation: { events: [
    { type: "goal", playerId: "player-a", playerName: "Atacante A", teamId: match.home, teamName: "Mandante" },
    { type: "goal", playerId: "player-a", playerName: "Atacante A", teamId: match.home, teamName: "Mandante" },
    { type: "goal", playerId: "player-b", playerName: "Atacante B", teamId: match.away, teamName: "Visitante" }
  ], stats: { homeShots: 10, awayShots: 8, homeShotsOnTarget: 5, awayShotsOnTarget: 3, homeCorners: 4, awayCorners: 2 } } });
  assert.equal(engine.getTopScorers(10)[0].playerId, "player-a");
  assert.equal(engine.getTopScorers(10)[0].goals, 2);
  assert.equal(engine.getStatistics().matchesPlayed, 1);
  assert.equal(engine.getStatistics().goals, 3);
  assert.equal(engine.getStatistics().shots, 18);
  assert.equal(engine.getStatistics().shotsOnTarget, 8);
  assert.equal(engine.getStatistics().yellowCards, 3);
});


test("Série C 2027 tem 24 participantes confirmados, sem duplicidade, no catálogo nacional e de clubes", () => {
  const competition = getBrazilianNationalCompetition("brasileirao-serie-c-2027");
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 24);
  assert.equal(brasileiraoSerieC2027Clubs.length, 24);
  assert.equal(new Set(brasileiraoSerieC2027Clubs.map(club => club.id)).size, 24);
  const catalog = getClubsForCompetition("brasileirao-serie-c-2027");
  assert.equal(catalog.length, 24);
  assert.deepEqual(new Set(catalog.map(club => club.id)), new Set(brasileiraoSerieC2027Clubs.map(club => club.id)));
});

test("Série C está disponível para carreira com todos os 24 participantes selecionáveis", () => {
  const options = getPlayableCompetitionsForCountry("brazil");
  assert.ok(options.some(item => item.id === "brasileirao-serie-c-2027"));
  for (const club of brasileiraoSerieC2027Clubs) {
    assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-c-2027", clubId: club.id }), true, club.name + " deve estar disponível para seleção");
  }
});

test("Série D 2027 tem 96 participantes registrados e disponíveis para carreira", () => {
  const competition = getBrazilianNationalCompetition("brasileirao-serie-d-2027");
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 96);
  assert.equal(brasileiraoSerieD2027Clubs.length, 96);
  assert.equal(new Set(brasileiraoSerieD2027Clubs.map(club => club.id)).size, 96);
  const catalog = getClubsForCompetition("brasileirao-serie-d-2027");
  assert.equal(catalog.length, 96);
  assert.deepEqual(new Set(catalog.map(club => club.id)), new Set(brasileiraoSerieD2027Clubs.map(club => club.id)));
  assert.equal(getPlayableCompetitionsForCountry("brazil").some(item => item.id === "brasileirao-serie-d-2027"), true);
  for (const club of brasileiraoSerieD2027Clubs) {
    assert.equal(isValidCareerSelection({ continentId: "south-america", countryId: "brazil", competitionId: "brasileirao-serie-d-2027", clubId: club.id }), true, club.name + " deve estar disponível para seleção");
  }
});
