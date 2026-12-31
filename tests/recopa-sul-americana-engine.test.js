import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getRecopaParticipants } from "../js/core/recopa-sul-americana-engine.js";
import { buildGlobalFixtureSchedule } from "../js/core/global-fixture-scheduler.js";
import { simulateGlobalFootball } from "../js/core/global-football-simulation.js";

test("Recopa 2027 tem Boca e Palmeiras nas datas e mandos oficiais", () => {
  const engine = createSeasonEngine("recopa-sul-americana-2027");
  const [ida, volta] = engine.getFixtures();
  assert.equal(ida.home, "boca-juniors");
  assert.equal(ida.away, "palmeiras");
  assert.equal(ida.date, "2027-02-18");
  assert.equal(ida.venue, "La Bombonera");
  assert.equal(volta.home, "palmeiras");
  assert.equal(volta.away, "boca-juniors");
  assert.equal(volta.date, "2027-02-25");
  assert.equal(volta.venue, "Allianz Parque");
  assert.equal(ida.dateSource, "conmebol-official-calendar");
  assert.equal(volta.dateSource, "conmebol-official-calendar");
});

test("Recopa exige ida, saldo agregado, prorrogação e pênaltis na ordem correta", () => {
  const engine = createSeasonEngine("recopa-sul-americana-2027");
  const [ida, volta] = engine.getFixtures();
  assert.equal(engine.recordMatchResult(volta.id, { homeGoals: 1, awayGoals: 0 }).reason, "first-leg-required");
  assert.equal(engine.recordMatchResult(ida.id, { homeGoals: 2, awayGoals: 1 }).ok, true);
  assert.equal(engine.recordMatchResult(volta.id, { homeGoals: 1, awayGoals: 0 }).reason, "extra-time-required");
  assert.equal(engine.recordMatchResult(volta.id, {
    homeGoals: 1, awayGoals: 0, extraTimeHomeGoals: 0, extraTimeAwayGoals: 0
  }).reason, "aggregate-tie-requires-penalties");
  assert.equal(engine.recordMatchResult(volta.id, {
    homeGoals: 1, awayGoals: 0, extraTimeHomeGoals: 0, extraTimeAwayGoals: 0,
    homePenalties: 5, awayPenalties: 4
  }).ok, true);
  assert.deepEqual(engine.getProgress().finalRanking, ["palmeiras", "boca-juniors"]);
  assert.deepEqual(engine.getProgress().aggregateScore, { sudamericana: 2, libertadores: 2 });
  assert.equal(engine.getProgress().competitionComplete, true);
});

test("Recopa decide no tempo extra quando o agregado desempata, sem pênaltis", () => {
  const engine = createSeasonEngine("recopa-sul-americana-2027");
  const [ida, volta] = engine.getFixtures();
  engine.recordMatchResult(ida.id, { homeGoals: 2, awayGoals: 1 });
  const result = engine.recordMatchResult(volta.id, {
    homeGoals: 1, awayGoals: 0, extraTimeHomeGoals: 1, extraTimeAwayGoals: 0
  });
  assert.equal(result.ok, true);
  assert.deepEqual(engine.getProgress().finalRanking, ["palmeiras", "boca-juniors"]);
  assert.deepEqual(engine.getProgress().aggregateScore, { sudamericana: 2, libertadores: 3 });
});

test("edições futuras usam os campeões anteriores apenas quando ambas as copas terminam", () => {
  const state = { seasons: { "2027": { competitions: {
    "libertadores-2027": { progressSnapshot: { competitionComplete: true, finalRanking: ["flamengo", "river-plate"] } },
    "sul-americana-2027": { progressSnapshot: { competitionComplete: true, finalRanking: ["corinthians", "independiente"] } }
  } } } };
  assert.deepEqual(getRecopaParticipants(state, 2028), [
    { id: "corinthians", name: "corinthians" },
    { id: "flamengo", name: "flamengo" }
  ]);
  assert.equal(getRecopaParticipants({ seasons: {} }, 2028), null);
  const engine = createSeasonEngine("recopa-sul-americana-2027", [], {
    seasonYear: 2028,
    participants: { recopa: getRecopaParticipants(state, 2028) }
  });
  assert.equal(engine.getFixtures()[0].home, "corinthians");
  assert.throws(() => createSeasonEngine("recopa-sul-americana-2027", [], { seasonYear: 2028 }), /aguarda a conclusão/);
});

test("calendário global inclui os dois jogos oficiais da Recopa", () => {
  const career = {
    clubId: "palmeiras", competitionId: "libertadores-2027", currentDate: "2027-01-01",
    globalFootballState: { competitions: {}, fixtureSchedule: {}, seasons: {} }
  };
  const schedule = buildGlobalFixtureSchedule(career, {
    catalog: [{ id: "recopa-sul-americana-2027", name: "CONMEBOL Recopa Sul-Americana", country: "América do Sul", federation: "CONMEBOL" }],
    futureSeasonYears: 0
  });
  assert.deepEqual(schedule.fixtures.map(match => match.date), ["2027-02-18", "2027-02-25"]);
  assert.equal(schedule.fixtures.length, 2);
});

test("simulação global processa a Recopa e salva seu campeão", () => {
  const career = {
    id: "career-recopa-global",
    clubId: "palmeiras",
    competitionId: "libertadores-2027",
    currentDate: "2027-02-18",
    matchResults: []
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-02-18", toDate: "2027-02-25",
    competitionIds: ["recopa-sul-americana-2027"],
    getPlayers: () => [], getTeamStrength: () => 70
  });
  assert.equal(result.ok, true);
  const progress = result.career.globalFootballState.seasons["2027"].competitions["recopa-sul-americana-2027"].progressSnapshot;
  assert.equal(progress.competitionComplete, true, JSON.stringify({ progress, summary: result.summary, fixtureSchedule: result.career.globalFootballState.fixtureSchedule }));
  assert.equal(progress.matchesPlayed, 2);
  assert.ok(progress.champion);
});
