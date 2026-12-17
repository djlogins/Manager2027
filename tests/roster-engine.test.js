import test from "node:test";
import assert from "node:assert/strict";
import { createRosterEngine } from "../js/core/roster-engine.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";

const validRoster = {
  clubId: "vasco",
  asOf: "2026-12-17",
  sources: ["Fonte oficial do clube"],
  players: [
    { id: "vasco-1", name: "Jogador Teste", age: 24, position: "ATA", overall: 78, status: "registered", shirtNumber: 9 },
    { id: "vasco-2", name: "Goleiro Teste", age: 29, position: "GOL", overall: 80, status: "registered", shirtNumber: 1 }
  ]
};

test("Vasco snapshot contains only match-sheet names and keeps 2027 market separate", () => {
  const engine = createRosterEngine([vascoRoster]);
  assert.equal(engine.getValidationErrors().length, 0);
  assert.equal(engine.getRoster("vasco").asOf, "2026-12-02");
  assert.equal(engine.getRoster("vasco").players.length, 19);
  assert.equal(engine.getRoster("vasco").marketUpdatesAsOf, "2026-12-17");
  assert.ok(engine.getRoster("vasco").marketUpdates.departures.some(item => item.name === "Jair"));
  assert.ok(engine.getRoster("vasco").marketUpdates.arrivals.some(item => item.name === "Henry Mosquera"));
});

test("loads a dated club roster and returns independent copies", () => {
  const engine = createRosterEngine([validRoster]);
  const roster = engine.getRoster("vasco");
  assert.equal(roster.asOf, "2026-12-17");
  assert.equal(roster.players.length, 2);
  roster.players[0].name = "Alteração externa";
  assert.equal(engine.getPlayer("vasco", "vasco-1").name, "Jogador Teste");
});

test("summarizes squad size, average rating and positions", () => {
  const engine = createRosterEngine([validRoster]);
  const summary = engine.getSquadSummary("vasco");
  assert.equal(summary.playerCount, 2);
  assert.equal(summary.ratedPlayerCount, 2);
  assert.equal(summary.averageOverall, 79);
  assert.equal(summary.byPosition.GOL, 1);
  assert.equal(summary.byPosition.ATA, 1);
});

test("accepts confirmed players while leaving unverified attributes blank", () => {
  const roster = {
    ...validRoster,
    players: [{ id: "vasco-unknown", name: "Atleta relacionado", age: null, position: "UNK", overall: null, status: "registered", shirtNumber: 44 }]
  };
  const engine = createRosterEngine([roster]);
  assert.equal(engine.getValidationErrors().length, 0);
  assert.equal(engine.getSquadSummary("vasco").averageOverall, null);
  assert.equal(engine.getSquadSummary("vasco").byPosition.UNK, 1);
});

test("rejects unconfirmed players and invalid squad data", () => {
  const announced = { ...validRoster, players: [{ ...validRoster.players[0], status: "announced" }] };
  const invalidFormat = { ...validRoster, clubId: "flamengo", asOf: "17/12/2026" };
  const invalidDate = { ...validRoster, clubId: "botafogo-rj", asOf: "2026-02-31" };
  const engine = createRosterEngine([announced, invalidFormat, invalidDate]);
  assert.deepEqual(engine.listClubIds(), []);
  assert.equal(engine.getValidationErrors().length, 3);
  assert.equal(engine.getValidationErrors()[0].reason, "unconfirmed-player-status");
  assert.equal(engine.getValidationErrors()[1].reason, "invalid-snapshot-date");
  assert.equal(engine.getValidationErrors()[2].reason, "invalid-snapshot-date");
});

test("rejects duplicate player identifiers within a club", () => {
  const duplicate = { ...validRoster, players: [validRoster.players[0], validRoster.players[0]] };
  const engine = createRosterEngine([duplicate]);
  assert.equal(engine.getValidationErrors()[0].reason, "invalid-player-id");
});
