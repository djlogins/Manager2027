import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

const ID = "copa-do-nordeste-2027";
const record = (engine, match, score = { homeGoals: 1, awayGoals: 0 }) => {
  const result = engine.recordMatchResult(match.id, score);
  assert.equal(result.ok, true, result.reason);
};
const playAll = (engine, matches) => matches.forEach(match => record(engine, match));

test("Copa do Nordeste tem 20 participantes, quatro grupos e 50 jogos cruzados", () => {
  const engine = createSeasonEngine(ID), fixtures = engine.getFixtures();
  assert.equal(getClubsForCompetition(ID).length, 20);
  assert.equal(fixtures.length, 50);
  assert.equal(engine.getGroups().length, 4);
  for (const group of engine.getGroups()) assert.equal(group.clubIds.length, 5);
  for (const round of [1, 2, 3, 4, 5]) {
    const games = fixtures.filter(match => match.round === round);
    assert.equal(games.length, 10);
    assert.equal(new Set(games.flatMap(match => [match.home, match.away])).size, 20);
  }
});

test("mata-mata libera quartas, semifinais e final até completar 60 partidas", () => {
  const engine = createSeasonEngine(ID);
  playAll(engine, engine.getFixtures());
  const quarters = engine.getAvailableMatches().filter(match => match.phase === "quarterfinal");
  assert.equal(quarters.length, 4);
  quarters.forEach((match, index) => record(engine, match, index === 0 ? { homeGoals: 0, awayGoals: 0, homePenalties: 5, awayPenalties: 4 } : { homeGoals: 1, awayGoals: 0 }));
  const semis = engine.getAvailableMatches().filter(match => match.phase === "semifinal");
  assert.equal(semis.length, 4);
  record(engine, semis[0], { homeGoals: 0, awayGoals: 1 });
  record(engine, semis[1], { homeGoals: 0, awayGoals: 1 });
  record(engine, semis[2], { homeGoals: 0, awayGoals: 1 });
  record(engine, semis[3], { homeGoals: 0, awayGoals: 1 });
  const final = engine.getAvailableMatches().filter(match => match.phase === "final");
  assert.equal(final.length, 2);
  record(engine, final[0], { homeGoals: 0, awayGoals: 1 });
  record(engine, final[1], { homeGoals: 0, awayGoals: 1 });
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 20);
  assert.equal(engine.getStatistics().matchesPlayed, 60);
});

test("pênaltis das quartas exigem empate e agregado das fases de ida e volta", () => {
  const engine = createSeasonEngine(ID);
  playAll(engine, engine.getFixtures());
  const quarter = engine.getAvailableMatches().find(match => match.phase === "quarterfinal");
  assert.equal(engine.recordMatchResult(quarter.id, { homeGoals: 1, awayGoals: 0, homePenalties: 5, awayPenalties: 4 }).reason, "penalties-require-draw");
  record(engine, quarter, { homeGoals: 1, awayGoals: 0 });
  for (const match of engine.getAvailableMatches().filter(item => item.phase === "quarterfinal" && item.id !== quarter.id)) record(engine, match);
  const first = engine.getAvailableMatches().find(match => match.phase === "semifinal" && match.leg === 1);
  record(engine, first, { homeGoals: 1, awayGoals: 0 });
  const second = engine.getAvailableMatches().find(match => match.phase === "semifinal" && match.leg === 2 && match.id.includes("-1-"));
  assert.equal(engine.recordMatchResult(second.id, { homeGoals: 0, awayGoals: 1 }).reason, "aggregate-draw-requires-penalties");
  record(engine, second, { homeGoals: 0, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
});

test("temporadas futuras deslocam datas e IDs", () => {
  const current = createSeasonEngine(ID), next = createSeasonEngine(ID, [], { seasonYear: 2028 });
  assert.equal(current.getFixtures()[0].date, "2027-03-24");
  assert.equal(next.getFixtures()[0].date, "2028-03-24");
  assert.notEqual(current.getFixtures()[0].id, next.getFixtures()[0].id);
});
