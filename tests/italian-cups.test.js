import test from "node:test";
import assert from "node:assert/strict";
import { getItalianCoppaItaliaParticipants, createItalianCoppaItaliaSeasonEngine } from "../js/core/italian-coppa-italia-engine.js";
import { createItalianSupercoppaSeasonEngine } from "../js/core/italian-supercoppa-engine.js";

test("Coppa Italia 2026/27 reúne 44 clubes e sete fases", () => {
  const participants = getItalianCoppaItaliaParticipants();
  assert.ok(participants);
  assert.equal(participants.all.length, 44);
  assert.equal(participants.preliminary.length, 8);
  assert.equal(participants.direct.length, 28);
  assert.equal(participants.bye.length, 8);
  assert.ok(participants.bye.some(club => club.id === "roma"));
  assert.ok(participants.preliminary.some(club => club.id === "itc-catania"));
  const engine = createItalianCoppaItaliaSeasonEngine();
  const progress = engine.getProgress();
  assert.equal(progress.phases.length, 1);
  assert.equal(progress.phases[0].id, "preliminary");
  assert.equal(progress.phases[0].matches.length, 4);
  assert.deepEqual([progress.phases[0].matches[0].home, progress.phases[0].matches[0].away], ["itb-ascoli","itc-potenza"]);
  assert.equal(progress.clubs, 44);
});

test("Coppa Italia resolve empate no jogo preliminar por pênaltis", () => {
  const engine = createItalianCoppaItaliaSeasonEngine();
  const first = engine.getAvailableMatches()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
  assert.equal(result.ok, true);
  assert.equal(engine.getResults().length, 1);
});

test("Supercoppa Italiana 2026/27 tem Inter x Lazio em partida única", () => {
  const engine = createItalianSupercoppaSeasonEngine();
  const [match] = engine.getAvailableMatches();
  assert.equal(match.home, "inter");
  assert.equal(match.away, "lazio");
  assert.equal(match.date, "2026-12-22");
  assert.equal(match.allowExtraTime, true);
});

test("Supercoppa exige prorrogação e pênaltis se o empate persistir", () => {
  const engine = createItalianSupercoppaSeasonEngine();
  const match = engine.getAvailableMatches()[0];
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1 }).reason, "draw-requires-extra-time");
  const result = engine.recordMatchResult(match.id, {
    homeGoals: 1, awayGoals: 1, extraTimeHomeGoals: 0, extraTimeAwayGoals: 0, homePenalties: 5, awayPenalties: 4
  });
  assert.equal(result.ok, true);
  assert.equal(engine.getProgress().champion, "inter");
});
