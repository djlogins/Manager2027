import test from "node:test";
import assert from "node:assert/strict";
import { createAmazonenseSeasonEngine } from "../js/core/amazonense-engine.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { amazonense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine, match, score = {}) {
  const result = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0, ...score });
  assert.equal(result.ok, true, `Falha ao registrar ${match.id}: ${result.reason}`);
}
function completeFirstPhase(engine) {
  const matches = engine.getAvailableMatches().filter(match => match.phase === "first");
  assert.equal(matches.length, 28);
  for (const match of matches) record(engine, match);
}
function completePlayoffs(engine) {
  const matches = engine.getAvailableMatches().filter(match => match.phase === "playoff");
  assert.equal(matches.length, 4);
  record(engine, matches[0], { homeGoals: 0, awayGoals: 0 });
  record(engine, matches[1], { homeGoals: 0, awayGoals: 0 });
  record(engine, matches[2], { homeGoals: 1, awayGoals: 1 });
  record(engine, matches[3], { homeGoals: 1, awayGoals: 0 });
}
function completeSemifinals(engine) {
  const matches = engine.getAvailableMatches().filter(match => match.phase === "semifinal");
  assert.equal(matches.length, 4);
  record(engine, matches[0], { homeGoals: 1, awayGoals: 0 });
  record(engine, matches[1], { homeGoals: 1, awayGoals: 0 });
  record(engine, matches[2], { homeGoals: 0, awayGoals: 1, homePenalties: 4, awayPenalties: 5 });
  record(engine, matches[3], { homeGoals: 0, awayGoals: 1, homePenalties: 3, awayPenalties: 4 });
}

test("Barezão 2027 registra oito participantes e as 28 partidas oficiais da primeira fase", () => {
  const engine = createAmazonenseSeasonEngine();
  const fixtures = engine.getFixtures();
  assert.equal(amazonense2027Clubs.length, 8);
  assert.equal(getClubsForCompetition("amazonense-2027").length, 8);
  assert.equal(fixtures.length, 28);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 28);
  assert.equal(new Set(fixtures.flatMap(match => [match.home, match.away])).size, 8);
  for (const club of amazonense2027Clubs) {
    assert.equal(fixtures.filter(match => match.home === club.id || match.away === club.id).length, 7);
  }
  assert.ok(fixtures.every(match => match.dateSource === "official-detailed"));
});

test("primeiras rodadas preservam os confrontos, datas e horários publicados pela FAF", () => {
  const fixtures = createAmazonenseSeasonEngine().getFixtures();
  const find = (round, home, away) => fixtures.find(match => match.round === round && match.home === home && match.away === away);
  assert.equal(find(1, "nacional-am", "fast-clube")?.date, "2027-01-09");
  assert.equal(find(1, "nacional-am", "fast-clube")?.time, "17:00");
  assert.equal(find(1, "amazonas", "itacoatiara")?.time, "20:00");
  assert.equal(find(2, "itacoatiara", "manaus")?.date, "2027-01-13");
  assert.equal(find(3, "manauara", "itacoatiara")?.date, "2027-01-16");
  assert.equal(find(4, "nacional-am", "manauara")?.date, "2027-01-24");
  assert.equal(find(5, "princesa-solimoes", "nacional-am")?.date, "2027-01-30");
  assert.equal(find(6, "manaus", "manauara")?.date, "2027-02-15");
  assert.equal(find(7, "itacoatiara", "nacional-am")?.date, "2027-02-20");
  assert.equal(find(7, "itacoatiara", "nacional-am")?.time, undefined);
});

test("os playoffs aplicam a vantagem da melhor campanha em empate no agregado", () => {
  const engine = createAmazonenseSeasonEngine();
  completeFirstPhase(engine);
  const progress = engine.getProgress();
  assert.equal(progress.firstPhaseComplete, true);
  assert.equal(progress.directSemiFinalists.length, 2);
  assert.equal(progress.playoffTeams.length, 4);
  assert.equal(progress.preserved, progress.firstPhaseStandings[6].clubId);
  assert.deepEqual(progress.relegated, [progress.firstPhaseStandings[7].clubId]);
  completePlayoffs(engine);
  const next = engine.getProgress();
  assert.equal(next.phases.find(phase => phase.id === "playoff").state, "completed");
  assert.equal(engine.getAvailableMatches().filter(match => match.phase === "semifinal").length, 4);
});

test("semifinais exigem pênaltis no empate agregado e a final é decidida em jogo único", () => {
  const engine = createAmazonenseSeasonEngine();
  completeFirstPhase(engine);
  completePlayoffs(engine);
  completeSemifinals(engine);
  const progress = engine.getProgress();
  assert.equal(progress.phases.find(phase => phase.id === "semifinal").state, "completed");
  const final = engine.getAvailableMatches().filter(match => match.phase === "final");
  assert.equal(final.length, 1);
  record(engine, final[0], { homeGoals: 1, awayGoals: 1, homePenalties: 4, awayPenalties: 3 });
  const completed = engine.getProgress();
  assert.equal(completed.competitionComplete, true);
  assert.ok(completed.champion);
  assert.ok(completed.runnerUp);
  assert.equal(completed.finalRanking.length, 8);
  assert.equal(new Set(completed.finalRanking).size, 8);
});

test("resultados da primeira fase não podem ser reescritos após jogos eliminatórios dependentes", () => {
  const engine = createAmazonenseSeasonEngine();
  completeFirstPhase(engine);
  const first = engine.getFixtures()[0];
  const playoff = engine.getAvailableMatches().find(match => match.phase === "playoff");
  record(engine, playoff);
  const result = engine.recordMatchResult(first.id, { homeGoals: 0, awayGoals: 2 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "dependent-results-exist");
});

test("integração de temporada reconhece o Barezão e mantém datas ao mudar o ano da carreira", () => {
  const current = createSeasonEngine("amazonense-2027");
  const next = createSeasonEngine("amazonense-2027", [], { seasonYear: 2028 });
  assert.equal(current.getFixtures()[0].date, "2027-01-09");
  assert.equal(next.getFixtures()[0].date, "2028-01-09");
  assert.equal(current.getResults().length, 0);
  assert.equal(next.getResults().length, 0);
  assert.equal(current.getStatistics().matches, 37);
});
