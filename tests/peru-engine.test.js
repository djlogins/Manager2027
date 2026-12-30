import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Liga 1 Peru 2027: 18 clubes, Apertura e Clausura com 306 partidas", () => {
  const engine=createSeasonEngine("peru-liga-1-2027");
  const fixtures=engine.getFixtures();
  assert.equal(fixtures.length,306);
  assert.equal(new Set(fixtures.map(m=>m.id)).size,306);
  assert.equal(fixtures.filter(m=>m.phase==="apertura").length,153);
  assert.equal(fixtures.filter(m=>m.phase==="clausura").length,153);
  assert.equal(engine.getStandings().length,18);
  assert.equal(engine.getProgress().phases.length,2);
});

test("Liga 1 Peru: cada clube disputa 17 jogos em cada torneio", () => {
  const engine=createSeasonEngine("peru-liga-1-2027");
  for(const phase of ["apertura","clausura"]) {
    const fixtures=engine.getFixtures().filter(m=>m.phase===phase);
    for(const club of engine.getStandings().map(r=>r.clubId)) {
      const appearances=fixtures.filter(m=>m.home===club||m.away===club);
      assert.equal(appearances.length,17,`${club} em ${phase}`);
    }
  }
});

test("Liga 1 Peru: rejeita resultado inválido e registra placar válido", () => {
  const engine=createSeasonEngine("peru-liga-1-2027");
  const match=engine.getFixtures()[0];
  assert.equal(engine.recordMatchResult(match.id,{homeGoals:-1,awayGoals:0}).ok,false);
  assert.equal(engine.recordMatchResult(match.id,{homeGoals:2,awayGoals:1}).ok,true);
  assert.equal(engine.getStandings().reduce((sum,row)=>sum+row.played,0),2);
});
