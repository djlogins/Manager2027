import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { brasiliense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}) {
 const result=engine.recordMatchResult(match.id,score);
 assert.equal(result.ok,true,`Falha em ${match.id}: ${result.reason}`);
}
function play(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Candangão 2027 tem dez clubes, nove rodadas e 45 jogos em turno único",()=>{
 const engine=createSeasonEngine("brasiliense-2027"),fixtures=engine.getFixtures();
 assert.equal(brasiliense2027Clubs.length,10);
 assert.equal(getClubsForCompetition("brasiliense-2027").length,10);
 assert.equal(fixtures.length,45);
 assert.equal(new Set(fixtures.map(m=>m.id)).size,45);
 assert.equal(new Set(fixtures.map(m=>[m.home,m.away].sort().join("|"))).size,45);
 for(const club of brasiliense2027Clubs)assert.equal(fixtures.filter(m=>m.home===club.id||m.away===club.id).length,9);
 for(let round=1;round<=9;round++){
  const games=fixtures.filter(m=>m.round===round);
  assert.equal(games.length,5);
  assert.equal(new Set(games.flatMap(m=>[m.home,m.away])).size,10);
 }
});

test("Candangão preserva confrontos e janelas oficiais, incluindo pausa de Carnaval",()=>{
 const fixtures=createSeasonEngine("brasiliense-2027").getFixtures();
 const find=(home,away)=>fixtures.find(m=>m.home===home&&m.away===away);
 assert.ok(find("samambaia-df","brasiliense"));
 assert.ok(find("brasiliense","gama"));
 assert.ok(find("ceilandia","brasiliense"));
 assert.deepEqual(fixtures.find(m=>m.round===1).dateWindow,["2027-01-09","2027-01-10"]);
 assert.deepEqual(fixtures.find(m=>m.round===6).dateWindow,["2027-02-04","2027-02-05","2027-02-06"]);
 assert.ok(fixtures.every(m=>m.dateSource==="official-basic-date-window"));
 assert.ok(fixtures.every(m=>!m.date.startsWith("2027-02-07")&&!m.date.startsWith("2027-02-08")&&!m.date.startsWith("2027-02-09")&&!m.date.startsWith("2027-02-10")&&!m.date.startsWith("2027-02-11")));
 const last=fixtures.filter(m=>m.round===9);
 assert.equal(last.length,5);
});

test("quatro semifinalistas, dois rebaixados e classificação pelo melhor ranqueado no empate agregado",()=>{
 const engine=createSeasonEngine("brasiliense-2027");
 play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
 const progress=engine.getProgress();
 assert.equal(progress.firstPhaseComplete,true);
 assert.equal(progress.qualified.length,4);
 assert.equal(progress.relegated.length,2);
 const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
 assert.equal(semis.length,4);
 for(const match of semis)record(engine,match,{homeGoals:0,awayGoals:0});
 const after=engine.getProgress();
 assert.equal(after.phases.find(p=>p.id==="semifinal").state,"completed");
 const top=progress.qualified;
 const semiWinners=after.phases.find(p=>p.id==="semifinal").matches;
 assert.equal(semiWinners[2].home,top[0]);
 assert.equal(semiWinners[3].home,top[1]);
 const final=engine.getAvailableMatches().find(m=>m.phase==="final");
 assert.ok(final);
 assert.equal(final.time,"16:00");
 assert.equal(final.venue,"Arena BRB Mané Garrincha");
 record(engine,final,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
 const done=engine.getProgress();
 assert.equal(done.competitionComplete,true);
 assert.ok(done.champion);
 assert.ok(done.runnerUp);
 assert.equal(engine.getStatistics().matches,50);
 assert.equal(done.finalRanking.length,10);
 assert.equal(new Set(done.finalRanking).size,10);
});

test("Candangão desloca datas da temporada e mantém vagas nacionais do campeão",()=>{
 const current=createSeasonEngine("brasiliense-2027");
 const next=createSeasonEngine("brasiliense-2027",[],{seasonYear:2028});
 assert.equal(current.getFixtures()[0].date,"2027-01-09");
 assert.equal(next.getFixtures()[0].date,"2028-01-09");
 assert.equal(current.getAvailableMatches().length,45);
 assert.equal(current.getNationalPlaces().status,"champion-guaranteed-runner-up-conditional");
});
