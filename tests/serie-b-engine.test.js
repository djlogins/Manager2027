import test from "node:test";
import assert from "node:assert/strict";
import { createSerieBSeasonEngine } from "../js/core/serie-b-engine.js";

const teams = Array.from({ length: 20 }, (_, index) => ({
  id: "serie-b-club-" + String(index + 1).padStart(2, "0"),
  name: "Clube Série B " + String(index + 1).padStart(2, "0")
}));
const roundIntervals = Array.from({ length: 37 }, (_, index) => [5, 13, 21, 29].includes(index) ? 3 : 7);

test("Série B mantém 20 clubes, 38 rodadas e quatro vagas de acesso", () => {
  const engine = createSerieBSeasonEngine({ seasonYear: 2027, teams, roundIntervals });
  assert.equal(engine.getFixtures().length, 380);
  assert.equal(engine.getRules().directPromotionPlaces, 2);
  assert.deepEqual(engine.getRules().accessPlayoffPlaces, [3, 4, 5, 6]);
  assert.equal(engine.getFixtures().map(match => match.date).sort().at(-1), "2027-11-18");
});

test("Série B libera playoffs 3º x 6º e 4º x 5º, com quatro acessos e quatro rebaixamentos", () => {
  const engine = createSerieBSeasonEngine({ seasonYear: 2027, teams, roundIntervals });
  for (const match of engine.getFixtures()) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 }).ok, true);
  }
  let progress = engine.getProgress();
  assert.equal(progress.competitionComplete, false);
  assert.equal(engine.getFixtures().length, 384);
  const playoffs = engine.getFixtures().filter(match => match.phase === "playoff");
  assert.equal(playoffs.length, 4);
  assert.deepEqual([...new Set(playoffs.map(match => match.date))].sort(), ["2027-11-23", "2027-11-27"]);
  for (const match of playoffs.filter(item => item.leg === 1)) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 }).ok, true);
  }
  for (const match of playoffs.filter(item => item.leg === 2)) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0, homePenalties: 5, awayPenalties: 4 }).ok, true);
  }
  progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.promoted.length, 4);
  assert.equal(progress.relegated.length, 4);
  assert.equal(progress.finalRanking.length, 20);
  assert.equal(progress.totalMatches, 384);
});

test("Série B exige decisão por pênaltis quando o agregado termina empatado", () => {
  const engine = createSerieBSeasonEngine({ seasonYear: 2028, teams });
  for (const match of engine.getFixtures()) engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 });
  const firstLeg = engine.getFixtures().find(match => match.phase === "playoff" && match.tieId === "playoff-1" && match.leg === 1);
  const secondLeg = engine.getFixtures().find(match => match.phase === "playoff" && match.tieId === "playoff-1" && match.leg === 2);
  engine.recordMatchResult(firstLeg.id, { homeGoals: 0, awayGoals: 0 });
  assert.equal(engine.recordMatchResult(secondLeg.id, { homeGoals: 0, awayGoals: 0 }).reason, "penalties-required");
});
