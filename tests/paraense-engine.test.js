import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { paraense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score) {
  const result=engine.recordMatchResult(match.id,score);
  assert.equal(result.ok,true,"Falha em "+match.id+": "+result.reason);
}
function playFirstPhase(engine) {
  for(const match of engine.getFixtures())record(engine,match,{homeGoals:1,awayGoals:0});
}
function playSingleKnockout(engine,phase) {
  const matches=engine.getAvailableMatches().filter(match=>match.phase===phase);
  for(const match of matches)record(engine,match,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
}

test("Parazão 2027 cadastra os 12 clubes oficiais em dois grupos de seis",()=>{
  const engine=createSeasonEngine("paraense-2027"),groups=engine.getGroups();
  assert.equal(paraense2027Clubs.length,12);
  assert.equal(getClubsForCompetition("paraense-2027").length,12);
  assert.deepEqual(groups.map(group=>group.clubIds.length),[6,6]);
  assert.equal(new Set(groups.flatMap(group=>group.clubIds)).size,12);
  assert.deepEqual(groups[0].clubIds,["paysandu","tuna-luso","castanhal","aguia-maraba","urumajo","sao-raimundo-pa"]);
  assert.deepEqual(groups[1].clubIds,["remo","capitao-poco","izabelense","cameta","santa-rosa-pa","amazonia-independente"]);
});

test("Parazão preserva os 36 jogos oficiais, seis por clube e três mandos para cada lado",()=>{
  const engine=createSeasonEngine("paraense-2027"),fixtures=engine.getFixtures();
  assert.equal(fixtures.length,36);
  assert.equal(new Set(fixtures.map(match=>match.id)).size,36);
  for(const club of paraense2027Clubs){
    const games=fixtures.filter(match=>match.home===club.id||match.away===club.id);
    assert.equal(games.length,6,club.name);
    assert.equal(games.filter(match=>match.home===club.id).length,3,club.name);
    assert.equal(games.filter(match=>match.away===club.id).length,3,club.name);
  }
  const repe=fixtures.find(match=>match.home==="remo"&&match.away==="paysandu");
  assert.equal(repe.date,"2027-01-17");
  const supercopa=fixtures.find(match=>match.specialTitle);
  assert.equal(supercopa.home,"paysandu");
  assert.equal(supercopa.away,"capitao-poco");
  assert.equal(supercopa.date,"2027-01-10");
  assert.equal(supercopa.allowPenalties,true);
  assert.equal(fixtures.at(-1).date,"2027-02-14");
});

test("oito melhores avançam e os dois últimos são rebaixados",()=>{
  const engine=createSeasonEngine("paraense-2027");
  playFirstPhase(engine);
  const progress=engine.getProgress();
  assert.equal(progress.firstPhaseComplete,true);
  assert.equal(progress.qualified.length,8);
  assert.equal(progress.relegated.length,2);
  assert.equal(progress.phases.find(phase=>phase.id==="quarterfinal").matches.length,4);
  assert.equal(engine.getAvailableMatches().length,40);
});

test("quartas e semifinais são jogo único; final é ida e volta",()=>{
  const engine=createSeasonEngine("paraense-2027");
  playFirstPhase(engine);
  playSingleKnockout(engine,"quarterfinal");
  assert.equal(engine.getProgress().phases.find(phase=>phase.id==="semifinal").matches.length,2);
  playSingleKnockout(engine,"semifinal");
  const final=engine.getProgress().phases.find(phase=>phase.id==="final").matches;
  assert.equal(final.length,2);
  assert.deepEqual(final.map(match=>match.leg),[1,2]);
  record(engine,final[0],{homeGoals:0,awayGoals:0});
  record(engine,engine.getAvailableMatches().find(match=>match.phase==="final"&&match.leg===2),{homeGoals:0,awayGoals:0,homePenalties:5,awayPenalties:4});
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.ok(progress.champion);
  assert.ok(progress.runnerUp);
  assert.equal(progress.finalRanking.length,12);
  assert.equal(new Set(progress.finalRanking).size,12);
  assert.equal(progress.relegated.length,2);
  assert.equal(engine.getStatistics().matchesPlayed,44);
});

test("empate na Supercopa pode ser decidido nos pênaltis sem alterar o empate do estadual",()=>{
  const engine=createSeasonEngine("paraense-2027");
  const match=engine.getFixtures().find(item=>item.specialTitle);
  record(engine,match,{homeGoals:0,awayGoals:0,homePenalties:4,awayPenalties:3});
  const progress=engine.getProgress();
  assert.equal(progress.supercopaComplete,true);
  assert.equal(progress.supercopaChampion,"paysandu");
  assert.equal(engine.getStandings().find(row=>row.clubId==="paysandu").points,1);
  assert.equal(engine.getStandings().find(row=>row.clubId==="capitao-poco").points,1);
});

test("resultados são preservados ao reconstruir o motor e temporadas futuras deslocam as datas",()=>{
  const current=createSeasonEngine("paraense-2027"),first=current.getFixtures()[0];
  record(current,first,{homeGoals:2,awayGoals:1});
  const restored=createSeasonEngine("paraense-2027",current.getResults());
  assert.equal(restored.getResults().length,1);
  assert.equal(restored.getFixtures()[0].homeGoals,2);
  const next=createSeasonEngine("paraense-2027",[],{seasonYear:2028});
  assert.equal(next.getFixtures()[0].date,"2028-01-09");
  assert.notEqual(next.getFixtures()[0].id,first.id);
});
