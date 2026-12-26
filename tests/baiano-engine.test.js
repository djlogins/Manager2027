import test from "node:test";
import assert from "node:assert/strict";
import { createBaianoSeasonEngine } from "../js/core/baiano-engine.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { baiano2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine, match, score = {}) {
  const result = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0, ...score });
  assert.equal(result.ok, true, `Falha ao registrar ${match.id}: ${result.reason}`);
}
function completeFirstPhase(engine) {
  const matches = engine.getAvailableMatches().filter(match => match.phase === "first");
  assert.equal(matches.length, 45);
  for (const match of matches) record(engine, match);
}
function completeKnockout(engine) {
  const semis = engine.getAvailableMatches().filter(match => match.phase === "semifinal");
  assert.equal(semis.length, 2);
  for (const match of semis) record(engine, match, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
  const final = engine.getAvailableMatches().filter(match => match.phase === "final");
  assert.equal(final.length, 1);
  record(engine, final[0], { homeGoals: 0, awayGoals: 0, homePenalties: 4, awayPenalties: 3 });
}

test("Baianão 2027 cadastra os dez participantes oficiais e gera as 45 partidas da primeira fase", () => {
  const engine = createBaianoSeasonEngine();
  const fixtures = engine.getFixtures();
  assert.equal(baiano2027Clubs.length, 10);
  assert.equal(getClubsForCompetition("baiano-2027").length, 10);
  assert.equal(fixtures.length, 45);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 45);
  assert.equal(new Set(fixtures.flatMap(match => [match.home, match.away])).size, 10);
  for (const club of baiano2027Clubs) {
    assert.equal(fixtures.filter(match => match.home === club.id || match.away === club.id).length, 9);
  }
  assert.equal(fixtures.filter(match => match.dateSource === "official-detailed").length, 25);
  assert.ok(fixtures.filter(match => match.dateSource === "official-window").every(match => Array.isArray(match.dateWindow)));
});

test("Baianão respeita os confrontos da tabela detalhada atualizada da FBF", () => {
  const engine = createBaianoSeasonEngine();
  const fixtures = engine.getFixtures();
  const find = (round, home, away) => fixtures.find(match => match.round === round && match.home === home && match.away === away);
  assert.ok(find(1, "vitoria", "feira-forte"));
  assert.ok(find(1, "bahia", "ssa"));
  assert.ok(find(2, "feira-forte", "jequie"));
  assert.ok(find(3, "juazeirense", "feira-forte"));
  assert.ok(find(4, "bahia", "juazeirense"));
  assert.ok(find(9, "ssa", "feira-forte"));
  assert.equal(fixtures.find(match => match.round === 1 && match.home === "vitoria").date, "2027-01-09");
  assert.equal(fixtures.find(match => match.round === 1 && match.home === "bahia").date, "2027-01-10");
  assert.equal(fixtures.find(match => match.round === 9 && match.home === "bahia").date, "2027-02-21");
});

test("semifinais e final só aparecem depois da fase anterior e são decididas nos pênaltis", () => {
  const engine = createBaianoSeasonEngine();
  assert.equal(engine.getAvailableMatches().length, 45);
  completeFirstPhase(engine);
  const progress = engine.getProgress();
  assert.equal(progress.firstPhaseComplete, true);
  assert.equal(progress.qualified.length, 4);
  assert.equal(progress.relegated.length, 2);
  assert.equal(engine.getAvailableMatches().filter(match => match.phase === "semifinal").length, 2);
  completeKnockout(engine);
  const finalProgress = engine.getProgress();
  assert.equal(finalProgress.competitionComplete, true);
  assert.ok(finalProgress.champion);
  assert.ok(finalProgress.runnerUp);
  assert.equal(finalProgress.finalRanking.length, 10);
  assert.equal(new Set(finalProgress.finalRanking).size, 10);
  assert.equal(finalProgress.phases.find(phase => phase.id === "final").state, "completed");
});

test("resultados de fases anteriores não podem ser alterados depois de registrar partidas dependentes", () => {
  const engine = createBaianoSeasonEngine();
  completeFirstPhase(engine);
  const semi = engine.getAvailableMatches().filter(match => match.phase === "semifinal");
  record(engine, semi[0], { homeGoals: 1, awayGoals: 0 });
  const first = engine.getFixtures()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 0, awayGoals: 2 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "dependent-results-exist");
});

test("integração geral de temporada reconhece o Baianão e distribui vagas estaduais", () => {
  const engine = createSeasonEngine("baiano-2027");
  completeFirstPhase(engine);
  completeKnockout(engine);
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  const places = engine.getNationalPlaces();
  assert.equal(places.places.copaDoNordeste2028.clubs.length, 2);
  assert.equal(places.places.copaDoNordeste2028.required, 3);
  assert.equal(places.places.copaDoNordeste2028.thirdByRNC, null);
  assert.equal(places.places.copaDoBrasil2028.clubs.length, 3);
  assert.equal(places.places.copaDoBrasil2028.conditionalFourth, progress.finalRanking[3]);
  assert.equal(places.places.brasileiraoSerieD2028.required, 3);
});

test("calendário do Baianão pode ser reutilizado em outra temporada sem alterar os saves", () => {
  const first = createSeasonEngine("baiano-2027");
  const next = createSeasonEngine("baiano-2027", [], { seasonYear: 2028 });
  assert.equal(first.getFixtures()[0].date, "2027-01-09");
  assert.equal(next.getFixtures()[0].date, "2028-01-09");
  assert.equal(first.getResults().length, 0);
  assert.equal(next.getResults().length, 0);
});

test("terceira vaga da Copa do Nordeste segue o melhor clube baiano no RNC 2027", () => {
  const engine = createBaianoSeasonEngine();
  completeFirstPhase(engine);
  completeKnockout(engine);
  const places = engine.getNationalPlaces({ nationalStatusByClub: {
    bahia: { rnc2027: 4 },
    vitoria: { rnc2027: 1 },
    jacuipense: { rnc2027: 12 }
  } });
  assert.equal(places.places.copaDoNordeste2028.thirdByRNC, "vitoria");
  assert.equal(places.places.copaDoNordeste2028.thirdPlaceStatus, "determined-from-rnc-2027");
});
