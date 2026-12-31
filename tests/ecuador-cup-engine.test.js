import test from "node:test";
import assert from "node:assert/strict";
import { createEcuadorCopaDeLaLigaEngine } from "../js/core/ecuador-cup-engine.js";

const teams = Array.from({ length: 16 }, (_, index) => ({ id: `ecu-${index + 1}`, name: `Clube ${index + 1}` }));

test("Copa de la Liga começa com quatro grupos de quatro e 24 jogos", () => {
  const engine = createEcuadorCopaDeLaLigaEngine({ teams });
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 24);
  assert.equal(engine.getGroups().length, 4);
  assert.deepEqual(engine.getGroups().map(group => group.clubIds.length), [4, 4, 4, 4]);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 24);
});

test("Copa de la Liga libera quartas, semifinais e final e registra campeão e vice", () => {
  const engine = createEcuadorCopaDeLaLigaEngine({ teams });
  const recordAll = (matches, firstLegScore = [1, 0], secondLegScore = [0, 0]) => {
    for (const match of matches) {
      const score = match.leg === 2 ? secondLegScore : firstLegScore;
      const result = engine.recordMatchResult(match.id, { homeGoals: score[0], awayGoals: score[1] });
      assert.equal(result.ok, true, `falha ao registrar ${match.id}: ${result.reason}`);
    }
  };
  recordAll(engine.getFixtures().filter(match => match.phase === "fase-de-grupos"), [1, 0]);
  let fixtures = engine.getFixtures();
  assert.equal(fixtures.filter(match => match.phase === "quartas").length, 8);
  recordAll(fixtures.filter(match => match.phase === "quartas"));
  fixtures = engine.getFixtures();
  assert.equal(fixtures.filter(match => match.phase === "semifinal").length, 4);
  recordAll(fixtures.filter(match => match.phase === "semifinal"));
  fixtures = engine.getFixtures();
  assert.equal(fixtures.filter(match => match.phase === "final").length, 2);
  recordAll(fixtures.filter(match => match.phase === "final"));
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.ok(progress.runnerUp);
  assert.notEqual(progress.champion, progress.runnerUp);
});

test("Copa de la Liga rejeita elenco diferente de 16 clubes ou duplicado", () => {
  assert.throws(() => createEcuadorCopaDeLaLigaEngine({ teams: teams.slice(0, 15) }), /16 clubes/);
  assert.throws(() => createEcuadorCopaDeLaLigaEngine({ teams: [...teams.slice(0, 15), teams[0]] }), /16 clubes/);
});
