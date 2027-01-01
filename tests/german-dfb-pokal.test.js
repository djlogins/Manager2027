import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { germanDfbPokalFirstRound2026_27, germanDfbPokalOnlyClubs2026_27 } from "../js/data/german-dfb-pokal-2026-27.js";
import { createGermanDfbPokalSeasonEngine } from "../js/core/german-dfb-pokal-engine.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getPlayableCompetitionsForCountry, isValidCareerSelection } from "../js/core/career-selection.js";
import { processMatchDiscipline, getPlayerDisciplineAvailability } from "../js/core/player-discipline.js";
import { getCareerCompetitionFixtures } from "../js/core/career-global-agenda.js";

const ID="germany-dfb-pokal-2026-27";

test("DFB-Pokal registra 64 clubes únicos e 16 convidados exclusivamente para a copa",()=>{
 const clubs=getClubsForCompetition(ID);
 assert.equal(clubs.length,64);
 assert.equal(new Set(clubs.map(club=>club.id)).size,64);
 assert.ok(clubs.every(club=>club.competitionIds.includes(ID)));
 assert.equal(germanDfbPokalOnlyClubs2026_27.length,16);
 for(const club of germanDfbPokalOnlyClubs2026_27){
  assert.deepEqual(club.competitionIds,[ID]);
  assert.equal(club.countryId,"germany");
 }
});

test("primeira fase usa os 32 confrontos oficiais e cobre todos os 64 participantes",()=>{
 const fixtures=germanDfbPokalFirstRound2026_27;
 assert.equal(fixtures.length,32);
 assert.equal(new Set(fixtures.flatMap(match=>[match.home,match.away])).size,64);
 assert.equal(fixtures[0].date,"2026-08-21");
 assert.equal(fixtures[30].date,"2026-09-01");
 assert.equal(fixtures[31].date,"2026-09-02");
 const engine=createGermanDfbPokalSeasonEngine();
 assert.equal(engine.getFixtures().length,32);
 assert.ok(engine.getFixtures().every(match=>match.dateSource==="official-fixture-list"));
 assert.equal(engine.getProgress().totalMatches,63);
});

test("empate em jogo único exige prorrogação e, persistindo, pênaltis",()=>{
 const engine=createGermanDfbPokalSeasonEngine();
 const match=engine.getFixtures()[0];
 assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1}).reason,"extra-time-required");
 assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1,extraTimeHomeGoals:0,extraTimeAwayGoals:0}).reason,"penalties-required");
 assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1,extraTimeHomeGoals:0,extraTimeAwayGoals:0,homePenalties:5,awayPenalties:4}).ok,true);
});

test("vencedores avançam e os sorteios geram a quantidade correta de jogos em cada fase",()=>{
 const engine=createGermanDfbPokalSeasonEngine();
 const expected=[32,16,8,4,2,1];
 let index=0;
 while(!engine.getProgress().competitionComplete){
  const pending=engine.getFixtures().filter(match=>match.status==="scheduled");
  assert.equal(pending.length,expected[index]);
  for(const match of pending)assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  index++;
  assert.ok(index<=expected.length);
 }
 assert.equal(index,6);
 assert.equal(engine.getProgress().matchesPlayed,63);
 assert.ok(engine.getProgress().champion);
 assert.ok(engine.getProgress().runnerUp);
 const finalMatch=engine.getFixtures().find(match=>match.phase==="final");
 assert.equal(finalMatch.date,"2027-05-29");
 assert.equal(finalMatch.venue,"Olympiastadion Berlin");
 assert.equal(finalMatch.kickoff,"20:00");
});

test("DFB-Pokal fica disponível na carreira alemã sem tornar clubes regionais ligas jogáveis",()=>{
 assert.ok(getPlayableCompetitionsForCountry("germany").some(item=>item.id===ID));
 const clubs=getClubsForCompetition(ID);
 const regional=clubs.find(club=>club.id==="dfbpok-st-tonis");
 assert.ok(regional);
 assert.equal(isValidCareerSelection({continentId:"europe",countryId:"germany",competitionId:ID,clubId:regional.id}),true);
 assert.equal(getPlayableCompetitionsForCountry("germany").some(item=>item.id==="germany-regionalliga"),false);
});

test("motor geral encaminha a DFB-Pokal ao motor específico",()=>{
 const engine=createSeasonEngine(ID,[],{seasonYear:2027});
 assert.equal(engine.getFixtures().length,32);
 assert.equal(engine.getRules().participants,64);
});

test("quinta advertência gera suspensão e expulsão pendente passa para a edição seguinte",()=>{
 const firstCareer={season:2027,competitionId:ID};
 const yellowMatch={id:ID+"-2027-yellow-test",competitionId:ID,home:"club-a",away:"club-b",date:"2027-05-20"};
 const yellowEvents=Array.from({length:5},()=>({playerId:"yellow-player",teamId:"club-a",type:"yellow-card"}));
 const afterYellow=processMatchDiscipline(firstCareer,yellowMatch,{simulation:{events:yellowEvents}});
 assert.equal(getPlayerDisciplineAvailability(afterYellow,"yellow-player",ID)?.suspendedMatches,1);

 const redMatch={id:ID+"-2027-red-test",competitionId:ID,home:"club-a",away:"club-b",date:"2027-05-29"};
 const afterRed=processMatchDiscipline(firstCareer,redMatch,{simulation:{events:[{playerId:"red-player",teamId:"club-a",type:"red-card"}]}});
 const nextSeason={...afterRed,season:2028};
 assert.equal(getPlayerDisciplineAvailability(nextSeason,"red-player",ID)?.suspendedMatches,1);
 const nextMatch={id:ID+"-2028-first-test",competitionId:ID,home:"club-a",away:"club-c",date:"2028-08-15"};
 const afterServe=processMatchDiscipline(nextSeason,nextMatch,{simulation:{events:[]}});
 assert.equal(getPlayerDisciplineAvailability(afterServe,"red-player",ID),null);
});

test("confronto da primeira fase entra na agenda global do clube alemão",()=>{
 const career={clubId:"bayern-munich",competitionId:"germany-bundesliga-2026-27",season:2027,currentDate:"2026-07-01",globalFootballState:{}};
 const fixtures=getCareerCompetitionFixtures(career).filter(match=>match.competitionId===ID);
 assert.equal(fixtures.length,1);
 assert.equal(fixtures[0].date,"2026-09-02");
 assert.equal(fixtures[0].home,"de2-osnabruck");
 assert.equal(fixtures[0].away,"bayern-munich");
});
