import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Süper Lig 2026/27 contém os 18 participantes oficiais sem rebaixamento no Manager2027", () => {
  const teams = getClubsForCompetition("turkey-super-lig-2026-27");
  const competition = getCompetitionById("turkey-super-lig-2026-27");
  const rules = getCompetitionRules("turkey-super-lig-2026-27");
  assert.equal(teams.length, 18);
  assert.equal(new Set(teams.map(team => team.id)).size, 18);
  assert.equal(competition.status, "available");
  assert.equal(competition.relegationPlaces, 0);
  assert.equal(rules.firstPhase.matches, 306);
  assert.equal(rules.relegation.officialRegulationPlaces, 3);
  assert.ok(teams.every(team => team.crestSource && team.countryId === "turkey"));
  const engine = createSeasonEngine("turkey-super-lig-2026-27");
  assert.equal(engine.getFixtures().length, 306);
  assert.equal(engine.getProgress().totalMatches, 306);
});

test("Copa da Turquia documenta os 146 participantes oficiais e deixa explícita a adaptação atual", () => {
  const teams = getClubsForCompetition("turkey-cup-2026-27");
  const competition = getCompetitionById("turkey-cup-2026-27");
  const rules = getCompetitionRules("turkey-cup-2026-27");
  assert.equal(teams.length, 18);
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 18);
  assert.equal(rules.officialParticipants, 146);
  assert.equal(rules.managerAdaptation.participants, 18);
  const engine = createSeasonEngine("turkey-cup-2026-27");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 2);
  assert.ok(fixtures.every(match => match.phase === "preliminary"));
  assert.equal(engine.getProgress().totalMatches, 2);
});

test("Copa da Turquia avança para as oitavas após os dois jogos preliminares", () => {
  const engine = createSeasonEngine("turkey-cup-2026-27");
  const first = engine.getFixtures();
  assert.equal(engine.recordMatchResult(first[0].id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  assert.equal(engine.getFixtures().length, 2);
  assert.equal(engine.recordMatchResult(first[1].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  const next = engine.getFixtures();
  assert.equal(next.filter(match => match.phase === "round-of-16").length, 8);
  assert.equal(engine.getProgress().totalMatches, 10);
});
