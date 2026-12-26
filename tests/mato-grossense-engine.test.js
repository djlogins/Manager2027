import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

test("Mato-grossense 2027 tem dez clubes e os 45 confrontos básicos da FMF",()=>{
 const engine=createSeasonEngine("mato-grossense-2027"),fixtures=engine.getFixtures();
 assert.equal(getClubsForCompetition("mato-grossense-2027").length,10);
 assert.equal(fixtures.length,45);
 assert.equal(new Set(fixtures.map(x=>x.home+"|"+x.away)).size,45);
 assert.equal(fixtures.filter(x=>x.dateSource==="official-basic-table").length,10);
 assert.ok(fixtures.some(x=>x.home==="mixto"&&x.away==="sinop-mt"));
 assert.ok(fixtures.some(x=>x.home==="cuiaba"&&x.away==="mixto"));
});
test("quartas do Mato-grossense exigem decisão por pênaltis em caso de empate",()=>{
 const engine=createSeasonEngine("mato-grossense-2027");
 for(const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id,{homeGoals:0,awayGoals:0}).ok,true);
 const quarter=engine.getAvailableMatches().find(x=>x.phase==="quarterfinal");
 assert.ok(quarter);
 assert.equal(engine.recordMatchResult(quarter.id,{homeGoals:0,awayGoals:0}).reason,"draw-requires-penalties");
 assert.equal(engine.recordMatchResult(quarter.id,{homeGoals:0,awayGoals:0,homePenalties:4,awayPenalties:3}).ok,true);
});
test("resultados da primeira fase são preservados ao reconstruir o motor",()=>{
 const engine=createSeasonEngine("mato-grossense-2027"),first=engine.getFixtures()[0];
 engine.recordMatchResult(first.id,{homeGoals:2,awayGoals:1});
 const restored=createSeasonEngine("mato-grossense-2027",engine.getResults());
 assert.equal(restored.getResults().length,1);
 assert.equal(restored.getStandings().find(x=>x.clubId===first.home).points,3);
});
