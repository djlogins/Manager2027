import test from "node:test";
import assert from "node:assert/strict";
import { calculateTeamStrength, DEFAULT_TEAM_STRENGTH } from "../js/core/team-strength.js";
import { rosterEngine } from "../js/data/rosters/index.js";

test("all 12 Carioca rosters load without validation errors", () => {
  assert.deepEqual(rosterEngine.getValidationErrors(), []);
  assert.equal(rosterEngine.listClubIds().length, 12);
});

test("calculates a deterministic strength from the best available positional XI", () => {
  const first = calculateTeamStrength("flamengo");
  const second = calculateTeamStrength("flamengo");
  assert.deepEqual(first, second);
  assert.equal(first.playersUsed, 11);
  assert.ok(first.strength >= 1 && first.strength <= 99);
  assert.equal(first.source, "roster");
});

test("unrated players use a visible neutral baseline and teams without rosters keep the fallback", () => {
  const bangu = calculateTeamStrength("bangu");
  assert.equal(bangu.strength, DEFAULT_TEAM_STRENGTH);
  assert.equal(bangu.estimatedPlayers, 11);
  const paulista = calculateTeamStrength("palmeiras");
  assert.equal(paulista.strength, DEFAULT_TEAM_STRENGTH);
  assert.equal(paulista.source, "neutral-fallback");
});

test("only selectable players are considered in team strength", () => {
  const fake = { getSelectablePlayers: () => [
    { id: "gk", position: "GOL", overall: 80 },
    { id: "def", position: "ZAG", overall: 80 },
    { id: "mid", position: "MC", overall: 80 },
    { id: "att", position: "ATA", overall: 80 }
  ] };
  const result = calculateTeamStrength("fake", fake);
  assert.equal(result.playersUsed, 4);
  assert.equal(result.strength, 80);
});
