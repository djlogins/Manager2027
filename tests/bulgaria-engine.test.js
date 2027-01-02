import test from "node:test";
import assert from "node:assert/strict";
import {createBulgariaLeagueSeasonEngine,createBulgariaCupSeasonEngine} from "../js/core/bulgaria-engine.js";
import {bulgariaFirstLeagueClubs2026_27,bulgariaCupClubs2026_27} from "../js/data/bulgaria-2026-27.js";
import {uefaAccessList2027_28} from "../js/data/european-leagues-2026-27.js";

test("Parva Liga tem 14 clubes e 26 jornadas regulares",()=>{
 const e=createBulgariaLeagueSeasonEngine({teams:bulgariaFirstLeagueClubs2026_27});
 const f=e.getFixtures();
 assert.equal(f.length,182);
 assert.equal(new Set(f.map(x=>x.id)).size,182);
 assert.equal(new Set(f.map(x=>x.round)).size,26);
 assert.equal(e.getRules().relegationPlaces,0);
 assert.equal(e.getRules().championshipGroup.clubs,4);
 assert.equal(e.getRules().conferenceGroup.clubs,4);
 assert.equal(e.getRules().survivalGroup.clubs,6);
 for(const c of bulgariaFirstLeagueClubs2026_27)assert.equal(f.filter(m=>m.home===c.id||m.away===c.id).length,26);
});

test("grupos da segunda fase só são gerados após concluir a fase regular",()=>{
 const e=createBulgariaLeagueSeasonEngine({teams:bulgariaFirstLeagueClubs2026_27});
 const first=e.getFixtures();
 for(const m of first)assert.equal(e.recordMatchResult(m.id,{homeGoals:1,awayGoals:0}).ok,true);
 const all=e.getFixtures();
 assert.equal(all.length,221);
 assert.equal(all.filter(m=>m.phase==="championship").length,12);
 assert.equal(all.filter(m=>m.phase==="conference").length,12);
 assert.equal(all.filter(m=>m.phase==="survival").length,15);
 assert.equal(e.getGroupStandings("championship")[0].played,32);
 for(const m of all.filter(x=>x.phase!=="regular-season"))assert.equal(e.recordMatchResult(m.id,{homeGoals:1,awayGoals:0}).ok,true);
 const complete=e.getFixtures();
 assert.equal(complete.length,222);
 const playoff=complete.find(m=>m.phase==="european-playoff");
 assert.ok(playoff);
 assert.equal(e.recordMatchResult(playoff.id,{homeGoals:1,awayGoals:1}).reason,"penalties-required");
 assert.equal(e.recordMatchResult(playoff.id,{homeGoals:1,awayGoals:1,homePenalties:4,awayPenalties:3}).ok,true);
 assert.equal(e.getProgress().relegated.length,0);
 assert.equal(e.getNationalPlaces().conferenceLeague.playoffWinner.club,playoff.home);
});

test("Copa reduzida tem 14 clubes da elite e dois convidados exclusivos",()=>{
 assert.equal(bulgariaCupClubs2026_27.length,16);
 assert.equal(bulgariaCupClubs2026_27.filter(c=>c.competitionIds.includes("bulgaria-first-league-2026-27")).length,14);
 assert.equal(bulgariaCupClubs2026_27.filter(c=>!c.competitionIds.includes("bulgaria-first-league-2026-27")).length,2);
 const e=createBulgariaCupSeasonEngine({teams:bulgariaCupClubs2026_27});
 assert.equal(e.getFixtures().length,8);
 assert.equal(e.getRules().matches,15);
 const m=e.getFixtures()[0];
 assert.equal(e.recordMatchResult(m.id,{homeGoals:1,awayGoals:1}).reason,"penalties-required");
 assert.equal(e.recordMatchResult(m.id,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4}).ok,true);
});

test("acesso europeu búlgaro 2027/28 contém quatro vagas",()=>{
 const a=uefaAccessList2027_28.bulgaria;
 assert.equal(a.championsLeagueQualifying.leaguePosition,1);
 assert.equal(a.championsLeagueQualifying.round,"first-qualifying-round");
 assert.equal(a.europaLeague.cupWinner,true);
 assert.equal(a.europaLeague.cupWinnerRound,"first-qualifying-round");
 assert.deepEqual(a.conferenceLeague.leaguePositions,[2,3]);
 assert.equal(a.totalPlaces,4);
});
