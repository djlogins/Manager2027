import test from "node:test";
import assert from "node:assert/strict";
import { calculateTeamStrength, DEFAULT_TEAM_STRENGTH } from "../js/core/team-strength.js";
import { rosterEngine } from "../js/data/rosters/index.js";
import { simulateMatch } from "../js/core/match-simulation.js";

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
  const neutralRoster = {
    getSelectablePlayers: () => Array.from({ length: 11 }, (_, index) => ({
      id: `unrated-${index}`, position: "MC", overall: null
    }))
  };
  const unrated = calculateTeamStrength("unrated-test", neutralRoster);
  assert.equal(unrated.strength, DEFAULT_TEAM_STRENGTH);
  assert.equal(unrated.estimatedPlayers, 11);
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


test("clubes sem elenco cadastrado mantêm força neutra mesmo com atletas transferidos", () => {
  const result = calculateTeamStrength("sao-paulo");
  assert.equal(result.strength, DEFAULT_TEAM_STRENGTH);
  assert.equal(result.playersUsed, 0);
  assert.equal(result.source, "neutral-fallback");
});

test("all 12 Carioca clubs produce a valid XI strength breakdown", () => {
  for (const clubId of rosterEngine.listClubIds()) {
    const result = calculateTeamStrength(clubId);
    assert.equal(result.source, "roster", clubId);
    assert.equal(result.playersUsed, 11, clubId);
    assert.ok(result.strength >= 1 && result.strength <= 99, clubId);
    assert.equal(result.ratedPlayers + result.estimatedPlayers, 11, clubId);
  }
});

test("real roster strengths flow into the match simulation and remain auditable", () => {
  const match = { id: "forca-real-1", home: "fluminense", away: "bangu", phase: "taça-guanabara" };
  const home = calculateTeamStrength(match.home);
  const away = calculateTeamStrength(match.away);
  const result = simulateMatch({
    match,
    homeStrength: home.strength,
    awayStrength: away.strength,
    teamStrengths: { home, away },
    seed: "manager2027-team-strength-integration"
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.simulation.teamStrengths, { home, away });
  assert.equal(result.simulation.duration, 90);
});
