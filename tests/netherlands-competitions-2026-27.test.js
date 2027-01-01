import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { netherlandsEredivisieClubs2026_27,netherlandsEersteDivisieClubs2026_27,netherlandsCupEligibleClubs2026_27 } from "../js/data/netherlands-leagues-2026-27.js";
const FIRST="netherlands-eredivisie-2026-27",SECOND="netherlands-eerste-divisie-2026-27",CUP="netherlands-knvb-beker-2026-27",PLAYOFF="netherlands-promotion-playoff-2026-27";
test("Países Baixos cadastra 18 clubes na Eredivisie, 20 na Eerste Divisie e 34 elegíveis à copa",()=>{
 assert.equal(netherlandsEredivisieClubs2026_27.length,18);
 assert.equal(netherlandsEersteDivisieClubs2026_27.length,20);
 assert.equal(netherlandsCupEligibleClubs2026_27.length,34);
 assert.equal(getClubsForCompetition(FIRST).length,18);
 assert.equal(getClubsForCompetition(SECOND).length,20);
 assert.equal(getClubsForCompetition(CUP).length,34);
 assert.equal(netherlandsEersteDivisieClubs2026_27.filter(c=>c.reserveTeam).length,4);
 assert.ok([...netherlandsEredivisieClubs2026_27,...netherlandsEersteDivisieClubs2026_27].every(c=>/^https:\/\//.test(c.crestSource)));
 assert.ok(netherlandsCupEligibleClubs2026_27.every(c=>c.cupEligible&&!c.reserveTeam));
});
test("Países Baixos libera as duas divisões e a KNVB Beker para carreira",()=>{
 const playable=getPlayableCompetitionsForCountry("netherlands");
 for(const id of [FIRST,SECOND,CUP])assert.ok(playable.some(c=>c.id===id));
 assert.equal(playable.some(c=>c.id===PLAYOFF),false);
});
test("Eredivisie e Eerste Divisie geram 306 e 380 partidas e a segunda não rebaixa",()=>{
 const first=createSeasonEngine(FIRST,[],{seasonYear:2027});
 const second=createSeasonEngine(SECOND,[],{seasonYear:2027});
 assert.equal(first.getFixtures().length,306);
 assert.equal(second.getFixtures().length,380);
 assert.equal(first.getFixtures()[0].date,"2026-08-07");
 assert.equal(first.getFixtures().at(-1).date,"2027-05-23");
 assert.equal(second.getFixtures()[0].date,"2026-08-07");
 assert.equal(second.getFixtures().at(-1).date,"2027-05-14");
 assert.equal(second.getProgress().relegated.length,0);
 assert.equal(second.getProgress().customRelegationPolicy,"none");
});
test("KNVB Beker adaptada conclui a chave de 34 clubes sem equipes Jong",()=>{
 const cup=createSeasonEngine(CUP,[],{seasonYear:2027});
 assert.equal(cup.getFixtures().length,2);
 assert.equal(cup.getProgress().totalMatches,33);
 let guard=0;
 while(!cup.getProgress().competitionComplete&&guard++<40){
  const pending=cup.getAvailableMatches().filter(m=>m.status!=="played");
  assert.ok(pending.length>0);
  for(const match of pending)assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 }
 assert.equal(cup.getProgress().competitionComplete,true);
 assert.equal(cup.getProgress().matchesPlayed,33);
 assert.ok(cup.getProgress().champion);
});
test("Nacompetitie só libera confrontos depois de definir os sete participantes",()=>{
 const waiting=createSeasonEngine(PLAYOFF,[],{seasonYear:2027});
 assert.equal(waiting.getProgress().status,"awaiting-league-results");
 const teams=["eredivisie-16","period-1","period-2","period-3","period-4","best-1","best-2"];
 const playoff=createSeasonEngine(PLAYOFF,[],{seasonYear:2027,participants:{netherlandsPromotionPlayoff:teams}});
 assert.equal(playoff.getFixtures().length,4);
 assert.equal(playoff.getProgress().totalMatches,12);
});
test("Service Worker inclui motores, catálogo e escudos neerlandeses no cache offline",async()=>{
 const worker=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
 assert.ok(worker.includes('CACHE_PREFIX}v372'));
 for(const path of ["netherlands-leagues-2026-27.js","netherlands-leagues-engine.js","netherlands-knvb-beker-engine.js","netherlands-promotion-playoff-engine.js","netherlands-season-transition.js"])assert.ok(worker.includes(path));
 assert.ok(worker.includes("/JoseArroyave/football-logos/main/logos/netherlands/"));
});
