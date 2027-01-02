import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { createKazakhstanLeagueSeasonEngine, createKazakhstanCupSeasonEngine } from "../js/core/kazakhstan-engine.js";

test("Kazakhstan Premier League 2027 gera 16 clubes, 30 rodadas e 240 partidas sem rebaixamento",()=>{
 const teams=getClubsForCompetition("kazakhstan-premier-league-2027");
 const engine=createKazakhstanLeagueSeasonEngine({seasonYear:2027,teams});
 const fixtures=engine.getFixtures();
 assert.equal(teams.length,16);
 assert.equal(fixtures.length,240);
 assert.equal(new Set(fixtures.map(x=>x.id)).size,240);
 assert.equal(new Set(fixtures.map(x=>x.round)).size,30);
 assert.ok(fixtures.every(x=>x.date>="2027-03-05"&&x.date<="2027-10-31"));
 assert.equal(engine.getRules().relegationPlaces,0);
});

test("Copa do Cazaquistão reduzida progride em 15 jogos eliminatórios",()=>{
 const teams=getClubsForCompetition("kazakhstan-cup-2027");
 const engine=createKazakhstanCupSeasonEngine({seasonYear:2027,teams});
 assert.equal(teams.length,16);
 let played=0;
 while(!engine.getProgress().competitionComplete){
  const match=engine.getFixtures().find(x=>x.status==="scheduled");
  assert.ok(match,"próxima partida disponível");
  const result=engine.recordMatchResult(match.id,{homeGoals:0,awayGoals:1});
  assert.equal(result.ok,true);
  played++;
 }
 assert.equal(played,15);
 assert.equal(engine.getProgress().totalMatches,15);
 assert.equal(engine.getProgress().champion,engine.getProgress().finalRanking[0]);
});
