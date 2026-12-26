import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { catarinense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}) {
  const result=engine.recordMatchResult(match.id,score);
  assert.equal(result.ok,true,"Falha em "+match.id+": "+result.reason);
}
function play(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Catarinense 2027 tem dez clubes, nove rodadas e 45 jogos em turno único",()=>{
  const engine=createSeasonEngine("catarinense-2027"),fixtures=engine.getFixtures();
  assert.equal(catarinense2027Clubs.length,10);
  assert.equal(getClubsForCompetition("catarinense-2027").length,10);
  assert.equal(fixtures.length,45);
  assert.equal(new Set(fixtures.map(m=>m.id)).size,45);
  assert.equal(new Set(fixtures.map(m=>[m.home,m.away].sort().join("|"))).size,45);
  for(const club of catarinense2027Clubs)assert.equal(fixtures.filter(m=>m.home===club.id||m.away===club.id).length,9);
  for(let round=1;round<=9;round++){
    const games=fixtures.filter(m=>m.round===round);
    assert.equal(games.length,5);
    assert.equal(new Set(games.flatMap(m=>[m.home,m.away])).size,10);
  }
});

test("Catarinense preserva os confrontos e os detalhes da tabela oficial da FCF",()=>{
  const fixtures=createSeasonEngine("catarinense-2027").getFixtures();
  const find=(home,away)=>fixtures.find(m=>m.home===home&&m.away===away);
  assert.equal(find("santa-catarina","brusque")?.date,"2027-01-09");
  assert.equal(find("santa-catarina","brusque")?.time,"16:00");
  assert.equal(find("santa-catarina","brusque")?.venue,"Alfredo João Krieck, Rio do Sul");
  assert.equal(find("camboriu","hercilio-luz")?.date,"2027-01-09");
  assert.equal(find("barra-sc","avai")?.time,"18:00");
  assert.equal(find("hercilio-luz","barra-sc")?.date,"2027-01-13");
  assert.equal(find("chapecoense","criciuma")?.date,"2027-01-23");
  assert.equal(find("marcilio-dias","criciuma")?.date,"2027-02-17");
  assert.ok(fixtures.every(m=>m.dateSource==="official-detailed-table"&&m.time&&m.venue));
});

test("quatro semifinalistas, dois rebaixados, terceiro lugar e final em ida e volta",()=>{
  const engine=createSeasonEngine("catarinense-2027");
  play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
  const first=engine.getProgress();
  assert.equal(first.firstPhaseComplete,true);
  assert.equal(first.qualified.length,4);
  assert.equal(first.relegated.length,2);
  const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
  assert.equal(semis.length,2);
  assert.deepEqual(semis.map(m=>[m.home,m.away]),[[first.qualified[0],first.qualified[3]],[first.qualified[1],first.qualified[2]]]);
  record(engine,semis[0],{homeGoals:1,awayGoals:0});
  record(engine,semis[1],{homeGoals:0,awayGoals:0,homePenalties:5,awayPenalties:4});
  const later=engine.getAvailableMatches();
  const third=later.filter(m=>m.phase==="third-place"),final=later.filter(m=>m.phase==="final");
  assert.equal(third.length,2);
  assert.equal(final.length,2);
  assert.equal(third[1].home,third[0].away);
  assert.equal(final[1].home,final[0].away);
  assert.equal(third[0].dateSource,"manager-generated-window");
  record(engine,third[0],{homeGoals:1,awayGoals:0});
  record(engine,third[1],{homeGoals:0,awayGoals:1,homePenalties:5,awayPenalties:4});
  record(engine,final[0],{homeGoals:1,awayGoals:0});
  record(engine,final[1],{homeGoals:0,awayGoals:1,homePenalties:5,awayPenalties:4});
  const done=engine.getProgress();
  assert.equal(done.competitionComplete,true);
  assert.ok(done.champion);assert.ok(done.runnerUp);assert.ok(done.thirdPlace);
  assert.equal(done.finalRanking.length,10);
  assert.equal(new Set(done.finalRanking).size,10);
  assert.equal(engine.getStatistics().matches,51);
  assert.equal(engine.getNationalPlaces().places.copaDoBrasil2028.clubs.length,3);
});

test("Catarinense resolve o mata-mata por pontos, saldo agregado e pênaltis",()=>{
  const engine=createSeasonEngine("catarinense-2027");
  play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
  const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
  for(const match of semis)record(engine,match,{homeGoals:1,awayGoals:0});
  const final=engine.getAvailableMatches().filter(m=>m.phase==="final");
  record(engine,final[0],{homeGoals:2,awayGoals:0});
  record(engine,final[1],{homeGoals:0,awayGoals:1});
  const progress=engine.getProgress();
  assert.equal(progress.phases.find(p=>p.id==="final").state,"completed");
  assert.ok(progress.champion);
});

test("temporadas seguintes deslocam as datas e identificadores",()=>{
  const current=createSeasonEngine("catarinense-2027");
  const next=createSeasonEngine("catarinense-2027",[],{seasonYear:2028});
  assert.equal(current.getFixtures()[0].date,"2027-01-09");
  assert.equal(next.getFixtures()[0].date,"2028-01-09");
  assert.notEqual(current.getFixtures()[0].id,next.getFixtures()[0].id);
});
