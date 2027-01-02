import test from "node:test";
import assert from "node:assert/strict";
import { austriaBundesligaClubs2026_27, austriaSecondLeagueCupClubs2026_27 } from "../js/data/austria-2026-27.js";
import { createAustriaLeagueSeasonEngine, createAustriaCupSeasonEngine } from "../js/core/austria-engine.js";

test("Áustria: 12 clubes da Bundesliga e 12 participantes da 2. Liga",()=>{
 assert.equal(austriaBundesligaClubs2026_27.length,12);
 assert.equal(austriaSecondLeagueCupClubs2026_27.length,12);
 assert.equal(new Set([...austriaBundesligaClubs2026_27,...austriaSecondLeagueCupClubs2026_27].map(x=>x.id)).size,24);
});
test("Áustria: liga gera 192 partidas e não rebaixa",()=>{
 const e=createAustriaLeagueSeasonEngine({teams:austriaBundesligaClubs2026_27});
 assert.equal(e.getFixtures().length,192);
 assert.equal(e.getProgress().relegated.length,0);
 assert.equal(e.getRules().relegationPlaces,undefined);
});
test("Áustria: Copa reduzida inicia com oito jogos preliminares",()=>{
 const teams=[...austriaBundesligaClubs2026_27,...austriaSecondLeagueCupClubs2026_27];
 const e=createAustriaCupSeasonEngine({teams});
 const f=e.getFixtures();
 assert.equal(f.length,8);
 assert.ok(f.every(x=>x.phase==="preliminary"));
 assert.equal(e.getRules().participants,24);
});
