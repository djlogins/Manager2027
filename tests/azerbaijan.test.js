import test from "node:test";
import assert from "node:assert/strict";
import { azerbaijanPremierLeagueClubs2026_27, azerbaijanCupClubs2026_27, azerbaijanFirstLeagueCupClubs2026_27, azerbaijanSecondLeagueCupClubs2026_27 } from "../js/data/azerbaijan-2026-27.js";
import { createAzerbaijanLeagueSeasonEngine, createAzerbaijanCupSeasonEngine } from "../js/core/azerbaijan-engine.js";

test("Azerbaijão: 12 clubes da elite e 34 participantes oficiais da Copa",()=>{
 assert.equal(azerbaijanPremierLeagueClubs2026_27.length,12);
 assert.equal(azerbaijanFirstLeagueCupClubs2026_27.length,10);
 assert.equal(azerbaijanSecondLeagueCupClubs2026_27.length,12);
 assert.equal(azerbaijanCupClubs2026_27.length,34);
 assert.equal(new Set(azerbaijanCupClubs2026_27.map(x=>x.id)).size,34);
 assert.ok(azerbaijanCupClubs2026_27.every(x=>/^https:\/\//.test(x.crestSource)));
});

test("Azerbaijão: Premyer Liqası tem 33 rodadas e 198 partidas sem rebaixamento",()=>{
 const e=createAzerbaijanLeagueSeasonEngine({teams:azerbaijanPremierLeagueClubs2026_27});
 const fixtures=e.getFixtures();
 assert.equal(fixtures.length,198);
 assert.equal(new Set(fixtures.map(x=>x.round)).size,33);
 assert.equal(fixtures.find(x=>x.round===33).date,"2027-05-26");
 assert.equal(e.getRules().relegationPlaces,0);
 assert.equal(e.getProgress().relegated.length,0);
 for(const f of fixtures)e.recordMatchResult(f.id,{homeGoals:2,awayGoals:0});
 assert.equal(e.getProgress().competitionComplete,true);
 assert.equal(e.getProgress().relegated.length,0);
 assert.equal(e.getStandings()[0].points,51);
});

test("Azerbaijão: Copa avança de 6 preliminares a 12 classificatórias e fases finais",()=>{
 const e=createAzerbaijanCupSeasonEngine({teams:azerbaijanCupClubs2026_27});
 assert.equal(e.getFixtures().length,6);
 for(const f of e.getFixtures())e.recordMatchResult(f.id,{homeGoals:1,awayGoals:0});
 assert.equal(e.getFixtures().filter(x=>x.phase==="second-qualifying").length,12);
 for(const f of e.getFixtures().filter(x=>x.phase==="second-qualifying"))e.recordMatchResult(f.id,{homeGoals:1,awayGoals:0});
 assert.equal(e.getFixtures().filter(x=>x.phase==="round-of-16").length,8);
 for(const f of e.getFixtures().filter(x=>x.phase==="round-of-16"))e.recordMatchResult(f.id,{homeGoals:1,awayGoals:0});
 assert.equal(e.getFixtures().filter(x=>x.phase==="quarter-final").length,8);
 for(const f of e.getFixtures().filter(x=>x.phase==="quarter-final").sort((a,b)=>a.leg-b.leg))e.recordMatchResult(f.id,{homeGoals:f.leg===1?1:0,awayGoals:f.leg===1?0:2});
 assert.equal(e.getFixtures().filter(x=>x.phase==="semi-final").length,4);
 for(const f of e.getFixtures().filter(x=>x.phase==="semi-final").sort((a,b)=>a.leg-b.leg))e.recordMatchResult(f.id,{homeGoals:f.leg===1?1:0,awayGoals:f.leg===1?0:2});
 assert.equal(e.getFixtures().filter(x=>x.phase==="final").length,1);
 const final=e.getFixtures().find(x=>x.phase==="final");
 e.recordMatchResult(final.id,{homeGoals:1,awayGoals:0});
 assert.equal(e.getProgress().competitionComplete,true);
 assert.ok(e.getProgress().champion);
 assert.equal(e.getRules().participants,34);
});
