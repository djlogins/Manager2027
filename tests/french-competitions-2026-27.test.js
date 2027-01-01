import test from "node:test";
import assert from "node:assert/strict";
import { frenchLeagueClubs2026_27, frenchLeagues2026_27, frenchLigue1Clubs2026_27, frenchLigue2Clubs2026_27, frenchLigue3Clubs2026_27 } from "../js/data/french-leagues-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Etapa 84: França 2026/27 cadastra 18 clubes em cada uma das três divisões",()=>{
 assert.equal(frenchLeagueClubs2026_27.length,54);
 assert.equal(new Set(frenchLeagueClubs2026_27.map(c=>c.id)).size,54);
 assert.equal(frenchLigue1Clubs2026_27.length,18);
 assert.equal(frenchLigue2Clubs2026_27.length,18);
 assert.equal(frenchLigue3Clubs2026_27.length,18);
 for(const league of frenchLeagues2026_27){
  assert.equal(getClubsForCompetition(league.id).length,18,league.id);
  assert.equal(getCompetitionById(league.id)?.status,"available");
  assert.equal(createSeasonEngine(league.id).getFixtures().length,306,league.id);
 }
});

test("Etapa 84: Ligue 3 não possui rebaixamento por regra do projeto",()=>{
 const rules=getCompetitionRules("france-ligue-3-2026-27");
 assert.equal(rules.relegation.directPlaces,0);
 assert.equal(rules.relegation.policy,"no-relegation-by-project-decision");
});

test("Etapa 84: Coupe de France adaptada começa com Ligue 2 e Ligue 3 e inclui os 54 profissionais",()=>{
 const cupId="france-coupe-de-france-2026-27";
 assert.equal(getClubsForCompetition(cupId).length,54);
 assert.equal(getCompetitionById(cupId)?.participantCount,54);
 const cup=createSeasonEngine(cupId);
 assert.equal(cup.getFixtures().length,18);
 assert.equal(cup.getProgress().participants.length,54);
 for(const match of cup.getFixtures()) assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 let entry=cup.getProgress().phases.find(p=>p.id==="ligue2-entry");
 assert.ok(entry);
 assert.equal(entry.totalMatches,11);
 assert.equal(entry.byeClubIds.length,5);
 for(const match of cup.getFixtures().filter(m=>m.phase==="ligue2-entry")) assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 entry=cup.getProgress().phases.find(p=>p.id==="round-of-32");
 assert.ok(entry);
 assert.equal(entry.totalMatches,2);
 assert.equal(entry.byeClubIds.length,30);
});
