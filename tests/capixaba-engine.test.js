import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { capixaba2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}) {
  const result=engine.recordMatchResult(match.id,score);
  assert.equal(result.ok,true,`Falha em ${match.id}: ${result.reason}`);
}
function play(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Capixabão 2027 tem dez clubes e 45 jogos em turno único",()=>{
  const engine=createSeasonEngine("capixaba-2027"),fixtures=engine.getFixtures();
  assert.equal(capixaba2027Clubs.length,10);
  assert.equal(getClubsForCompetition("capixaba-2027").length,10);
  assert.equal(fixtures.length,45);
  assert.equal(new Set(fixtures.map(m=>m.id)).size,45);
  assert.equal(new Set(fixtures.map(m=>[m.home,m.away].sort().join("|"))).size,45);
  for(const club of capixaba2027Clubs)assert.equal(fixtures.filter(m=>m.home===club.id||m.away===club.id).length,9);
  for(let round=1;round<=9;round++)assert.equal(fixtures.filter(m=>m.round===round).length,5);
});

test("Capixabão preserva a tabela detalhada oficial da FES",()=>{
  const fixtures=createSeasonEngine("capixaba-2027").getFixtures();
  const find=(home,away)=>fixtures.find(m=>m.home===home&&m.away===away);
  assert.equal(find("vilavelhense","forte-es")?.date,"2027-01-12");
  assert.equal(find("serra-es","desportiva-ferroviaria")?.time,"20:30");
  assert.equal(find("real-noroeste","rio-branco-es")?.date,"2027-01-14");
  assert.equal(find("real-noroeste","rio-branco-es")?.venue,"José Olímpio da Rocha, Águia Branca");
  assert.equal(find("rio-branco-es","desportiva-ferroviaria")?.date,"2027-01-30");
  assert.equal(find("porto-vitoria","estrela-do-norte")?.date,"2027-02-20");
  assert.ok(fixtures.every(m=>m.dateSource==="official-descriptive-table"));
});

test("Capixabão classifica oito, rebaixa dois e executa quartas, semis e final em ida e volta",()=>{
  const engine=createSeasonEngine("capixaba-2027");
  play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
  const first=engine.getProgress();
  assert.equal(first.firstPhaseComplete,true);
  assert.equal(first.qualified.length,8);
  assert.equal(first.relegated.length,2);
  const quarters=engine.getAvailableMatches().filter(m=>m.phase==="quarterfinal");
  assert.equal(quarters.length,8);
  for(const match of quarters)record(engine,match,{homeGoals:0,awayGoals:0});
  const quarterProgress=engine.getProgress();
  assert.equal(quarterProgress.phases.find(p=>p.id==="quarterfinal").state,"completed");
  const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
  assert.equal(semis.length,4);
  for(const match of semis)record(engine,match,{homeGoals:1,awayGoals:0,...(match.round===13?{homePenalties:5,awayPenalties:4}:{})});
  const finals=engine.getAvailableMatches().filter(m=>m.phase==="final");
  assert.equal(finals.length,2);
  record(engine,finals[0],{homeGoals:0,awayGoals:0});
  record(engine,finals[1],{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
  const done=engine.getProgress();
  assert.equal(done.competitionComplete,true);
  assert.ok(done.champion);assert.ok(done.runnerUp);
  assert.equal(done.finalRanking.length,10);
  assert.equal(new Set(done.finalRanking).size,10);
  assert.equal(engine.getStatistics().matches,59);
  assert.equal(engine.getNationalPlaces().status,"champion-guaranteed");
});

test("nas temporadas seguintes o motor desloca datas mantendo dia e mês",()=>{
  const current=createSeasonEngine("capixaba-2027");
  const next=createSeasonEngine("capixaba-2027",[],{seasonYear:2028});
  assert.equal(current.getFixtures()[0].date,"2027-01-12");
  assert.equal(next.getFixtures()[0].date,"2028-01-12");
  assert.equal(current.getAvailableMatches().length,45);
});
