import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { acreano2027Clubs } from "../js/data/brazilian-state-competitions.js";

function record(engine,match,score){const result=engine.recordMatchResult(match.id,score);assert.equal(result.ok,true,`Falha em ${match.id}: ${result.reason}`);}
function playAll(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Acreanão 2027 tem oito clubes, sete jogos por equipe e 28 partidas em turno único",()=>{
 const engine=createSeasonEngine("acreano-2027"),fixtures=engine.getFixtures();
 assert.equal(acreano2027Clubs.length,8);assert.equal(fixtures.length,28);
 assert.equal(new Set(fixtures.map(m=>m.id)).size,28);
 assert.equal(new Set(fixtures.map(m=>[m.home,m.away].sort().join("|"))).size,28);
 for(const club of acreano2027Clubs)assert.equal(fixtures.filter(m=>m.home===club.id||m.away===club.id).length,7);
 for(let round=1;round<=7;round++)assert.equal(fixtures.filter(m=>m.round===round).length,4);
});

test("Acreanão preserva confrontos e detalhes publicados na tabela atualizada em 21/12/2026",()=>{
 const fixtures=createSeasonEngine("acreano-2027").getFixtures();
 const find=(home,away)=>fixtures.find(m=>m.home===home&&m.away===away);
 assert.equal(find("santa-cruz-ac","atletico-acreano")?.date,"2027-01-09");
 assert.equal(find("santa-cruz-ac","atletico-acreano")?.time,"15:30");
 assert.equal(find("rio-branco-ac","placido-de-castro")?.date,"2027-01-12");
 assert.equal(find("rio-branco-ac","placido-de-castro")?.time,"17:00");
 assert.equal(find("galvez","adesg")?.date,"2027-01-12");
 assert.equal(find("independencia-ac","atletico-acreano")?.date,"2027-01-16");
 assert.equal(find("adesg","rio-branco-ac")?.time,"17:45");
 assert.equal(find("galvez","humaita")?.date,"2027-01-17");
 assert.equal(find("santa-cruz-ac","placido-de-castro")?.time,"18:15");
 assert.equal(find("santa-cruz-ac","rio-branco-ac")?.date,"2027-02-27");
 assert.ok(fixtures.filter(m=>m.dateSource==="official-updated-table").length>=7);
 assert.ok(fixtures.every(m=>m.date<"2027-02-06"||m.date>"2027-02-10"),"não deve haver partidas durante a pausa de Carnaval");
});

test("quatro semifinalistas, vantagem dos dois primeiros e classificação final com terceiro lugar",()=>{
 const engine=createSeasonEngine("acreano-2027");
 playAll(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
 const progress=engine.getProgress();
 assert.equal(progress.firstPhaseComplete,true);assert.equal(progress.qualified.length,4);assert.equal(progress.relegated.length,2);
 const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");
 assert.equal(semis.length,4);
 for(const match of semis.filter(m=>m.round===8))record(engine,match,{homeGoals:1,awayGoals:0});
 for(const match of semis.filter(m=>m.round===9))record(engine,match,{homeGoals:1,awayGoals:0});
 const later=engine.getAvailableMatches();
 const final=later.find(m=>m.phase==="final"),third=later.find(m=>m.phase==="third-place");
 assert.ok(final);assert.ok(third);
 record(engine,final,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
 record(engine,third,{homeGoals:2,awayGoals:0});
 const done=engine.getProgress();
 assert.equal(done.competitionComplete,true);assert.equal(done.finalRanking.length,8);
 assert.equal(new Set(done.finalRanking).size,8);assert.ok(done.champion);assert.ok(done.thirdPlace);
 assert.equal(engine.getStatistics().matches,34);
});

test("datas das fases finais e ano da carreira são deslocados corretamente",()=>{
 const current=createSeasonEngine("acreano-2027"),next=createSeasonEngine("acreano-2027",[],{seasonYear:2028});
 assert.equal(current.getFixtures()[0].date.startsWith("2027-"),true);
 assert.equal(next.getFixtures()[0].date.startsWith("2028-"),true);
 assert.equal(current.getAvailableMatches().length,28);
});
