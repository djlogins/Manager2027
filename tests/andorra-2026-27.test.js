import test from "node:test";
import assert from "node:assert/strict";
import { andorraPrimeraDivisioClubs2026_27, andorraCopaOnlyClubs2026_27 } from "../js/data/andorra-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Primera Divisió 2026/27 tem os dez clubes oficiais e nenhum rebaixamento no Manager2027", () => {
  const teams = getClubsForCompetition("andorra-primera-divisio-2026-27");
  const competition = getCompetitionById("andorra-primera-divisio-2026-27");
  const rules = getCompetitionRules("andorra-primera-divisio-2026-27");
  assert.equal(teams.length, 10);
  assert.equal(new Set(teams.map(team => team.id)).size, 10);
  assert.equal(competition.status, "available");
  assert.equal(competition.relegationPlaces, 0);
  assert.equal(rules.firstPhase.rounds, 27);
  assert.equal(rules.firstPhase.matches, 135);
  assert.equal(rules.relegation.places, 0);
  assert.ok(teams.every(team => team.countryId === "andorra" && /^https:\/\//.test(team.crestSource)));
  const engine = createSeasonEngine("andorra-primera-divisio-2026-27");
  assert.equal(engine.getFixtures().length, 135);
  assert.equal(engine.getProgress().totalMatches, 135);
});

test("Copa Constitució 2027 contém os 16 participantes oficiais, inclusive os seis clubes extras", () => {
  const teams = getClubsForCompetition("andorra-copa-constitucio-2027");
  const competition = getCompetitionById("andorra-copa-constitucio-2027");
  const rules = getCompetitionRules("andorra-copa-constitucio-2027");
  assert.equal(andorraPrimeraDivisioClubs2026_27.length, 10);
  assert.equal(andorraCopaOnlyClubs2026_27.length, 6);
  assert.equal(teams.length, 16);
  assert.equal(new Set(teams.map(team => team.id)).size, 16);
  assert.equal(competition.status, "available");
  assert.equal(competition.participantCount, 16);
  assert.equal(rules.knockout.matches, 15);
  assert.ok(teams.every(team => /^https:\/\//.test(team.crestSource)));
  const engine = createSeasonEngine("andorra-copa-constitucio-2027");
  assert.equal(engine.getFixtures().length, 8);
  assert.ok(engine.getFixtures().every(match => match.phase === "round-of-16"));
});

test("Copa Constitució avança dinamicamente das oitavas às quartas após oito vencedores", () => {
  const engine = createSeasonEngine("andorra-copa-constitucio-2027");
  const firstRound = engine.getFixtures();
  for (const match of firstRound) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  const next = engine.getFixtures();
  assert.equal(next.filter(match => match.phase === "quarter-final").length, 4);
  assert.equal(engine.getProgress().totalMatches, 12);
});
