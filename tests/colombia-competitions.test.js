import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getColombiaContinentalPlaces } from "../js/core/colombia-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";

const leagueId="liga-betplay-colombia-2027";
const cupId="copa-betplay-colombia-2027";

test("Liga BetPlay 2027 cadastra exatamente 20 clubes da primeira divisão",()=>{
 const teams=getClubsForCompetition(leagueId);
 assert.equal(teams.length,20);
 assert.equal(new Set(teams.map(t=>t.id)).size,20);
 assert.ok(teams.every(t=>t.countryId==="colombia"));
 assert.ok(teams.every(t=>typeof t.crestSource==="string"&&t.crestSource.startsWith("https://")),"todos os clubes precisam ter um escudo válido");
 assert.equal(getCompetitionById(leagueId).participantCount,20);
});

test("Liga BetPlay gera Apertura e Finalización com 20 datas e 400 jogos regulares",()=>{
 const engine=createSeasonEngine(leagueId),fixtures=engine.getFixtures();
 assert.equal(fixtures.length,400);
 assert.equal(fixtures.filter(m=>m.phase==="apertura").length,200);
 assert.equal(fixtures.filter(m=>m.phase==="finalizacion").length,200);
 for(const phase of ["apertura","finalizacion"]){
  for(let round=1;round<=20;round++)assert.equal(fixtures.filter(m=>m.phase===phase&&m.round===round).length,10);
  for(const team of getClubsForCompetition(leagueId)){
   assert.equal(fixtures.filter(m=>m.phase===phase&&(m.home===team.id||m.away===team.id)).length,20,team.id);
  }
 }
});

test("a data de clássicos da Liga BetPlay ocorre na rodada 10",()=>{
 const fixtures=createSeasonEngine(leagueId).getFixtures().filter(m=>m.phase==="apertura"&&m.round===10);
 assert.equal(fixtures.length,10);
 assert.ok(fixtures.some(m=>[m.home,m.away].includes("america-cali")&&[m.home,m.away].includes("deportivo-cali")));
 assert.ok(fixtures.some(m=>[m.home,m.away].includes("atletico-nacional")&&[m.home,m.away].includes("independiente-medellin")));
});

test("Liga BetPlay libera dois quadrangulares de quatro clubes após a fase regular",()=>{
 const fixtures=createSeasonEngine(leagueId).getFixtures();
 const saved=fixtures.map(match=>({matchId:match.id,homeGoals:1,awayGoals:0}));
 const engine=createSeasonEngine(leagueId,saved);
 const available=engine.getAvailableMatches();
 assert.equal(available.filter(m=>m.phase==="cuadrangular-1").length,24);
 assert.equal(available.filter(m=>m.phase==="cuadrangular-2").length,24);
});

test("Copa BetPlay reúne 36 afiliados sem cadastrar uma segunda divisão jogável",()=>{
 const teams=getClubsForCompetition(cupId),engine=createSeasonEngine(cupId);
 assert.equal(teams.length,36);
 assert.equal(new Set(teams.map(t=>t.id)).size,36);
 assert.equal(getCompetitionById(cupId).participantCount,36);
 assert.equal(engine.getFixtures().filter(m=>m.phase==="fase-1a").length,40);
 assert.equal(engine.getFixtures().filter(m=>m.phase==="fase-1b").length,16);
 assert.equal(getClubsForCompetition("torneo-betplay-colombia-2027").length,0);
});


test("Colômbia consolida campeões semestrais, reclasificación e Copa BetPlay",()=>{
 const teams=Array.from({length:20},(_,i)=>({id:`col-${i+1}`}));
 const ranking=teams.map(team=>({clubId:team.id}));
 const result=getColombiaContinentalPlaces({
  leagueProgress:{competitionComplete:true,champions:["col-2","col-4"],finalRanking:ranking},
  cupProgress:{competitionComplete:true,champion:"col-5"},teams
 });
 assert.equal(result.status,"completed");
 assert.deepEqual(result.places.copaLibertadores2028.clubs,["col-2","col-4","col-1","col-3"]);
 assert.deepEqual(result.places.copaSulAmericana2028.clubs,["col-5","col-6","col-7","col-8"]);
});

test("Colômbia repassa a vaga da Copa BetPlay quando o campeão não é elegível",()=>{
 const teams=Array.from({length:20},(_,i)=>({id:`col-${i+1}`}));
 const result=getColombiaContinentalPlaces({
  leagueProgress:{competitionComplete:true,champions:["col-1","col-2"],finalRanking:teams.map(team=>({clubId:team.id}))},
  cupProgress:{competitionComplete:true,champion:"club-outside-primera"},teams
 });
 assert.equal(result.status,"completed");
 assert.deepEqual(result.places.copaSulAmericana2028.clubs,["col-5","col-6","col-7","col-8"]);
});
