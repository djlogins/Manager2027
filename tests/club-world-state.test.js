import test from "node:test";
import assert from "node:assert/strict";
import { createClubWorldState, isValidClubWorldState } from "../js/core/club-world-state.js";

const clubs = [
  { id: "vasco", name: "Vasco", state: "RJ", competitionIds: ["carioca"], crest: "vasco.svg" },
  { id: "flamengo", name: "Flamengo", state: "RJ", competitionIds: ["carioca"] },
  { id: "palmeiras", name: "Palmeiras", state: "SP", competitionIds: ["paulista"] }
];

test("creates an independent management record for every catalog club", () => {
  const state = createClubWorldState({
    clubs,
    managerClubId: "vasco",
    hasRoster: id => id !== "palmeiras",
    getFinanceProfile: id => id === "vasco" ? { dataQuality: "estimated" } : null,
    now: "2027-01-01T00:00:00.000Z"
  });

  assert.equal(isValidClubWorldState(state), true);
  assert.deepEqual(Object.keys(state.clubs).sort(), ["flamengo", "palmeiras", "vasco"]);
  assert.equal(state.clubs.vasco.management.controlMode, "human");
  assert.equal(state.clubs.flamengo.management.controlMode, "computer");
  assert.equal(state.clubs.flamengo.management.automationStatus, "not-implemented");
  assert.equal(state.clubs.vasco.roster.status, "loaded");
  assert.equal(state.clubs.palmeiras.roster.status, "pending");
  assert.equal(state.clubs.vasco.finance.profileStatus, "available");
  assert.equal(state.clubs.palmeiras.finance.profileStatus, "pending");
  assert.equal(state.clubs.vasco.finance.operationalState, "legacy-career-finance");
  assert.equal(state.clubs.flamengo.finance.operationalState, "not-initialized");
});

test("keeps club-specific saved fields while refreshing catalog metadata", () => {
  const state = createClubWorldState({
    clubs: [clubs[0]],
    managerClubId: "vasco",
    savedState: {
      version: 1,
      createdAt: "2026-12-01T00:00:00.000Z",
      managerClubId: "flamengo",
      clubs: {
        vasco: { customNote: "preserve", management: { reputation: 42 }, identity: { oldField: "keep" } },
        extinct: { clubId: "extinct", customData: true }
      }
    },
    hasRoster: () => true,
    now: "2027-01-02T00:00:00.000Z"
  });

  assert.equal(state.createdAt, "2026-12-01T00:00:00.000Z");
  assert.equal(state.updatedAt, "2027-01-02T00:00:00.000Z");
  assert.equal(state.managerClubId, "vasco");
  assert.equal(state.clubs.vasco.customNote, "preserve");
  assert.equal(state.clubs.vasco.management.reputation, 42);
  assert.equal(state.clubs.vasco.identity.oldField, "keep");
  assert.equal(state.clubs.vasco.identity.name, "Vasco");
  assert.equal(state.clubs.extinct.customData, true);
});

test("creates isolated snapshots for different careers", () => {
  const first = createClubWorldState({ clubs, managerClubId: "vasco" });
  const second = createClubWorldState({ clubs, managerClubId: "flamengo" });

  first.clubs.vasco.management.customStrategy = "attacking";
  assert.equal(second.clubs.vasco.management.customStrategy, undefined);
  assert.equal(second.managerClubId, "flamengo");
});

test("does not create duplicate player or finance ledgers in the club registry", () => {
  const state = createClubWorldState({ clubs, managerClubId: "vasco" });

  for (const club of Object.values(state.clubs)) {
    assert.equal(Object.hasOwn(club, "players"), false);
    assert.equal(Object.hasOwn(club, "ledger"), false);
    assert.equal(club.departments.squad, "global-player-market");
  }
});

test("adds newly cataloged clubs without dropping saved clubs", () => {
  const state = createClubWorldState({
    clubs: [clubs[0], clubs[1]],
    managerClubId: "vasco",
    savedState: { version: 1, clubs: { oldClub: { clubId: "oldClub", customData: 7 } } }
  });

  assert.equal(state.clubs.oldClub.customData, 7);
  assert.ok(state.clubs.vasco);
  assert.ok(state.clubs.flamengo);
});
