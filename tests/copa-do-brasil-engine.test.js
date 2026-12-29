import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { copaDoBrasil2027Participants, copaDoBrasil2027FirstRound } from "../js/data/copa-do-brasil-2027.js";

const playSingle = (engine, matches, score = { homeGoals: 1, awayGoals: 0 }) => {
  for (const match of matches) {
    const result = engine.recordMatchResult(match.id, score);
    assert.equal(result.ok, true, result.reason);
  }
};
const playTwoLegs = (engine, matches) => {
  const ties = new Map();
  for (const match of matches) {
    if (!ties.has(match.tieId)) ties.set(match.tieId, []);
    ties.get(match.tieId).push(match);
  }
  for (const tie of ties.values()) {
    tie.sort((a,b) => a.leg - b.leg);
    assert.equal(engine.recordMatchResult(tie[0].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
    assert.equal(engine.recordMatchResult(tie[1].id, { homeGoals: 0, awayGoals: 1 }).ok, true);
  }
};

test("Copa do Brasil 2027 tem 128 participantes únicos com entrada nas fases oficiais", () => {
  assert.equal(copaDoBrasil2027Participants.length, 128);
  assert.equal(new Set(copaDoBrasil2027Participants.map(club => club.id)).size, 128);
  assert.deepEqual(
    [1,2,3,5].map(phase => copaDoBrasil2027Participants.filter(club => club.entryPhase === phase).length),
    [40,60,8,20]
  );
  assert.equal(copaDoBrasil2027FirstRound.length, 20);
  const firstRoundIds = copaDoBrasil2027FirstRound.flatMap(match => [match.home, match.away]);
  assert.equal(new Set(firstRoundIds).size, 40);
  assert.deepEqual(
    [...firstRoundIds].sort(),
    copaDoBrasil2027Participants.filter(club => club.entryPhase === 1).map(club => club.id).sort()
  );
});

test("primeira fase usa os 20 confrontos oficiais e jogo único com pênaltis", () => {
  const engine = createSeasonEngine("copa-do-brasil-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 20);
  assert.equal(fixtures[0].date, "2027-01-06");
  assert.equal(fixtures[0].dateSource, "official-cbf-detailed-table");
  assert.equal(fixtures[0].allowPenalties, true);
  assert.equal(engine.getProgress().phases[0].name, "1ª fase");
  assert.equal(engine.recordMatchResult(fixtures[0].id, { homeGoals: 1, awayGoals: 1 }).reason, "draw-requires-penalties");
  assert.equal(engine.recordMatchResult(fixtures[0].id, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 }).ok, true);
});

test("as nove fases concluem os 157 jogos e definem campeão", () => {
  const engine = createSeasonEngine("copa-do-brasil-2027");
  const phase1 = engine.getAvailableMatches().filter(match => match.round === 1);
  playSingle(engine, phase1);
  const phase2 = engine.getAvailableMatches().filter(match => match.round === 2);
  assert.equal(phase2.length, 40);
  playSingle(engine, phase2);
  const phase3 = engine.getAvailableMatches().filter(match => match.round === 3);
  assert.equal(phase3.length, 24);
  playSingle(engine, phase3);
  const phase4 = engine.getAvailableMatches().filter(match => match.round === 4);
  assert.equal(phase4.length, 12);
  playSingle(engine, phase4);
  const phase5 = engine.getAvailableMatches().filter(match => match.round === 5);
  assert.equal(phase5.length, 32);
  playTwoLegs(engine, phase5);
  const phase6 = engine.getAvailableMatches().filter(match => match.round === 6);
  assert.equal(phase6.length, 16);
  playTwoLegs(engine, phase6);
  const phase7 = engine.getAvailableMatches().filter(match => match.round === 7);
  assert.equal(phase7.length, 8);
  playTwoLegs(engine, phase7);
  const phase8 = engine.getAvailableMatches().filter(match => match.round === 8);
  assert.equal(phase8.length, 4);
  playTwoLegs(engine, phase8);
  const final = engine.getAvailableMatches().filter(match => match.round === 9);
  assert.equal(final.length, 1);
  playSingle(engine, final);
  const progress = engine.getProgress();
  assert.equal(progress.phases.length, 9);
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.ok(progress.runnerUp);
  assert.equal(progress.matchesPlayed, 157);
  assert.equal(engine.getStatistics().matchesRemaining, 0);
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.clubs[0], progress.champion);
});

test("confrontos de ida e volta exigem pênaltis apenas se o agregado empatar", () => {
  const engine = createSeasonEngine("copa-do-brasil-2027");
  playSingle(engine, engine.getAvailableMatches().filter(match => match.round === 1));
  playSingle(engine, engine.getAvailableMatches().filter(match => match.round === 2));
  playSingle(engine, engine.getAvailableMatches().filter(match => match.round === 3));
  playSingle(engine, engine.getAvailableMatches().filter(match => match.round === 4));
  const tie = engine.getAvailableMatches().filter(match => match.round === 5).slice(0,2).sort((a,b)=>a.leg-b.leg);
  assert.equal(engine.recordMatchResult(tie[0].id, { homeGoals: 1, awayGoals: 0, homePenalties: 5, awayPenalties: 4 }).reason, "penalties-not-allowed");
  assert.equal(engine.recordMatchResult(tie[0].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(tie[1].id, { homeGoals: 1, awayGoals: 0 }).reason, "aggregate-tie-requires-penalties");
  assert.equal(engine.recordMatchResult(tie[1].id, { homeGoals: 1, awayGoals: 0, homePenalties: 4, awayPenalties: 3 }).ok, true);
});

test("temporadas futuras preservam os confrontos-base e recebem IDs/datas próprios", () => {
  const current = createSeasonEngine("copa-do-brasil-2027");
  const future = createSeasonEngine("copa-do-brasil-2027", [], { seasonYear: 2028 });
  assert.equal(current.getFixtures()[0].date, "2027-01-06");
  assert.equal(future.getFixtures()[0].date, "2028-01-06");
  assert.notEqual(current.getFixtures()[0].id, future.getFixtures()[0].id);
});
