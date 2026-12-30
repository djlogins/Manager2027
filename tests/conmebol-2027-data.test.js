import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition, getClubById } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { LIBERTADORES_2027, SULAMERICANA_2027 } from "../js/data/conmebol-2027.js";

test("Libertadores 2027: reúne 47 clubes únicos e todos existem no catálogo", () => {
  const clubs = getClubsForCompetition("libertadores-2027");
  assert.equal(clubs.length, 47);
  assert.equal(new Set(clubs.map(club => club.id)).size, 47);
  assert.equal(LIBERTADORES_2027.groupDirect.length, 28);
  assert.equal(LIBERTADORES_2027.phase1ClubIds.length, 6);
  assert.equal(LIBERTADORES_2027.phase2FixedClubIds.length, 13);
  const allIds = [...LIBERTADORES_2027.groupDirect, ...LIBERTADORES_2027.phase1ClubIds, ...LIBERTADORES_2027.phase2FixedClubIds];
  assert.equal(allIds.length, 47);
  assert.ok(allIds.every(id => getClubById(id)));
});

test("Libertadores 2027: confrontos preliminares publicados têm três jogos na Fase 1 e oito na Fase 2", () => {
  assert.equal(LIBERTADORES_2027.phase1.length, 3);
  assert.equal(LIBERTADORES_2027.phase2.length, 8);
  assert.ok(LIBERTADORES_2027.phase1.every(tie => tie.home && tie.away && tie.leg1 && tie.leg2));
  assert.ok(LIBERTADORES_2027.phase2.every(tie => tie.home && tie.away && tie.leg1 && tie.leg2));
});

test("Sul-Americana 2027: reúne 44 clubes únicos e todos existem no catálogo", () => {
  const clubs = getClubsForCompetition("sul-americana-2027");
  const ids = [...SULAMERICANA_2027.directGroups, ...SULAMERICANA_2027.preliminary];
  assert.equal(clubs.length, 44);
  assert.equal(new Set(clubs.map(club => club.id)).size, 44);
  assert.equal(ids.length, 44);
  assert.equal(new Set(ids).size, 44);
  assert.equal(SULAMERICANA_2027.directGroups.length, 12);
  assert.equal(SULAMERICANA_2027.preliminary.length, 32);
  assert.ok(ids.every(id => getClubById(id)));
});

test("Sul-Americana 2027: possui 16 confrontos preliminares de ida e volta", () => {
  assert.equal(SULAMERICANA_2027.preliminaryTies.length, 16);
  const participants = new Set(SULAMERICANA_2027.preliminary);
  for (const tie of SULAMERICANA_2027.preliminaryTies) {
    assert.ok(participants.has(tie.home));
    assert.ok(participants.has(tie.away));
    assert.notEqual(tie.home, tie.away);
    assert.ok(tie.leg1 < tie.leg2);
  }
});

test("Catálogo: Libertadores e Sul-Americana 2027 têm os totais oficiais", () => {
  assert.equal(getCompetitionById("libertadores-2027")?.participantCount, 47);
  assert.equal(getCompetitionById("sul-americana-2027")?.participantCount, 48);
});
