import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { createBelarusLeagueSeasonEngine, createBelarusCupSeasonEngine } from "../js/core/belarus-engine.js";

const clubs=getClubsForCompetition("belarus-premier-league-2027");

test("Vysshaya Liga 2027 gera 30 jornadas e 240 jogos sem rebaixamento",()=>{
 const league=createBelarusLeagueSeasonEngine({seasonYear:2027,teams:clubs});
 assert.equal(league.getFixtures().length,240);
 assert.equal(new Set(league.getFixtures().map(x=>x.id)).size,240);
 assert.equal(league.getRules().relegationPlaces,0);
 assert.equal(league.getFixtures().filter(x=>x.round===1).length,8);
 assert.equal(league.getFixtures().filter(x=>x.round===30).length,8);
 assert.equal(league.getProgress().relegated.length,0);
});

test("Copa do Belarus reduzida usa os mesmos 16 clubes e termina em 15 partidas",()=>{
 const cup=createBelarusCupSeasonEngine({seasonYear:2028,teams:getClubsForCompetition("belarus-cup-2027-28")});
 assert.equal(cup.getFixtures().length,8);
 assert.equal(cup.getRules().participants,16);
 assert.equal(cup.getRules().matches,15);
 assert.equal(cup.getFixtures().filter(x=>x.phase==="round-of-16").length,8);
});

test("Copa exige pênaltis em empate e cria a fase seguinte após resultados",()=>{
 const cup=createBelarusCupSeasonEngine({seasonYear:2028,teams:clubs});
 const first=cup.getFixtures();
 for(const match of first) cup.recordMatchResult(match.id,{homeGoals:2,awayGoals:0});
 const quarter=cup.getFixtures().filter(x=>x.phase==="quarter-final");
 assert.equal(quarter.length,4);
 const tied=cup.recordMatchResult(quarter[0].id,{homeGoals:1,awayGoals:1});
 assert.equal(tied.ok,false);
 assert.equal(tied.reason,"penalties-required");
});
