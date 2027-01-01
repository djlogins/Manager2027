import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
const SECOND="germany-2-bundesliga-2026-27", THIRD="germany-3-liga-2026-27";
test("Alemanha disponibiliza 2. Bundesliga e 3. Liga com participantes oficiais",()=>{
 const second=getClubsForCompetition(SECOND),third=getClubsForCompetition(THIRD);
 assert.equal(second.length,18); assert.equal(third.length,20);
 assert.equal(new Set([...second,...third].map(c=>c.id)).size,38);
 assert.equal(getCompetitionById(SECOND).participantCount,18);
 assert.equal(getCompetitionById(THIRD).participantCount,20);
 const available=getPlayableCompetitionsForCountry("germany").map(c=>c.id);
 assert.ok(available.includes(SECOND)); assert.ok(available.includes(THIRD));
});
test("As divisões alemãs geram 34 e 38 rodadas sem duplicar clubes na rodada",()=>{
 for(const [id,count,rounds] of [[SECOND,18,34],[THIRD,20,38]]){
  const engine=createSeasonEngine(id,[],{seasonYear:2027}),fixtures=engine.getFixtures();
  assert.equal(fixtures.length,count*(count-1));
  assert.equal(new Set(fixtures.map(m=>m.id)).size,fixtures.length);
  const byRound=new Map();
  for(const match of fixtures){const group=byRound.get(match.round)??[];group.push(match);byRound.set(match.round,group);}
  assert.equal(byRound.size,rounds);
  for(const group of byRound.values()){const ids=group.flatMap(m=>[m.home,m.away]);assert.equal(ids.length,new Set(ids).size);}
  assert.equal(engine.getGroups()[0].clubIds.length,count);
  assert.equal(fixtures.at(-1).date,getCompetitionById(id).endDate);
 }
});
