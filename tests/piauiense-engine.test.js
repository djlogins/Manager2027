import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { piauiense2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
function record(e,m,s){const r=e.recordMatchResult(m.id,s);assert.equal(r.ok,true,"Falha em "+m.id+": "+r.reason);}
function playFirst(e){for(const m of e.getFixtures())record(e,m,{homeGoals:1,awayGoals:0});}
function playTies(e,p){const ms=e.getAvailableMatches().filter(m=>m.phase===p);for(let i=0;i<ms.length;i+=2){record(e,ms[i],{homeGoals:1,awayGoals:0});record(e,ms[i+1],{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});}}
test("Piauiense 2027 cadastra oito participantes oficiais",()=>{const e=createSeasonEngine("piauiense-2027");assert.equal(piauiense2027Clubs.length,8);assert.equal(getClubsForCompetition("piauiense-2027").length,8);});
test("primeira fase tem 28 jogos e sete partidas por clube",()=>{const e=createSeasonEngine("piauiense-2027"),f=e.getFixtures();assert.equal(f.length,28);assert.equal(new Set(f.map(m=>m.id)).size,28);for(const c of piauiense2027Clubs)assert.equal(f.filter(m=>m.home===c.id||m.away===c.id).length,7,c.name);assert.equal(f[0].home,"oeirense");assert.equal(f[0].away,"river-pi");assert.equal(f[0].date,"2027-01-09");assert.equal(f[0].time,"15:45");assert.equal(f[0].venue,"Gerson Campos");assert.equal(f.find(m=>m.home==="atletico-pi"&&m.away==="river-pi").dateSource,"generated-window");
  assert.deepEqual(f.find(m=>m.home==="atletico-pi"&&m.away==="river-pi").dateWindow,["2027-01-30","2027-02-03"]);
  assert.equal(f.at(-1).dateSource,"pending-official");assert.equal(f.at(-1).time,undefined);});
test("quatro primeiros avançam e dois últimos são rebaixados",()=>{const e=createSeasonEngine("piauiense-2027");playFirst(e);const p=e.getProgress();assert.equal(p.firstPhaseComplete,true);assert.equal(p.qualified.length,4);assert.equal(p.relegated.length,2);assert.equal(e.getAvailableMatches().filter(m=>m.phase==="semifinal").length,4);});
test("semifinais e final em ida e volta definem o campeão",()=>{const e=createSeasonEngine("piauiense-2027");playFirst(e);playTies(e,"semifinal");const f=e.getAvailableMatches().filter(m=>m.phase==="final");assert.equal(f.length,2);record(e,f[0],{homeGoals:1,awayGoals:0});record(e,f[1],{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4});const p=e.getProgress();assert.equal(p.competitionComplete,true);assert.ok(p.champion);assert.ok(p.runnerUp);assert.equal(p.finalRanking.length,8);assert.equal(e.getStatistics().matches,34);});
test("resultados salvos e datas de temporada futura são preservados",()=>{const e=createSeasonEngine("piauiense-2027"),m=e.getFixtures()[0];record(e,m,{homeGoals:2,awayGoals:1});assert.equal(createSeasonEngine("piauiense-2027",e.getResults()).getResults().length,1);assert.equal(createSeasonEngine("piauiense-2027",[],{seasonYear:2028}).getFixtures()[0].date,"2028-01-09");});
