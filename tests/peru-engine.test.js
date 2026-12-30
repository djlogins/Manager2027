import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Liga 1 Peru 2027: 18 clubes e 306 partidas regulares", () => {
  const engine = createSeasonEngine("peru-liga-1-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 306);
  assert.equal(new Set(fixtures.map(m => m.id)).size, 306);
  assert.equal(fixtures.filter(m => m.phase === "apertura").length, 153);
  assert.equal(fixtures.filter(m => m.phase === "clausura").length, 153);
  assert.equal(engine.getStandings().length, 18);
  assert.equal(engine.getProgress().phases.length, 2);
});

test("Liga 1 Peru: cada clube disputa 17 jogos em cada torneio", () => {
  const engine = createSeasonEngine("peru-liga-1-2027");
  for (const phase of ["apertura", "clausura"]) {
    const fixtures = engine.getFixtures().filter(m => m.phase === phase);
    for (const club of engine.getStandings().map(row => row.clubId)) {
      assert.equal(fixtures.filter(m => m.home === club || m.away === club).length, 17, `${club} em ${phase}`);
    }
  }
});

test("Liga 1 Peru: rejeita placar inválido e registra resultado válido", () => {
  const engine = createSeasonEngine("peru-liga-1-2027");
  const match = engine.getFixtures()[0];
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: -1, awayGoals: 0 }).ok, false);
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 1 }).ok, true);
  assert.equal(engine.getStandings().reduce((sum, row) => sum + row.played, 0), 2);
});

test("Liga 1 Peru: gera Play-Offs jogáveis no cenário de bicampeão e aloca vagas continentais", () => {
  const engine = createSeasonEngine("peru-liga-1-2027");
  for (const match of engine.getFixtures()) {
    const result = engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 });
    assert.equal(result.ok, true);
  }
  const progress = engine.getProgress();
  assert.equal(progress.aperturaChampion, progress.clausuraChampion);
  assert.equal(progress.phases.find(phase => phase.id === "playoffs").matches.length, 2);
  const firstLeg = engine.getAvailableMatches().find(match => match.id.endsWith("-ida"));
  const secondLeg = engine.getAvailableMatches().find(match => match.id.endsWith("-volta"));
  assert.ok(firstLeg && secondLeg);
  assert.equal(engine.recordMatchResult(firstLeg.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(secondLeg.id, { homeGoals: 1, awayGoals: 0, homePenalties: 4, awayPenalties: 3 }).ok, true);
  const finalLegs = engine.getAvailableMatches().filter(match => match.phase === "playoff-fase-2");
  assert.equal(finalLegs.length, 2);
  for (const match of finalLegs) {\n    const score = match.leg === 2 ? { homeGoals: 1, awayGoals: 0, homePenalties: 4, awayPenalties: 3 } : { homeGoals: 1, awayGoals: 0 };\n    assert.equal(engine.recordMatchResult(match.id, score).ok, true);\n  }
  const places = engine.getNationalPlaces();
  assert.equal(places.status, "completed");
  assert.equal(places.places.copaLibertadores2028.clubs.length, 4);
  assert.equal(places.places.copaSulAmericana2028.clubs.length, 4);
});
