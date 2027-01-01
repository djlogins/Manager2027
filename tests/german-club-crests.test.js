import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
const SECOND="germany-2-bundesliga-2026-27", THIRD="germany-3-liga-2026-27";
test("Todos os 38 clubes alemães têm escudo vinculado",()=>{
 const clubs=[...getClubsForCompetition(SECOND),...getClubsForCompetition(THIRD)];
 assert.equal(clubs.length,38);
 const missing=clubs.filter(club=>!club.crest&&!club.crestSource);
 assert.deepEqual(missing.map(club=>club.id),[]);
 for(const club of clubs) {
  assert.match(club.crestSource,/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\//);
 }
});
