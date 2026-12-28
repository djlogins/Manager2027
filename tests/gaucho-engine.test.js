import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { gaucho2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}){const result=engine.recordMatchResult(match.id,score);assert.equal(result.ok,true,"Falha em "+match.id+": "+result.reason);}
function play(engine,matches,score){for(const match of matches)record(engine,match,score);}

test("Gauchão 2027 cadastra os 12 clubes e os 36 confrontos cruzados oficiais",()=>{
 const engine=createSeasonEngine("gaucho-2027"),fixtures=engine.getFixtures();
 assert.equal(gaucho2027Clubs.length,12);assert.equal(getClubsForCompetition("gaucho-2027").length,12);
 assert.equal(fixtures.length,36);assert.equal(new Set(fixtures.map(m=>m.id)).size,36);
 for(const club of gaucho2027Clubs){const games=fixtures.filter(m=>m.home===club.id||m.away===club.id);assert.equal(games.length,6,club.id);}
 assert.ok(fixtures.every(m=>m.dateSource==="official-round-window"&&m.venue));
 assert.equal(fixtures.find(m=>m.home==="gremio"&&m.away==="ypiranga-rs")?.venue,"Arena do Grêmio, Porto Alegre");
 assert.equal(fixtures.find(m=>m.home==="gremio"&&m.away==="internacional")?.round,4);
 for(let round=1;round<=6;round++){const games=fixtures.filter(m=>m.round===round);assert.equal(games.length,6);assert.equal(new Set(games.flatMap(m=>[m.home,m.away])).size,12);}
});

test("Gauchão gera quartas, semifinais, final, Troféu Farroupilha e quadrangular de permanência",()=>{
 const engine=createSeasonEngine("gaucho-2027");play(engine,engine.getFixtures());
 const p=engine.getProgress();assert.equal(p.firstPhaseComplete,true);assert.equal(p.qualified.length,8);
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="quarterfinal").length,4);
 const qf=engine.getAvailableMatches().filter(m=>m.phase==="quarterfinal");play(engine,qf);
 const semis=engine.getAvailableMatches().filter(m=>m.phase==="semifinal");assert.equal(semis.length,4);
 const far=engine.getAvailableMatches().filter(m=>m.phase==="farroupilha-semifinal");assert.equal(far.length,4);
 const relegation=engine.getAvailableMatches().filter(m=>m.phase==="relegation");assert.equal(relegation.length,12);
 for(const m of semis.filter(m=>m.leg===1))record(engine,m,{homeGoals:1,awayGoals:0});
 for(const m of semis.filter(m=>m.leg===2))record(engine,m,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});
 const final=engine.getAvailableMatches().filter(m=>m.phase==="final");assert.equal(final.length,2);
 for(const m of final.filter(m=>m.leg===1))record(engine,m,{homeGoals:1,awayGoals:0});
 for(const m of final.filter(m=>m.leg===2))record(engine,m,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});
 for(const m of far.filter(m=>m.leg===1))record(engine,m,{homeGoals:1,awayGoals:0});
 for(const m of far.filter(m=>m.leg===2))record(engine,m,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});
 const farFinal=engine.getAvailableMatches().filter(m=>m.phase==="farroupilha-final");assert.equal(farFinal.length,2);
 for(const m of farFinal.filter(m=>m.leg===1))record(engine,m,{homeGoals:1,awayGoals:0});
 for(const m of farFinal.filter(m=>m.leg===2))record(engine,m,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});
 play(engine,engine.getAvailableMatches().filter(m=>m.phase==="relegation"));
 const done=engine.getProgress();assert.equal(done.competitionComplete,true);assert.equal(done.finalRanking.length,12);
 assert.equal(new Set(done.finalRanking).size,12);assert.ok(done.champion);assert.ok(done.farroupilhaChampion);
 assert.equal(done.relegated.length,2);assert.equal(engine.getStatistics().matches,64);
 assert.equal(engine.getNationalPlaces().places.copaDoBrasil2028.clubs.length,5);
 const national=engine.getNationalPlaces({nationalStatusByClub:{[done.finalRanking[0]]:{series2028:["A"]}}});
 assert.deepEqual(national.places.brasileiraoSerieD2028.clubs,done.finalRanking.slice(1,3));
});

test("temporada seguinte desloca os identificadores e mantém as datas-base",()=>{
 const a=createSeasonEngine("gaucho-2027"),b=createSeasonEngine("gaucho-2027",[],{seasonYear:2028});
 assert.equal(a.getFixtures()[0].date,"2027-01-09");assert.equal(b.getFixtures()[0].date,"2028-01-09");
 assert.notEqual(a.getFixtures()[0].id,b.getFixtures()[0].id);
});
