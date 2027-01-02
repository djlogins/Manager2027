import test from "node:test";
import assert from "node:assert/strict";
import { createBosniaLeagueSeasonEngine, createBosniaCupSeasonEngine } from "../js/core/bosnia-engine.js";
import { bosniaPremierLeagueClubs2026_27, bosniaCupClubs2026_27 } from "../js/data/bosnia-2026-27.js";
import { uefaAccessList2027_28 } from "../js/data/european-leagues-2026-27.js";

test("Premijer Liga BiH tem 10 clubes, 36 jornadas e 180 partidas sem rebaixamento",()=>{
 const engine=createBosniaLeagueSeasonEngine({teams:bosniaPremierLeagueClubs2026_27});
 const fixtures=engine.getFixtures();
 assert.equal(fixtures.length,180);
 assert.equal(new Set(fixtures.map(x=>x.id)).size,180);
 assert.equal(new Set(fixtures.map(x=>x.round)).size,36);
 assert.equal(engine.getRules().relegationPlaces,0);
 assert.equal(engine.getRules().format,"four-round-robin");
 assert.ok(fixtures.every(x=>x.dateSource==="game-generated"));
 const dates=new Map(); for(const match of fixtures){for(const id of [match.home,match.away]){const key=match.date+":"+id;assert.equal(dates.has(key),false,"clube não pode jogar duas vezes na mesma data");dates.set(key,true);}}
 for(const club of bosniaPremierLeagueClubs2026_27) assert.equal(fixtures.filter(x=>x.home===club.id||x.away===club.id).length,36);
});

test("Copa da Bósnia tem 16 participantes e 15 jogos eliminatórios",()=>{
 const engine=createBosniaCupSeasonEngine({teams:bosniaCupClubs2026_27});
 const first=engine.getFixtures();
 assert.equal(first.length,8);
 assert.equal(first.filter(x=>x.phase==="round-of-16").length,8);
 assert.equal(engine.getRules().matches,15);
 assert.equal(new Set(bosniaCupClubs2026_27.map(x=>x.id)).size,16);
 assert.equal(bosniaCupClubs2026_27.filter(x=>x.competitionIds.includes("bosnia-premier-league-2026-27")).length,10);
 assert.equal(bosniaCupClubs2026_27.filter(x=>!x.competitionIds.includes("bosnia-premier-league-2026-27")).length,6);
 for(const match of [...first]) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.getFixtures().filter(x=>x.phase==="quarter-final").length,4);
});

test("empate na Copa exige pênaltis e classifica o vencedor para Conference League Q2",()=>{
 const engine=createBosniaCupSeasonEngine({teams:bosniaCupClubs2026_27});
 const match=engine.getFixtures()[0];
 assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1}).reason,"penalties-required");
 assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4}).ok,true);
 assert.equal(engine.getNationalPlaces().conferenceLeague.round,"second-qualifying-round");
});

test("acesso UEFA 2027/28 da Bósnia tem quatro vagas e nenhuma para Europa League",()=>{
 const access=uefaAccessList2027_28["bosnia-and-herzegovina"];
 assert.equal(access.championsLeagueQualifying.leaguePosition,1);
 assert.equal(access.championsLeagueQualifying.round,"first-qualifying-round");
 assert.equal(access.europaLeague.cupWinner,false);
 assert.deepEqual(access.conferenceLeague.leaguePositions,[2,3]);
 assert.equal(access.conferenceLeague.round,"first-qualifying-round");
 assert.equal(access.conferenceLeague.cupWinnerRound,"second-qualifying-round");
 assert.equal(access.totalPlaces,4);
});
