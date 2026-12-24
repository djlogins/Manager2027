import test from "node:test";
import assert from "node:assert/strict";
import {
  fifaClubCompetitions,
  fifaNationalTeamCompetitions,
  fifaCompetitionCatalog,
  getFifaCompetitionById,
  getFifaCompetitionsByCategory
} from "../js/data/fifa-competitions.js";

test("catálogo FIFA contém somente competições adultas masculinas de futebol de campo", () => {
  assert.ok(fifaCompetitionCatalog.length > 0);
  assert.ok(fifaCompetitionCatalog.every(item =>
    ["men-senior-clubs", "men-senior-national-teams", "men-senior-national-teams-qualification", "men-senior-national-teams-friendly-event"].includes(item.category)
  ));
  assert.ok(fifaCompetitionCatalog.every(item => item.organizer && item.source.startsWith("https://")));
  assert.equal(fifaCompetitionCatalog.some(item => /women|feminino|futsal|beach|sub-17|sub-20|youth/i.test(item.id + " " + item.name + " " + item.category)), false);
});

test("Mundial de Clubes é quadrienal e a Copa Intercontinental é anual", () => {
  const clubWorldCup = getFifaCompetitionById("fifa-club-world-cup");
  const intercontinental = getFifaCompetitionById("fifa-intercontinental-cup");
  assert.equal(clubWorldCup.recurrence.interval, 4);
  assert.equal(clubWorldCup.nextEditionYear, 2029);
  assert.equal(clubWorldCup.participantCount, 32);
  assert.equal(clubWorldCup.format.groupCount, 8);
  assert.equal(clubWorldCup.format.teamsPerGroup, 4);
  assert.equal(intercontinental.recurrence.type, "annual");
  assert.equal(intercontinental.nextEditionYear, 2027);
  assert.equal(intercontinental.participantCount, 6);
  assert.equal(intercontinental.format.stages.length, 4);
  assert.equal(intercontinental.format.groupStage, false);
});

test("Copa do Mundo 2030 usa 48 seleções, 12 grupos e datas oficiais", () => {
  const worldCup = getFifaCompetitionById("fifa-world-cup");
  assert.equal(worldCup.nextEditionYear, 2030);
  assert.equal(worldCup.participantCount, 48);
  assert.equal(worldCup.format.groupCount, 12);
  assert.equal(worldCup.format.teamsPerGroup, 4);
  assert.equal(worldCup.formatStatus, "projected-from-2026-awaiting-2030-final-regulations");
  assert.deepEqual(worldCup.confirmedFutureHostEditions, [{ year: 2034, hosts: ["Arábia Saudita"] }]);
  assert.equal(worldCup.edition.startDate, "2030-06-13");
  assert.equal(worldCup.edition.endDate, "2030-07-21");
  assert.equal(worldCup.edition.automaticHosts.length, 6);
});

test("eliminatórias de 2030 preservam a distribuição oficial de vagas e o play-off", () => {
  const qualifiers = getFifaCompetitionById("fifa-world-cup-2030-qualifiers");
  const slots = qualifiers.qualificationSlots.confederations;
  assert.equal(Object.values(slots).reduce((sum, item) => sum + item.direct, 0), 46);
  assert.equal(Object.values(slots).reduce((sum, item) => sum + item.playoff, 0), 8);
  assert.equal(qualifiers.intercontinentalPlayoff.teamCount, 8);
  assert.equal(qualifiers.intercontinentalPlayoff.qualifyingPlaces, 2);
  assert.equal(qualifiers.qualificationTarget, "fifa-world-cup");
});

test("Copa Árabe, FIFA Series e torneios ASEAN não recebem edições futuras inventadas", () => {
  const arabCup = getFifaCompetitionById("fifa-arab-cup");
  const series = getFifaCompetitionById("fifa-series");
  const asean = getFifaCompetitionById("fifa-asean-cup");
  const aseanChallenge = getFifaCompetitionById("fifa-asean-challenge-cup");
  assert.deepEqual(arabCup.confirmedFutureEditions, [2029, 2033]);
  assert.equal(arabCup.calendar.includedInMenInternationalMatchCalendar, false);
  assert.equal(series.nextEditionYear, null);
  assert.equal(series.format.singleOverallChampion, false);
  assert.equal(asean.nextEditionYear, null);
  assert.equal(aseanChallenge.nextEditionYear, null);
  assert.equal(asean.format.teamsPerGroup, 4);
  assert.equal(aseanChallenge.format.teamsPerGroup, 3);
});

test("consultas do catálogo FIFA retornam somente a categoria solicitada e preservam imutabilidade", () => {
  assert.equal(fifaClubCompetitions.length, 2);
  assert.equal(fifaNationalTeamCompetitions.length, 6);
  assert.equal(getFifaCompetitionsByCategory("men-senior-clubs").length, 2);
  assert.equal(getFifaCompetitionById("nao-existe"), null);
  assert.equal(Object.isFrozen(fifaCompetitionCatalog), true);
  assert.equal(Object.isFrozen(getFifaCompetitionById("fifa-world-cup").edition), true);
});
