import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";

function recordAll(engine, fixtures, score = { homeGoals: 1, awayGoals: 0 }) {
  for (const match of fixtures) {
    const result = engine.recordMatchResult(match.id, score);
    assert.equal(result.ok, true, match.id + ": " + result.reason);
  }
}
function finishRegional(id, savedResults, seasonYear = 2027) {
  const engine = createSeasonEngine(id, savedResults, { seasonYear });
  recordAll(engine, engine.getFixtures());
  const qf = engine.getAvailableMatches().filter(match => match.phase === "quarterfinal");
  for (const match of qf) {
    const result = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 });
    assert.equal(result.ok, true);
  }
  const final = engine.getAvailableMatches().filter(match => match.phase === "regional-final");
  assert.equal(final.length, 2);
  assert.equal(engine.recordMatchResult(final[0].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(final[1].id, { homeGoals: 0, awayGoals: 1 }).ok, true);
  return engine.getResults();
}

test("Copa Verde aguarda os dois campeões regionais", () => {
  const engine = createSeasonEngine("copa-verde-2027");
  assert.equal(engine.getFixtures().length, 0);
  assert.equal(engine.getProgress().competitionComplete, false);
  assert.ok(engine.getCoverage().includes("REC da Copa Verde 2026"));
});

test("final da Copa Verde é criada quando Copa Norte e Centro-Oeste têm campeões", () => {
  const northResults = finishRegional("copa-norte-2027", []);
  const allResults = [...northResults];
  const centerResults = finishRegional("copa-centro-oeste-2027", allResults);
  allResults.push(...centerResults.filter(item => !allResults.some(existing => existing.matchId === item.matchId)));
  const engine = createSeasonEngine("copa-verde-2027", allResults);
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 2);
  assert.equal(fixtures[0].home, createSeasonEngine("copa-norte-2027", allResults).getProgress().champion);
  assert.equal(fixtures[0].away, createSeasonEngine("copa-centro-oeste-2027", allResults).getProgress().champion);
  assert.equal(fixtures[0].date, "2027-06-03");
  assert.equal(fixtures[1].date, "2027-06-07");
  assert.equal(engine.getStatistics().matches, 2);
});

test("campeão geral é definido por pontos, saldo e pênaltis", () => {
  const northResults = finishRegional("copa-norte-2027", []);
  const allResults = [...northResults];
  const centerResults = finishRegional("copa-centro-oeste-2027", allResults);
  allResults.push(...centerResults.filter(item => !allResults.some(existing => existing.matchId === item.matchId)));
  const engine = createSeasonEngine("copa-verde-2027", allResults);
  const [first, second] = engine.getFixtures();
  assert.equal(engine.recordMatchResult(first.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(second.id, { homeGoals: 1, awayGoals: 0 }).reason, "tied-points-and-goal-difference-require-penalties");
  assert.equal(engine.recordMatchResult(second.id, { homeGoals: 1, awayGoals: 0, homePenalties: 3, awayPenalties: 4 }).ok, true);
  assert.equal(engine.getProgress().competitionComplete, true);
  assert.equal(engine.getProgress().finalRanking.length, 2);
  assert.equal(engine.getProgress().champion, first.home);
});

test("Copa Verde desloca datas e identificadores para temporadas futuras", () => {
  const northResults = finishRegional("copa-norte-2027", [], 2028);
  const allResults = [...northResults];
  const centerResults = finishRegional("copa-centro-oeste-2027", allResults, 2028);
  allResults.push(...centerResults.filter(item => !allResults.some(existing => existing.matchId === item.matchId)));
  const engine = createSeasonEngine("copa-verde-2027", allResults, { seasonYear: 2028 });
  assert.equal(engine.getFixtures()[0].date, "2028-06-03");
  assert.ok(engine.getFixtures()[0].id.includes("2028"));
});
