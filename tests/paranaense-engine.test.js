import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { paranaense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine, match, score) {
  const result = engine.recordMatchResult(match.id, score);
  assert.equal(result.ok, true, "Falha em " + match.id + ": " + result.reason);
}
function playFirstPhase(engine) {
  for (const match of engine.getFixtures()) record(engine, match, { homeGoals: 1, awayGoals: 0 });
}
function playTies(engine, phase) {
  const matches = engine.getAvailableMatches().filter(match => match.phase === phase);
  const firstLegs = matches.filter(match => match.leg === 1);
  for (const match of firstLegs) record(engine, match, { homeGoals: 1, awayGoals: 0 });
  const returnLegs = engine.getAvailableMatches().filter(match => match.phase === phase && match.leg === 2);
  for (const match of returnLegs) {
    const result = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "aggregate-tie-requires-penalties");
    record(engine, match, { homeGoals: 1, awayGoals: 0, homePenalties: 5, awayPenalties: 4 });
  }
}

test("Paranaense 2027 cadastra os 12 clubes oficiais em dois grupos de seis", () => {
  const engine = createSeasonEngine("paranaense-2027");
  const groups = engine.getGroups();
  assert.equal(paranaense2027Clubs.length, 12);
  assert.equal(getClubsForCompetition("paranaense-2027").length, 12);
  assert.deepEqual(groups.map(group => group.clubIds.length), [6, 6]);
  assert.equal(new Set(groups.flatMap(group => group.clubIds)).size, 12);
  assert.deepEqual(groups[0].clubIds, ["athletico-pr", "londrina", "sao-joseense", "cianorte", "maringa", "parana-clube"]);
  assert.deepEqual(groups[1].clubIds, ["coritiba", "operario-pr", "azuriz", "foz-do-iguacu", "fc-cascavel", "paranavai"]);
});

test("Paranaense preserva os 36 confrontos oficiais de grupos cruzados e a tabela detalhada", () => {
  const engine = createSeasonEngine("paranaense-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 36);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 36);
  for (const club of paranaense2027Clubs) {
    const played = fixtures.filter(match => match.home === club.id || match.away === club.id);
    assert.equal(played.length, 6);
    assert.equal(played.filter(match => match.home === club.id).length, 3);
    assert.equal(played.filter(match => match.away === club.id).length, 3);
  }
  for (const match of fixtures) {
    const homeGroup = groupsFor(match.home);
    const awayGroup = groupsFor(match.away);
    assert.notEqual(homeGroup, awayGroup);
  }
  const opening = fixtures.find(match => match.home === "sao-joseense" && match.away === "fc-cascavel");
  assert.equal(opening.date, "2027-01-03");
  assert.equal(opening.time, "11:00");
  assert.equal(opening.venue, "Vila Olímpica");
  const postponed = fixtures.find(match => match.home === "parana-clube" && match.away === "foz-do-iguacu");
  assert.equal(postponed.date, "2027-01-09");
  assert.equal(postponed.time, undefined);
  assert.equal(fixtures.filter(match => match.round === 1).length, 6);
  assert.equal(fixtures.filter(match => match.round === 6).length, 6);
});

function groupsFor(clubId) {
  return ["A", "B"].find(group => paranaense2027Clubs.find(club => club.id === clubId)?.group === group);
}

test("quatro melhores de cada grupo avançam e os quatro restantes disputam o descenso", () => {
  const engine = createSeasonEngine("paranaense-2027");
  playFirstPhase(engine);
  const progress = engine.getProgress();
  assert.equal(progress.firstPhaseComplete, true);
  assert.equal(progress.qualified.length, 8);
  assert.equal(progress.descentRanking.length, 4);
  assert.equal(progress.relegated.length, 0);
  const phases = progress.phases;
  assert.equal(phases.find(phase => phase.id === "quarterfinal").matches.length, 8);
  assert.equal(phases.find(phase => phase.id === "descent").matches.length, 4);
  assert.equal(engine.getAvailableMatches().length, 48);
});

test("quartas, semifinais, final e descenso exigem pênaltis quando pontos e saldo ficam empatados", () => {
  const engine = createSeasonEngine("paranaense-2027");
  playFirstPhase(engine);
  playTies(engine, "quarterfinal");
  assert.equal(engine.getProgress().phases.find(phase => phase.id === "semifinal").matches.length, 4);
  playTies(engine, "descent");
  assert.equal(engine.getProgress().phases.find(phase => phase.id === "descent").state, "completed");
  assert.equal(engine.getProgress().relegated.length, 2);
  playTies(engine, "semifinal");
  assert.equal(engine.getProgress().phases.find(phase => phase.id === "final").matches.length, 2);
  playTies(engine, "final");
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.ok(progress.runnerUp);
  assert.equal(progress.finalRanking.length, 12);
  assert.equal(new Set(progress.finalRanking).size, 12);
  assert.equal(progress.relegated.length, 2);
  assert.ok(progress.interiorChampion);
  assert.ok(["londrina","cianorte","maringa","operario-pr","azuriz","foz-do-iguacu","fc-cascavel","paranavai"].includes(progress.interiorChampion));
  assert.equal(engine.getStatistics().matches, 54);
  assert.equal(engine.getStatistics().matchesPlayed, 54);
  assert.equal(engine.getNationalPlaces().status, "subject-to-final-ranking-and-national-rules");
});

test("resultados registrados são preservados ao reconstruir o motor e temporadas futuras deslocam as datas", () => {
  const current = createSeasonEngine("paranaense-2027");
  const firstMatch = current.getFixtures()[0];
  record(current, firstMatch, { homeGoals: 2, awayGoals: 1 });
  const restored = createSeasonEngine("paranaense-2027", current.getResults());
  assert.equal(restored.getResults().length, 1);
  assert.equal(restored.getFixtures()[0].homeGoals, 2);
  const next = createSeasonEngine("paranaense-2027", [], { seasonYear: 2028 });
  assert.equal(next.getFixtures()[0].date, "2028-01-03");
  assert.notEqual(next.getFixtures()[0].id, current.getFixtures()[0].id);
});
