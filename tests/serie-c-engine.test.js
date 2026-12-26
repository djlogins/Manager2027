import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";

function recordAll(engine, matches, score = { homeGoals: 1, awayGoals: 0 }) {
  for (const match of matches) {
    const result = engine.recordMatchResult(match.id, score);
    assert.equal(result.ok, true, `Falha em ${match.id}: ${result.reason}`);
  }
}

test("Série C: primeira fase tem 24 clubes, 23 rodadas e 276 confrontos únicos", () => {
  const engine = createSeasonEngine("brasileirao-serie-c-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 276);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 23);
  for (let round = 1; round <= 23; round++) assert.equal(fixtures.filter(match => match.round === round).length, 12);
  const pairs = fixtures.map(match => [match.home, match.away].sort().join("|"));
  assert.equal(new Set(pairs).size, 276);
  assert.equal(engine.getStandings().length, 24);
  assert.ok(fixtures.every(match => match.date >= "2027-04-04" && match.date <= "2027-10-31"));
  assert.ok(fixtures.every(match => match.date < "2027-06-19" || match.date > "2027-07-10"));
});

test("Série C: oito classificados, dois rebaixados e quadrangulares com turno e returno", () => {
  const engine = createSeasonEngine("brasileirao-serie-c-2027");
  const first = engine.getFixtures();
  recordAll(engine, first);
  const progress = engine.getProgress();
  assert.equal(progress.firstPhaseComplete, true);
  assert.equal(progress.qualified.length, 8);
  assert.equal(progress.relegated.length, 2);
  assert.equal(new Set(progress.qualified).size, 8);
  assert.equal(new Set(progress.relegated).size, 2);
  assert.equal(progress.groups.length, 2);
  assert.ok(progress.groups.every(group => group.clubIds.length === 4));
  const second = engine.getFixtures().filter(match => match.phase === "quadrangular");
  assert.equal(second.length, 24);
  for (const group of progress.groups) {
    const games = second.filter(match => match.group === group.id);
    assert.equal(games.length, 12);
    assert.equal(new Set(games.map(match => [match.home, match.away].sort().join("|"))).size, 6);
    for (const pair of new Set(games.map(match => [match.home, match.away].sort().join("|")))) {
      assert.equal(games.filter(match => [match.home, match.away].sort().join("|") === pair).length, 2);
    }
  }
});

test("Série C: quatro acessos e final em ida e volta com decisão por pênaltis", () => {
  const engine = createSeasonEngine("brasileirao-serie-c-2027");
  recordAll(engine, engine.getFixtures().filter(match => match.phase === "first"));
  const second = engine.getFixtures().filter(match => match.phase === "quadrangular");
  recordAll(engine, second);
  const progress = engine.getProgress();
  assert.equal(progress.promoted.length, 4);
  assert.equal(new Set(progress.promoted).size, 4);
  assert.equal(progress.finalists.length, 2);
  assert.equal(progress.phases.find(phase => phase.id === "quadrangular").state, "completed");
  const final = engine.getFixtures().filter(match => match.phase === "final");
  assert.equal(final.length, 2);
  assert.deepEqual(final.map(match => match.date), ["2027-10-25", "2027-10-31"]);
  assert.equal(final[0].home, final[1].away);
  assert.equal(final[0].away, final[1].home);
  recordAll(engine, [final[0]], { homeGoals: 1, awayGoals: 0 });
  assert.equal(engine.recordMatchResult(final[1].id, { homeGoals: 0, awayGoals: 1, homePenalties: 5, awayPenalties: 4 }).ok, true);
  const completed = engine.getProgress();
  assert.equal(completed.phases.find(phase => phase.id === "final").state, "completed");
  assert.equal(completed.competitionComplete, true);
  assert.equal(completed.champion, final[1].home);
  assert.equal(completed.finalRanking.length, 24);
  assert.equal(engine.getFixtures().length, 302);
});

test("Série C: resultados salvos são recuperados e impedem edição retroativa da primeira fase", () => {
  const initial = createSeasonEngine("brasileirao-serie-c-2027");
  const first = initial.getFixtures()[0];
  assert.equal(initial.recordMatchResult(first.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  const restored = createSeasonEngine("brasileirao-serie-c-2027", initial.getResults());
  assert.equal(restored.getResults().length, 1);
  assert.equal(restored.getFixtures().find(match => match.id === first.id).status, "played");
  recordAll(restored, restored.getFixtures().filter(match => match.phase === "first" && match.id !== first.id));
  const groupMatch = restored.getFixtures().find(match => match.phase === "quadrangular");
  assert.ok(groupMatch);
  assert.equal(restored.recordMatchResult(groupMatch.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(restored.recordMatchResult(first.id, { homeGoals: 0, awayGoals: 1 }).reason, "dependent-results-exist");
});
