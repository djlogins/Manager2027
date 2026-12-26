import test from "node:test";
import assert from "node:assert/strict";
import { createSerieDSeasonEngine } from "../js/core/serie-d-engine.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { brasileiraoSerieD2027Clubs } from "../js/data/brazilian-national-competitions.js";

function playFirstPhase(engine) {
  const fixtures=engine.getFixtures().filter(match=>match.phase==="first");
  for(const match of fixtures) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
}
function playTies(engine,phase) {
  const matches=engine.getFixtures().filter(match=>match.phase===phase);
  const tieIds=[...new Set(matches.map(match=>match.tieId))];
  for(const tieId of tieIds) {
    const first=matches.find(match=>match.tieId===tieId&&match.leg===1);
    const second=matches.find(match=>match.tieId===tieId&&match.leg===2);
    assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true,phase+" "+tieId+" ida");
    assert.equal(engine.recordMatchResult(second.id,{homeGoals:0,awayGoals:0}).ok,true,phase+" "+tieId+" volta");
  }
}

test("Série D gera 480 partidas em 16 grupos de seis e respeita a janela de 2027",()=>{
  const engine=createSerieDSeasonEngine();
  const fixtures=engine.getFixtures();
  const groups=engine.getGroups();
  assert.equal(brasileiraoSerieD2027Clubs.length,96);
  assert.equal(groups.length,16);
  assert.equal(new Set(groups.flatMap(group=>group.clubIds)).size,96);
  assert.ok(groups.every(group=>group.clubIds.length===6));
  assert.equal(fixtures.length,480);
  assert.equal(new Set(fixtures.map(match=>match.id)).size,480);
  for(const group of groups) {
    const matches=fixtures.filter(match=>match.group===group.id);
    assert.equal(matches.length,30);
    assert.equal(new Set(matches.map(match=>match.round)).size,10);
  }
  assert.ok(fixtures.every(match=>match.date>="2027-04-04"&&match.date<="2027-09-12"));
  assert.ok(fixtures.every(match=>match.date<"2027-06-19"||match.date>"2027-07-10"));
});

test("Série D exige pênaltis quando o agregado termina empatado",()=>{
  const engine=createSerieDSeasonEngine();
  playFirstPhase(engine);
  const tie=engine.getFixtures().find(match=>match.phase==="second"&&match.leg===1).tieId;
  const first=engine.getFixtures().find(match=>match.tieId===tie&&match.leg===1);
  const second=engine.getFixtures().find(match=>match.tieId===tie&&match.leg===2);
  assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
  assert.deepEqual(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}),{ok:false,reason:"penalties-required"});
  assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,homePenalties:4,awayPenalties:3}).ok,true);
});

test("Série D conclui as sete fases, os playoffs, seis acessos e a classificação final de 96 clubes",()=>{
  const engine=createSerieDSeasonEngine();
  playFirstPhase(engine);
  assert.equal(engine.getProgress().firstPhaseComplete,true);
  assert.equal(engine.getFixtures().filter(match=>match.phase==="second").length,64);
  playTies(engine,"second");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="third").length,32);
  assert.equal(engine.getProgress().qualifiedFor2028D.length,32);
  assert.equal(engine.getNationalPlaces().qualifiedFor2028D.length,32);
  playTies(engine,"third");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="fourth").length,16);
  playTies(engine,"fourth");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="quarterfinal").length,8);
  playTies(engine,"quarterfinal");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="playoff").length,4);
  assert.equal(engine.getFixtures().filter(match=>match.phase==="semifinal").length,4);
  playTies(engine,"playoff");
  playTies(engine,"semifinal");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="final").length,2);
  playTies(engine,"final");
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.ok(progress.champion);
  assert.equal(progress.promoted.length,6);
  assert.equal(new Set(progress.promoted).size,6);
  assert.equal(progress.matchesPlayed,610);
  assert.equal(progress.totalMatches,610);
  assert.equal(engine.getNationalPlaces().promotedToSerieC.length,6);
  assert.equal(engine.getFixtures().length,610);
  assert.equal(progress.finalRanking.length,96);
  assert.equal(new Set(progress.finalRanking).size,96);
});

test("Série D está integrada ao motor de temporada usado pela carreira",()=>{
  const engine=createSeasonEngine("brasileirao-serie-d-2027");
  assert.equal(engine.getFixtures().length,480);
  assert.equal(engine.getGroups().length,16);
  assert.equal(engine.getRules().participants,96);
});
