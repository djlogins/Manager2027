import test from "node:test";
import assert from "node:assert/strict";
import { createParaguayLeagueEngine, createParaguayCupEngine } from "../js/core/paraguay-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Copa de Primera tem 12 clubes e 264 jogos divididos igualmente entre Apertura e Clausura",()=>{
 const teams=getClubsForCompetition("paraguay-primera-2027"),engine=createParaguayLeagueEngine({teams}),fx=engine.getFixtures();
 assert.equal(teams.length,12);assert.equal(fx.length,264);assert.equal(fx.filter(x=>x.phase==="apertura").length,132);assert.equal(fx.filter(x=>x.phase==="clausura").length,132);
 assert.equal(engine.getGroups().length,2);assert.equal(engine.getProgress().totalMatches,264);
});
test("Copa de Primera tem calendário dentro das janelas oficiais e nenhum confronto duplicado no mesmo torneio",()=>{
 const fx=createParaguayLeagueEngine({teams:getClubsForCompetition("paraguay-primera-2027")}).getFixtures();
 assert.ok(fx.filter(x=>x.phase==="apertura").every(x=>x.date>="2027-01-29"&&x.date<="2027-06-27"));
 assert.ok(fx.filter(x=>x.phase==="clausura").every(x=>x.date>="2027-07-16"&&x.date<="2027-12-05"));
 assert.equal(new Set(fx.map(x=>x.id)).size,264);
});
test("Copa Paraguay cadastra 74 clubes de cinco origens e não cria ligas inferiores selecionáveis",()=>{
 const cupTeams=getClubsForCompetition("copa-paraguay-2027"),leagueTeams=getClubsForCompetition("paraguay-primera-2027");
 assert.equal(cupTeams.length,74);assert.equal(leagueTeams.length,12);
 assert.equal(cupTeams.filter(x=>x.competitionIds.includes("paraguay-primera-2027")).length,12);
 const engine=createParaguayCupEngine({teams:cupTeams});
 assert.equal(engine.getFixtures().length,26);
 assert.equal(engine.getGroups()[0].clubIds.length,74);
});
test("Copa Paraguay exige a lista completa de 74 participantes",()=>{
 assert.throws(()=>createParaguayCupEngine({teams:getClubsForCompetition("paraguay-primera-2027")}),/74 clubes/);
});
test("catálogo, regras e motor geral reconhecem as competições paraguaias",()=>{
 assert.equal(getCompetitionById("paraguay-primera-2027").status,"available");
 assert.equal(getCompetitionById("copa-paraguay-2027").participantCount,74);
 assert.equal(getCompetitionRules("copa-paraguay-2027").participants.total,74);
 assert.equal(createSeasonEngine("paraguay-primera-2027").getFixtures().length,264);
 assert.equal(createSeasonEngine("copa-paraguay-2027").getFixtures().length,26);
});


