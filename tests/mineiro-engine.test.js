import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

test("Mineiro 2027 cadastra os 12 participantes oficiais e os 36 jogos da fase classificatória", () => {
  const engine=createSeasonEngine("mineiro-2027");
  const fixtures=engine.getFixtures();
  assert.equal(getClubsForCompetition("mineiro-2027").length,12);
  assert.equal(fixtures.length,36);
  assert.equal(new Set(fixtures.map(match=>match.id)).size,36);
  assert.ok(fixtures.some(match=>match.home==="atletico-mg"&&match.away==="minas-do-sul"));
  assert.ok(fixtures.some(match=>match.home==="north"&&match.away==="urt"&&match.date==="2027-01-03"));
  assert.ok(fixtures.every(match=>match.dateSource==="official-detailed-table"));
});
test("Mineiro 2027 respeita grupos cruzados e classificação dos quatro primeiros", () => {
  const engine=createSeasonEngine("mineiro-2027");
  const groups=engine.getGroups();
  assert.deepEqual(groups.map(group=>group.clubIds.length),[6,6]);
  for(const match of engine.getFixtures()) {
    const home=groups.find(group=>group.clubIds.includes(match.home));
    const away=groups.find(group=>group.clubIds.includes(match.away));
    assert.notEqual(home.id,away.id);
  }
  for(const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id,{homeGoals:2,awayGoals:0}).ok,true);
  const progress=engine.getProgress();
  assert.equal(progress.qualified.length,8);
  assert.equal(progress.relegated.length,2);
  assert.equal(progress.phases.find(phase=>phase.id==="quarterfinal").matches.length,8);
});
test("quartas do Mineiro são ida e volta e empate agregado exige pênaltis", () => {
  const engine=createSeasonEngine("mineiro-2027");
  for(const match of engine.getFixtures()) engine.recordMatchResult(match.id,{homeGoals:0,awayGoals:0});
  const quarter=engine.getAvailableMatches().find(match=>match.phase==="quarterfinal"&&match.leg===1);
  assert.ok(quarter);
  assert.equal(engine.recordMatchResult(quarter.id,{homeGoals:1,awayGoals:0}).ok,true);
  const second=engine.getAvailableMatches().find(match=>match.id===quarter.id.replace(/-01$/,"-02"));
  assert.ok(second);
  assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}).reason,"aggregate-tie-requires-penalties");
  assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4}).ok,true);
});
test("resultados da primeira fase são preservados ao reconstruir o motor do Mineiro", () => {
  const engine=createSeasonEngine("mineiro-2027");
  const match=engine.getFixtures()[0];
  engine.recordMatchResult(match.id,{homeGoals:2,awayGoals:1});
  const restored=createSeasonEngine("mineiro-2027",engine.getResults());
  assert.equal(restored.getResults().length,1);
  assert.equal(restored.getStandings().find(row=>row.clubId===match.home).points,3);
});
