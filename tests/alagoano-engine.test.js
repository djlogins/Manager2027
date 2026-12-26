import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { alagoano2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}) {
 const result=engine.recordMatchResult(match.id,score);
 assert.equal(result.ok,true,`Falha em ${match.id}: ${result.reason}`);
}
function play(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Alagoano 2027 tem oito clubes, sete rodadas e 28 partidas de turno único",()=>{
 const engine=createSeasonEngine("alagoano-2027"),fixtures=engine.getFixtures();
 assert.equal(alagoano2027Clubs.length,8);assert.equal(getClubsForCompetition("alagoano-2027").length,8);
 assert.equal(alagoano2027Clubs.find(c=>c.id==="sporting-al")?.city,"Teotônio Vilela");
 assert.equal(fixtures.length,28);assert.equal(new Set(fixtures.map(m=>m.id)).size,28);
 assert.equal(new Set(fixtures.map(m=>[m.home,m.away].sort().join("|"))).size,28);
 for(const club of alagoano2027Clubs)assert.equal(fixtures.filter(m=>m.home===club.id||m.away===club.id).length,7);
 for(let round=1;round<=7;round++)assert.equal(fixtures.filter(m=>m.round===round).length,4);
});

test("Alagoano preserva os confrontos, datas, horários e estádios da tabela detalhada da FAF",()=>{
 const fixtures=createSeasonEngine("alagoano-2027").getFixtures();
 const find=(home,away)=>fixtures.find(m=>m.home===home&&m.away===away);
 assert.equal(find("crb","sporting-al")?.date,"2027-01-09");
 assert.equal(find("crb","sporting-al")?.time,"16:00");
 assert.equal(find("murici","csa")?.venue,"Estádio José Gomes da Costa");
 assert.equal(find("cruzeiro-al","coruripe")?.date,"2027-01-10");
 assert.equal(find("sporting-al","coruripe")?.venue,undefined);
 assert.equal(find("crb","csa")?.date,"2027-01-23");
 assert.equal(find("asa","crb")?.date,"2027-01-30");
 assert.equal(find("sporting-al","cruzeiro-al")?.date,"2027-02-06");
 assert.ok(fixtures.every(m=>m.dateSource==="official-detailed-table"));
});

test("quatro semifinalistas, um rebaixado e mata-mata em ida e volta",()=>{
 const engine=createSeasonEngine("alagoano-2027");
 play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
 const progress=engine.getProgress();
 assert.equal(progress.firstPhaseComplete,true);assert.equal(progress.qualified.length,4);
 assert.equal(progress.relegated.length,1);assert.equal(progress.relegated[0],progress.firstPhaseStandings[7].clubId);
 const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
 assert.equal(semis.length,4);
 assert.deepEqual(semis.map(m=>m.dateWindow?.length??0),[2,2,2,2]);
 for(const match of semis.filter(m=>m.round===8))record(engine,match,{homeGoals:0,awayGoals:0});
 for(const match of semis.filter(m=>m.round===9))record(engine,match,{homeGoals:1,awayGoals:0});
 const finals=engine.getAvailableMatches().filter(m=>m.phase==="final");
 assert.equal(finals.length,2);
 record(engine,finals[0],{homeGoals:0,awayGoals:0});
 record(engine,finals[1],{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
 const done=engine.getProgress();
 assert.equal(done.competitionComplete,true);assert.ok(done.champion);assert.ok(done.runnerUp);
 assert.equal(engine.getStatistics().matches,34);
 assert.equal(done.finalRanking.length,8);assert.equal(new Set(done.finalRanking).size,8);
});

test("datas da carreira seguinte preservam os dias e meses oficiais da competição",()=>{
 const current=createSeasonEngine("alagoano-2027"),next=createSeasonEngine("alagoano-2027",[],{seasonYear:2028});
 assert.equal(current.getFixtures()[0].date,"2027-01-09");
 assert.equal(next.getFixtures()[0].date,"2028-01-09");
 assert.equal(current.getAvailableMatches().length,28);
});
