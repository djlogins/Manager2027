import test from "node:test";
import assert from "node:assert/strict";
import { buildGlobalFixtureSchedule } from "../js/core/global-fixture-scheduler.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { competitions } from "../js/data/competitions.js";

const relevantIds = ["supercopa-do-brasil-2027", "paulista-a1-2027", "carioca-2027"];
const catalog = competitions.filter(competition => relevantIds.includes(competition.id));

test("Supercopa mantém 24 de janeiro e libera Palmeiras e Flamengo de jogos estaduais próximos", () => {
  const career = {
    clubId: "palmeiras",
    competitionId: "supercopa-do-brasil-2027",
    currentDate: "2027-01-01",
    globalFootballState: { competitions: {}, fixtureSchedule: {} }
  };
  const schedule = buildGlobalFixtureSchedule(career, {
    catalog,
    seasonEngineFactory: (id, results, options) => createSeasonEngine(id, results, options),
    futureSeasonYears: 0,
    minRestDays: 3
  });
  const final = schedule.fixtures.find(match => match.competitionId === "supercopa-do-brasil-2027");
  assert.ok(final, "Supercopa deve estar no calendário");
  assert.equal(final.date, "2027-01-24");
  for (const clubId of ["palmeiras", "flamengo"]) {
    const clubMatches = schedule.fixtures
      .filter(match => match.home === clubId || match.away === clubId)
      .sort((a, b) => a.date.localeCompare(b.date));
    for (let index = 1; index < clubMatches.length; index++) {
      const gap = (Date.parse(clubMatches[index].date + "T12:00:00Z") -
        Date.parse(clubMatches[index - 1].date + "T12:00:00Z")) / 86400000;
      assert.ok(gap >= 3,
        clubId + " tem intervalo menor que três dias entre " +
        clubMatches[index - 1].competitionId + " (" + clubMatches[index - 1].date + ") e " +
        clubMatches[index].competitionId + " (" + clubMatches[index].date + ")");
    }
  }
  assert.deepEqual(schedule.conflicts, []);
});
