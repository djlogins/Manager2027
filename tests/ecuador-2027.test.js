import test from "node:test";
import assert from "node:assert/strict";
import { competitions, getCompetitionById } from "../js/data/competitions.js";
import { clubs, getClubsForCompetition } from "../js/data/clubs.js";
import { getCountryById, getCompetitionsForCountry } from "../js/data/football-geography.js";

test("Equador 2027 possui somente as três competições aprovadas", () => {
  const ids = competitions.filter(item => item.countryId === "ecuador").map(item => item.id);
  assert.deepEqual(ids.sort(), [
    "copa-ecuador-2027",
    "copa-intermedia-ecuador-2027",
    "liga-pro-ecuador-2027"
  ]);
  assert.equal(ids.length, 3);
  assert.equal(getCompetitionById("supercopa-ecuador-2027"), null);
});

test("Equador aparece na geografia com as três competições ativas", () => {
  assert.equal(getCountryById("ecuador")?.name, "Equador");
  assert.deepEqual(getCompetitionsForCountry("ecuador").map(item => item.id).sort(), [
    "copa-ecuador-2027", "copa-intermedia-ecuador-2027", "liga-pro-ecuador-2027"
  ]);
});

test("LigaPro e Copa Intermedia têm os mesmos 16 clubes da Serie A", () => {
  const liga = getClubsForCompetition("liga-pro-ecuador-2027");
  const copa = getClubsForCompetition("copa-intermedia-ecuador-2027");
  assert.equal(liga.length, 16);
  assert.equal(copa.length, 16);
  assert.deepEqual(new Set(liga.map(club => club.id)), new Set(copa.map(club => club.id)));
  assert.equal(new Set(liga.map(club => club.id)).size, 16);
});

test("clubes de divisões inferiores entram somente na Copa Ecuador", () => {
  const copa = getClubsForCompetition("copa-ecuador-2027");
  const liga = new Set(getClubsForCompetition("liga-pro-ecuador-2027").map(club => club.id));
  assert.equal(copa.length, 50);
  assert.ok(copa.every(club => club.countryId === "ecuador"));
  assert.ok(copa.some(club => !liga.has(club.id)));
  assert.ok(getClubsForCompetition("liga-pro-ecuador-2027").every(club => copa.some(item => item.id === club.id)));
  assert.equal(new Set(copa.map(club => club.id)).size, copa.length);
});
