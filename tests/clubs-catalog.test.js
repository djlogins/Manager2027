import test from "node:test";
import assert from "node:assert/strict";
import { clubs, getClubsForCompetition, getClubById } from "../js/data/clubs.js";
import { competitions } from "../js/data/competitions.js";

test("club catalog contains exactly the 12 Carioca and 16 Paulista A1 participants", () => {
  assert.equal(getClubsForCompetition("carioca-2027").length, 12);
  assert.equal(getClubsForCompetition("paulista-a1-2027").length, 16);
  assert.equal(clubs.length, 28);
});

test("every club has a unique stable id and a valid competition reference", () => {
  const ids = clubs.map(club => club.id);
  assert.equal(new Set(ids).size, ids.length);
  const competitionIds = new Set(competitions.map(competition => competition.id));
  for (const club of clubs) {
    assert.ok(club.id);
    assert.ok(club.name);
    assert.ok(clubIdsAreValid(club, competitionIds), `Invalid competition reference for ${club.name}`);
  }
});

test("Carioca group lists contain six registered club ids each and match the club catalog", () => {
  const carioca = competitions.find(item => item.id === "carioca-2027");
  const groupA = carioca.groups.A;
  const groupB = carioca.groups.B;
  assert.equal(groupA.length, 6);
  assert.equal(groupB.length, 6);
  assert.equal(new Set([...groupA, ...groupB]).size, 12);
  for (const id of [...groupA, ...groupB]) {
    assert.equal(getClubById(id)?.competitionIds.includes("carioca-2027"), true);
  }
});

test("club lookup returns null for unknown ids and known clubs for valid ids", () => {
  assert.equal(getClubById("not-a-club"), null);
  assert.equal(getClubById("vasco")?.name, "Vasco da Gama");
});

function clubIdsAreValid(club, competitionIds) {
  return Array.isArray(club.competitionIds)
    && club.competitionIds.length > 0
    && club.competitionIds.every(id => competitionIds.has(id));
}
