import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition, getClubById } from "../js/data/clubs.js";
import { createSpanishSegundaSeasonEngine, createSpanishPrimeraFederacionSeasonEngine } from "../js/core/spanish-leagues-engine.js";
import { createSpanishSupercopaSeasonEngine } from "../js/core/spanish-supercopa-engine.js";
import { getSpanishSupercopaParticipants, getSpanishSeasonParticipants, getSpanishCopaDelReyParticipants } from "../js/core/spanish-season-transition.js";

test("Segunda División espanhola gera 42 rodadas e 462 partidas",()=>{
 const teams=getClubsForCompetition("spain-segunda-2026-27");
 const engine=createSpanishSegundaSeasonEngine({teams});
 const fixtures=engine.getFixtures();
 assert.equal(teams.length,22);
 assert.equal(fixtures.length,462);
 assert.equal(new Set(fixtures.map(m=>m.round)).size,42);
 assert.equal(engine.getProgress().relegated,null);
});

test("Primera Federación gera dois grupos de 20 e não registra rebaixados",()=>{
 const teams=getClubsForCompetition("spain-primera-federacion-2026-27");
 const engine=createSpanishPrimeraFederacionSeasonEngine();
 assert.equal(teams.length,40);
 assert.equal(engine.getGroups().length,2);
 assert.deepEqual(engine.getGroups().map(g=>g.clubIds.length),[20,20]);
 assert.equal(engine.getFixtures().length,760);
 assert.deepEqual(engine.getProgress().relegated,[]);
});

test("Supercopa espanhola 2026/27 começa com quatro clubes oficiais e formato Final Four",()=>{
 const engine=createSpanishSupercopaSeasonEngine();
 const fixtures=engine.getFixtures();
 assert.equal(fixtures.length,2);
 assert.equal(new Set(engine.getProgress().participants).size,4);
 assert.equal(fixtures.every(m=>m.allowExtraTime===false&&m.allowPenalties===true),true);
});

test("Supercopa futura só classifica após LaLiga e Copa terminarem e completa vagas por classificação",()=>{
 const state={seasons:{"2027":{competitions:{
  "spain-laliga-2026-27":{progressSnapshot:{competitionComplete:true,champion:"real-madrid",finalRanking:["real-madrid","barcelona","atletico-madrid","real-sociedad","villarreal"]}},
  "spain-copa-del-rey-2026-27":{progressSnapshot:{competitionComplete:true,finalist:"barcelona",runnerUp:"real-sociedad"}}
 }}}};
 const participants=getSpanishSupercopaParticipants(state,2028);
 assert.deepEqual(participants.map(t=>t.id),["barcelona","real-sociedad","real-madrid","atletico-madrid"]);
 assert.equal(getSpanishSupercopaParticipants({seasons:{}},2028),null);
});

test("Copa del Rey tem 126 clubes, 20 na prévia e quatro cabeças da Supercopa",async()=>{
 const { createSpanishCopaDelReySeasonEngine }=await import("../js/core/spanish-copa-del-rey-engine.js");
 const teams=getClubsForCompetition("spain-copa-del-rey-2026-27");
 const engine=createSpanishCopaDelReySeasonEngine();
 assert.equal(teams.length,126);
 assert.equal(teams.filter(t=>t.tier==="territorial").length,20);
 assert.equal(teams.filter(t=>t.supercopa).length,4);
 const prelim=engine.getFixtures();
 assert.equal(prelim.length,20);
 assert.equal(new Set(prelim.map(m=>m.tieId)).size,10);
 for(const match of prelim)assert.equal(engine.recordMatchResult(match.id,{homeGoals:match.leg===1?1:0,awayGoals:0,...(match.leg===2?{}:{})}).ok,true);
 const firstRound=engine.getFixtures().filter(m=>m.phase==="first-round");
 assert.equal(firstRound.length,56);
 assert.equal(firstRound.some(m=>["barcelona","real-madrid","atletico-madrid","real-sociedad"].includes(m.home)||["barcelona","real-madrid","atletico-madrid","real-sociedad"].includes(m.away)),false);
});

test("Copa del Rey das temporadas seguintes atualiza os classificados das divisões jogáveis",()=>{
 const laliga=getClubsForCompetition("spain-laliga-2026-27"),segunda=getClubsForCompetition("spain-segunda-2026-27"),fed=getClubsForCompetition("spain-primera-federacion-2026-27");
 const state={seasonParticipants:{"2027":{spainLaLiga:laliga,spainSegunda:segunda,spainPrimeraFederacion:{group1:fed.slice(0,20),group2:fed.slice(20)}}},seasons:{"2027":{competitions:{
  "spain-laliga-2026-27":{progressSnapshot:{competitionComplete:true,finalRanking:laliga.map(t=>t.id),relegated:[]}},
  "spain-segunda-2026-27":{progressSnapshot:{competitionComplete:true,finalRanking:segunda.map(t=>t.id),promoted:[],relegated:[]}},
  "spain-primera-federacion-2026-27":{progressSnapshot:{competitionComplete:true,groups:[{id:"grupo-1",standings:fed.slice(0,20).map((t,i)=>({clubId:t.id,points:60-i,goalDifference:30-i}))},{id:"grupo-2",standings:fed.slice(20).map((t,i)=>({clubId:t.id,points:59-i,goalDifference:29-i}))}]}},
  "spain-copa-del-rey-2026-27":{progressSnapshot:{competitionComplete:true,finalist:"barcelona",runnerUp:"real-sociedad"}}
 }}}};
 const teams=getSpanishCopaDelReyParticipants(state,2028);
 assert.equal(teams.length,126);
 assert.equal(new Set(teams.map(t=>t.id)).size,126);
 assert.equal(teams.filter(t=>t.supercopa).length,4);
});

test("carreiras espanholas incluem as copas nacionais e a Supercopa inicial tem quatro clubes",()=>{
 const barcelona=getClubById("barcelona");
 assert.ok(barcelona.competitionIds.includes("spain-copa-del-rey-2026-27"));
 assert.ok(barcelona.competitionIds.includes("spain-supercopa-2026-27"));
 assert.equal(getClubsForCompetition("spain-supercopa-2026-27").length,4);
});

test("Segunda División só conclui a temporada após o playoff e entrega três acessos",()=>{
 const teams=getClubsForCompetition("spain-segunda-2026-27");
 const first=createSpanishSegundaSeasonEngine({teams});
 const savedResults=first.getFixtures().map(match=>({matchId:match.id,homeGoals:1,awayGoals:0}));
 const engine=createSpanishSegundaSeasonEngine({teams,savedResults});
 assert.equal(engine.getProgress().competitionComplete,false);
 const semis=engine.getFixtures().filter(m=>m.phase==="promotion-playoff");
 assert.equal(semis.length,4);
 for(const match of semis)assert.equal(engine.recordMatchResult(match.id,{homeGoals:match.leg===1?1:0,awayGoals:0}).ok,true);
 const final=engine.getFixtures().filter(m=>m.phase==="promotion-playoff-final");
 assert.equal(final.length,2);
 for(const match of final)assert.equal(engine.recordMatchResult(match.id,{homeGoals:match.leg===1?1:0,awayGoals:0}).ok,true);
 const progress=engine.getProgress();
 assert.equal(progress.competitionComplete,true);
 assert.equal(progress.promoted.length,3);
 assert.equal(progress.relegated.length,4);
});
