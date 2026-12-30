import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { buildGlobalFixtureSchedule } from "../js/core/global-fixture-scheduler.js";

test("Supercopa 2027 tem Flamengo x Palmeiras em jogo único e campo neutro", () => {
  const engine = createSeasonEngine("supercopa-do-brasil-2027");
  const [match] = engine.getFixtures();
  assert.equal(engine.getFixtures().length, 1);
  assert.equal(match.home, "flamengo");
  assert.equal(match.away, "palmeiras");
  assert.equal(match.date, "2027-01-24");
  assert.equal(match.dateSource, "official-cbf-calendar");
  assert.equal(match.neutralVenue, true);
  assert.equal(match.venue, "Arena Elo Mané Garrincha");
});

test("Supercopa exige pênaltis no empate e registra o campeão", () => {
  const engine = createSeasonEngine("supercopa-do-brasil-2027");
  const [match] = engine.getFixtures();
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1 }).reason, "draw-requires-penalties");
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 1, homePenalties: 5, awayPenalties: 4 }).reason, "penalties-require-draw");
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1, homePenalties: 4, awayPenalties: 3 }).ok, true);
  assert.deepEqual(engine.getProgress().finalRanking, ["flamengo", "palmeiras"]);
  assert.equal(engine.getProgress().competitionComplete, true);
});

test("temporadas futuras usam os campeões anteriores e o vice brasileiro se houver bicampeão", () => {
  const career = {
    clubId: "flamengo",
    competitionId: "supercopa-do-brasil-2027",
    currentDate: "2028-01-01",
    globalFootballState: {
      competitions: {},
      fixtureSchedule: {},
      seasons: {
        "2027": { competitions: {
          "brasileirao-serie-a-2027": { competitionComplete: true, finalRanking: ["flamengo", "vasco"] },
          "copa-do-brasil-2027": { competitionComplete: true, finalRanking: ["flamengo", "corinthians"] }
        } }
      }
    }
  };
  const schedule = buildGlobalFixtureSchedule(career, {
    catalog: [{ id: "supercopa-do-brasil-2027", name: "Supercopa do Brasil", country: "Brasil" }],
    futureSeasonYears: 0
  });
  const [match] = schedule.fixtures;
  assert.equal(match.home, "vasco");
  assert.equal(match.away, "flamengo");
  assert.ok(match.date >= "2028-01-24");
  assert.ok([0, 6].includes(new Date(match.date + "T12:00:00Z").getUTCDay()));
});

test("temporada futura não inventa participantes antes da conclusão das duas competições", () => {
  const engine = () => createSeasonEngine("supercopa-do-brasil-2027", [], { seasonYear: 2028 });
  assert.throws(engine, /aguarda a conclusão/);
});
