import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";

function record(engine, match, score = {}) {
  const payload = { homeGoals: 1, awayGoals: 0, ...score };
  const result = engine.recordMatchResult(match.id, payload);
  assert.equal(result.ok, true, `Falha ao registrar ${match.id}: ${result.reason}`);
}

function completeSeason(engine, competitionId) {
  for (let step = 0; step < 10; step++) {
    const recorded = new Set(engine.getResults().map(item => item.matchId));
    const pending = engine.getAvailableMatches().filter(match => !recorded.has(match.id));
    if (!pending.length) return engine.getProgress();

    for (const match of pending) {
      if (competitionId === "paulista-a1-2027" && match.phase === "final") {
        if (match.leg === 2) record(engine, match, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
        else record(engine, match, { homeGoals: 1, awayGoals: 1 });
      } else if ((match.phase === "semifinal" || match.phase === "taca-rio") && match.leg === 1) {
        record(engine, match, { homeGoals: 2, awayGoals: 0 });
      } else if ((match.phase === "semifinal" || match.phase === "taca-rio") && match.leg === 2) {
        record(engine, match, { homeGoals: 0, awayGoals: 1 });
      } else {
        record(engine, match);
      }
    }
  }
  throw new Error("A temporada não terminou dentro do limite de etapas.");
}

test("Carioca: partidas cruzadas alimentam as duas classificações", () => {
  const engine = createSeasonEngine("carioca-2027");
  const firstPhase = engine.getAvailableMatches().filter(match => match.phase === "taça-guanabara");
  assert.equal(firstPhase.length, 36);
  for (const match of firstPhase) record(engine, match);

  const groupA = engine.getStandings("A");
  const groupB = engine.getStandings("B");
  assert.equal(groupA.length, 6);
  assert.equal(groupB.length, 6);
  assert.ok(groupA.every(row => row.played === 6));
  assert.ok(groupB.every(row => row.played === 6));
  const totalPoints = [...groupA, ...groupB].reduce((sum, row) => sum + row.points, 0);
  assert.equal(totalPoints, 108);
});

test("Carioca: completa Grupo X, mata-matas, finais e classificação geral", () => {
  const engine = createSeasonEngine("carioca-2027");
  const progress = completeSeason(engine, "carioca-2027");
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 12);
  assert.equal(new Set(progress.finalRanking).size, 12);
  assert.equal(progress.groupXClubs.length, 4);
  assert.equal(progress.groupXStandings.length, 4);
  assert.ok(progress.relegated);
  assert.ok(progress.champion);
  assert.ok(progress.tacaRioChampion);
});

test("Paulistão: completa mata-matas, final em dois jogos e classificação geral", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  const progress = completeSeason(engine, "paulista-a1-2027");
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 16);
  assert.equal(new Set(progress.finalRanking).size, 16);
  assert.ok(progress.champion);
  assert.equal(progress.relegated.length, 2);
});

test("Resultados posteriores impedem alteração retroativa da primeira fase", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  completeSeason(engine, "paulista-a1-2027");
  const first = engine.getFixtures()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 0, awayGoals: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "dependent-results-exist");
});

test("Pênaltis não podem ser lançados na primeira fase", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  const first = engine.getFixtures()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 1, awayGoals: 1, homePenalties: 4, awayPenalties: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "penalties-not-allowed");
});
