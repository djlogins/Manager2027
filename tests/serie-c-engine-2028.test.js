import test from "node:test";
import assert from "node:assert/strict";
import { createSerieCSeasonEngine2028 } from "../js/core/serie-c-engine-2028.js";

const clubs = Array.from({ length: 28 }, (_, index) => ({
  id: "serie-c-club-" + String(index + 1).padStart(2, "0"),
  name: "Clube Série C " + String(index + 1).padStart(2, "0"),
  state: ["RJ", "SP", "MG", "PR", "RS", "BA", "CE"][index % 7]
}));

test("Série C 2028 começa com 28 clubes em dois grupos de 14 e 364 jogos na primeira fase", () => {
  const engine = createSerieCSeasonEngine2028({ seasonYear: 2028, clubs });
  const groups = engine.getGroups();
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.map(group => group.clubIds.length), [14, 14]);
  assert.equal(new Set(groups.flatMap(group => group.clubIds)).size, 28);
  assert.equal(engine.getFixtures().length, 364);
  assert.equal(engine.getRules().promotionPlaces, 4);
  assert.equal(engine.getRules().relegationPlaces, 6);
});

test("Série C 2028 libera dois quadrangulares, quatro acessos e seis rebaixamentos", () => {
  const engine = createSerieCSeasonEngine2028({ seasonYear: 2028, clubs });
  for (const match of engine.getFixtures()) {
    const result = engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 });
    assert.equal(result.ok, true);
  }
  let progress = engine.getProgress();
  assert.equal(progress.firstPhaseComplete, true);
  assert.equal(progress.relegated.length, 6);
  assert.equal(engine.getFixtures().length, 388);
  const secondPhaseMatches = engine.getFixtures().filter(match => String(match.id).includes("quadrangular"));
  assert.equal(secondPhaseMatches.length, 24);
  for (const match of engine.getFixtures().filter(match => match.id.includes("quadrangular"))) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 0, awayGoals: 0 }).ok, true);
  }
  progress = engine.getProgress();
  assert.equal(progress.secondPhaseComplete, true);
  assert.equal(progress.promoted.length, 4);
  const finalMatches = engine.getFixtures().filter(match => match.phase === "final");
  assert.equal(finalMatches.length, 2);
  assert.equal(engine.recordMatchResult(finalMatches[0].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(finalMatches[1].id, { homeGoals: 1, awayGoals: 0, homePenalties: 5, awayPenalties: 4 }).ok, true);
  progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 28);
  assert.equal(progress.promoted.length, 4);
  assert.equal(progress.relegated.length, 6);
  assert.equal(progress.totalMatches, 390);
});

test("Série C não aceita quantidade incorreta ou clubes duplicados", () => {
  assert.throws(() => createSerieCSeasonEngine2028({ seasonYear: 2028, clubs: clubs.slice(0, 24) }), /28 clubes/);
  assert.throws(() => createSerieCSeasonEngine2028({ seasonYear: 2028, clubs: [...clubs.slice(0, 27), clubs[0]] }), /28 clubes/);
});
