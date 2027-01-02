import test from "node:test";
import assert from "node:assert/strict";
import { armeniaPremierLeagueClubs2026_27, armeniaCupOnlyClubs2026_27 } from "../js/data/armenia-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("IDBank Armenian Premier League 2026/27 tem os 12 clubes oficiais e três voltas", () => {
  const teams = getClubsForCompetition("armenia-premier-league-2026-27");
  const competition = getCompetitionById("armenia-premier-league-2026-27");
  const rules = getCompetitionRules("armenia-premier-league-2026-27");
  assert.equal(armeniaPremierLeagueClubs2026_27.length, 12);
  assert.equal(teams.length, 12);
  assert.equal(new Set(teams.map(team => team.id)).size, 12);
  assert.equal(competition.status, "available");
  assert.equal(competition.relegationPlaces, 0);
  assert.equal(rules.firstPhase.rounds, 33);
  assert.equal(rules.firstPhase.matches, 198);
  assert.equal(rules.relegation.places, 0);
  assert.ok(teams.every(team => team.countryId === "armenia" && /^https:\/\//.test(team.crestSource)));
  const engine = createSeasonEngine("armenia-premier-league-2026-27");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 198);
  assert.equal(engine.getProgress().totalMatches, 198);
  for (const team of teams) assert.equal(fixtures.filter(match => match.home === team.id || match.away === team.id).length, 33);
});

test("Armenian Cup 2026/27 cadastra os 21 participantes ativos e os cinco jogos preliminares", () => {
  const teams = getClubsForCompetition("armenia-cup-2026-27");
  const competition = getCompetitionById("armenia-cup-2026-27");
  const rules = getCompetitionRules("armenia-cup-2026-27");
  assert.equal(armeniaPremierLeagueClubs2026_27.length, 12);
  assert.equal(armeniaCupOnlyClubs2026_27.length, 9);
  assert.equal(teams.length, 21);
  assert.equal(new Set(teams.map(team => team.id)).size, 21);
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 21);
  assert.equal(rules.knockout.matches, 20);
  assert.ok(teams.every(team => /^https:\/\//.test(team.crestSource)));
  const engine = createSeasonEngine("armenia-cup-2026-27");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 5);
  assert.ok(fixtures.every(match => match.phase === "preliminary"));
});

test("Armenian Cup avança da preliminar à final com 20 partidas em jogo único", () => {
  const engine = createSeasonEngine("armenia-cup-2026-27");
  for (const match of engine.getFixtures()) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  assert.equal(engine.getFixtures().filter(match => match.phase === "round-of-16").length, 8);
  for (const match of engine.getFixtures().filter(match => match.phase === "round-of-16")) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  assert.equal(engine.getFixtures().filter(match => match.phase === "quarter-final").length, 4);
  for (const match of engine.getFixtures().filter(match => match.phase === "quarter-final")) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  assert.equal(engine.getFixtures().filter(match => match.phase === "semi-final").length, 2);
  for (const match of engine.getFixtures().filter(match => match.phase === "semi-final")) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  assert.equal(engine.getFixtures().filter(match => match.phase === "final").length, 1);
  const final = engine.getFixtures().find(match => match.phase === "final");
  assert.equal(engine.recordMatchResult(final.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.getProgress().competitionComplete, true);
  assert.equal(engine.getProgress().totalMatches, 20);
});
