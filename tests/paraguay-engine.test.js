import test from "node:test";
import assert from "node:assert/strict";
import { createParaguayLeagueEngine, createParaguayCupEngine, getParaguayContinentalPlaces } from "../js/core/paraguay-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

test("Copa de Primera tem 12 clubes e 264 jogos divididos igualmente entre Apertura e Clausura",()=>{
 const teams=getClubsForCompetition("paraguay-primera-2027"),engine=createParaguayLeagueEngine({teams}),fx=engine.getFixtures();
 assert.equal(teams.length,12);assert.ok(teams.some(x=>x.id==="deportivo-santani"));assert.ok(teams.some(x=>x.id==="general-caballero-jlm"));assert.ok(!teams.some(x=>x.id==="rubi-nu"||x.id==="san-lorenzo-paraguay"));assert.equal(fx.length,264);assert.equal(fx.filter(x=>x.phase==="apertura").length,132);assert.equal(fx.filter(x=>x.phase==="clausura").length,132);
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



test("Copa Paraguay avança por fases com chaveamento correto e termina em 78 partidas",()=>{
 const engine=createParaguayCupEngine({teams:getClubsForCompetition("copa-paraguay-2027")});
 const playPhase=phase=>engine.getAvailableMatches().filter(m=>m.phase===phase).forEach(m=>{
  const result=engine.recordMatchResult(m.id,{homeGoals:1,awayGoals:0});
  assert.equal(result.ok,true);
 });
 assert.equal(engine.getFixtures().length,26);
 assert.equal(engine.getFixtures().filter(m=>m.phase==="fase-1-triangular"&&m.id.includes("tri-ufi")).length,3);
 assert.equal(engine.getFixtures().filter(m=>m.phase==="fase-1-triangular"&&m.id.includes("tri-bc")).length,3);
 playPhase("fase-1");playPhase("fase-1-triangular");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="fase-2").length,20);
 playPhase("fase-2");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="fase-3").length,16);
 playPhase("fase-3");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="oitavas").length,8);
 playPhase("oitavas");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="quartas").length,4);
 playPhase("quartas");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="semifinais").length,2);
 playPhase("semifinais");
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="final").length,1);
 assert.equal(engine.getAvailableMatches().filter(m=>m.phase==="terceiro-lugar").length,1);
 playPhase("final");playPhase("terceiro-lugar");
 assert.equal(engine.getProgress().totalMatches,78);
 assert.equal(engine.getProgress().competitionComplete,true);
 const allocation=engine.getNationalPlaces();assert.equal(allocation.status,"awaiting-league-allocation");assert.equal(allocation.places.copaLibertadores2028.candidates.length,3);
});

test("vagas paraguaias consideram bicampeão, campeão da Copa e repasse ao vice ou terceiro elegível",()=>{
 const teams=getClubsForCompetition("copa-paraguay-2027");
 const leagueProgress={competitionComplete:true,aperturaChampion:"champ-a",clausuraChampion:"champ-b",finalRanking:["champ-a","champ-b","league-1","league-2","league-3","league-4","league-5","league-6","league-7","league-8","league-9","league-10"]};
 const cupProgress={competitionComplete:true,finalRanking:["cup-winner","league-2","league-3","league-4"]};
 const places=getParaguayContinentalPlaces({leagueProgress,cupProgress,teams});
 assert.equal(places.status,"completed");
 assert.deepEqual(places.places.copaLibertadores2028.groupStage,["champ-a","champ-b"]);
 assert.deepEqual(places.places.copaLibertadores2028.phase2,["league-1"]);
 assert.deepEqual(places.places.copaLibertadores2028.phase1,["cup-winner"]);
 assert.deepEqual(places.places.copaSulAmericana2028.clubs,["league-2","league-3","league-4","league-5"]);
 assert.equal(places.copaParaguaySlot.clubId,"cup-winner");
 const repassed=getParaguayContinentalPlaces({leagueProgress,cupProgress:{...cupProgress,finalRanking:["champ-a","league-2","league-3","league-4"]},teams});
 assert.deepEqual(repassed.places.copaLibertadores2028.phase1,["league-2"]);
 assert.deepEqual(repassed.places.copaSulAmericana2028.clubs,["league-3","league-4","league-5","league-6"]);
 const double=getParaguayContinentalPlaces({leagueProgress:{...leagueProgress,clausuraChampion:"champ-a",finalRanking:["champ-a","league-1","league-2","league-3","league-4","league-5","league-6","league-7","league-8","league-9","league-10","league-11"]},cupProgress,teams});
 assert.deepEqual(double.places.copaLibertadores2028.groupStage,["champ-a","league-1"]);
 assert.deepEqual(double.places.copaLibertadores2028.phase2,["league-2"]);
});
