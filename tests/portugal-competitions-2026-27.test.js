import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getClubsForCompetition, getClubById } from "../js/data/clubs.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { createPortugalPromotionPlayoffEngine } from "../js/core/portugal-promotion-playoff-engine.js";
import { getPortugalPlayoffParticipants, getPortugalSeasonParticipants } from "../js/core/portugal-season-transition.js";
import { portugalPrimeiraLigaClubs2026_27, portugalSegundaLigaClubs2026_27, portugalCupEligibleClubs2026_27 } from "../js/data/portugal-leagues-2026-27.js";

const FIRST="portugal-liga-1-2026-27",SECOND="portugal-liga-2-2026-27",CUP="portugal-taca-de-portugal-2026-27",PLAYOFF="portugal-promotion-playoff-2026-27";
test("Portugal 2026/27 cadastra 18 clubes por divisão e 33 elegíveis para a Taça",()=>{
 assert.equal(portugalPrimeiraLigaClubs2026_27.length,18);
 assert.equal(portugalSegundaLigaClubs2026_27.length,18);
 assert.equal(portugalCupEligibleClubs2026_27.length,33);
 assert.equal(getClubsForCompetition(FIRST).length,18);
 assert.equal(getClubsForCompetition(SECOND).length,18);
 assert.equal(getClubsForCompetition(CUP).length,33);
 assert.equal(portugalSegundaLigaClubs2026_27.filter(c=>c.reserveTeam).length,3);
 assert.ok([...portugalPrimeiraLigaClubs2026_27,...portugalSegundaLigaClubs2026_27].every(c=>/^https:\/\//.test(c.crestSource)));
 assert.ok(portugalCupEligibleClubs2026_27.every(c=>c.cupEligible===true&&!c.reserveTeam));
 for(const id of ["benfica-b","porto-b","sporting-cp-b"]){assert.equal(getClubById(id).cupEligible,false);}
});
test("Portugal libera somente as duas ligas e a Taça para carreira",()=>{
 const playable=getPlayableCompetitionsForCountry("portugal");
 assert.ok(playable.some(c=>c.id===FIRST));
 assert.ok(playable.some(c=>c.id===SECOND));
 assert.ok(playable.some(c=>c.id===CUP));
 assert.equal(playable.some(c=>c.id===PLAYOFF),false);
});
test("Primeira e Segunda Liga geram 306 jogos cada e a Segunda não rebaixa",()=>{
 const first=createSeasonEngine(FIRST,[],{seasonYear:2027});
 const second=createSeasonEngine(SECOND,[],{seasonYear:2027});
 assert.equal(first.getFixtures().length,306);
 assert.equal(second.getFixtures().length,306);
 assert.equal(first.getFixtures().find(m=>m.round===1).date,"2026-08-09");
 assert.equal(first.getFixtures().find(m=>m.round===34).date,"2027-05-16");
 assert.equal(second.getFixtures().find(m=>m.round===34).date,"2027-05-16");
 assert.equal(second.getProgress().relegated.length,0);
 assert.equal(second.getProgress().customRelegationPolicy,"none");
});
test("Taça de Portugal adaptada progride de 33 para 16 e conclui as seis etapas",()=>{
 const cup=createSeasonEngine(CUP,[],{seasonYear:2027});
 assert.equal(cup.getFixtures().length,7);
 assert.equal(cup.getProgress().totalMatches,34);
 let guard=0;
 while(!cup.getProgress().competitionComplete&&guard++<40){
  const pending=cup.getAvailableMatches().filter(m=>m.status!=="played");
  assert.ok(pending.length>0,"a fase seguinte deve ser desbloqueada: "+JSON.stringify({guard,progress:cup.getProgress(),fixtures:cup.getFixtures().map(m=>({id:m.id,phase:m.phase,status:m.status})),semiResults:cup.getResults().filter(r=>r.matchId.includes("semi-final"))}));
  for(const match of pending){
   const input={homeGoals:1,awayGoals:0};
   if(match.phase==="semi-final-second"){input.extraTimeHomeGoals=1;input.extraTimeAwayGoals=0;}
   const result=cup.recordMatchResult(match.id,input);
   assert.equal(result.ok,true,match.id+" "+JSON.stringify(result));
  }
 }
 assert.equal(cup.getProgress().competitionComplete,true);
 assert.ok(cup.getProgress().champion);
 assert.equal(cup.getProgress().matchesPlayed,34);
});
test("Play-off português é ida e volta, sem gol fora e com prorrogação no agregado",()=>{
 const playoff=createPortugalPromotionPlayoffEngine({seasonYear:2027,participants:["portimonense","rio-ave"]});
 const [first,second]=playoff.getFixtures();
 assert.equal(first.date,"2027-05-29");
 assert.equal(second.date,"2027-06-06");
 assert.equal(playoff.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(playoff.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}).reason,"extra-time-required");
 assert.equal(playoff.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:1}).ok,true);
 assert.equal(playoff.getProgress().competitionComplete,true);
 assert.deepEqual(playoff.getProgress().promoted,["portimonense"]);
 assert.deepEqual(playoff.getProgress().relegated,["rio-ave"]);
});
test("Play-off recebe o terceiro clube elegível e o 16º da Primeira Liga",()=>{
 const first=portugalPrimeiraLigaClubs2026_27.map(c=>c.id);
 const second=portugalSegundaLigaClubs2026_27.map(c=>c.id);
 const state={seasonParticipants:{"2027":{portugalPrimeiraLiga:portugalPrimeiraLigaClubs2026_27,portugalSegundaLiga:portugalSegundaLigaClubs2026_27}},seasons:{"2027":{competitions:{
  [FIRST]:{progressSnapshot:{competitionComplete:true,finalRanking:first}},
  [SECOND]:{progressSnapshot:{competitionComplete:true,finalRanking:second}},
  [CUP]:{progressSnapshot:{competitionComplete:true,champion:"porto"}}
 }}}};
 const participants=getPortugalPlayoffParticipants(state,2027,PLAYOFF);
 assert.deepEqual(participants.portugalPromotionPlayoff,[second.filter(id=>!["sporting-cp-b","benfica-b","porto-b"].includes(id))[2],first[15]]);
 assert.equal(participants.portugalCupWinner,"porto");
});
test("Transição mantém 18 clubes em cada divisão e não rebaixa ninguém da Liga 2",()=>{
 const first=portugalPrimeiraLigaClubs2026_27.map(c=>c.id);
 const second=portugalSegundaLigaClubs2026_27.map(c=>c.id);
 const eligible=second.filter(id=>!["sporting-cp-b","benfica-b","porto-b"].includes(id));
 const challenger=eligible[2],incumbent=first[15];
 const state={seasonParticipants:{"2027":{portugalPrimeiraLiga:portugalPrimeiraLigaClubs2026_27,portugalSegundaLiga:portugalSegundaLigaClubs2026_27}},seasons:{"2027":{competitions:{
  [FIRST]:{progressSnapshot:{competitionComplete:true,finalRanking:[...first.slice(0,15),incumbent,...first.slice(16)]}},
  [SECOND]:{progressSnapshot:{competitionComplete:true,finalRanking:second}},
  [PLAYOFF]:{progressSnapshot:{competitionComplete:true,champion:challenger,runnerUp:incumbent}}
 }}}};
 const next=getPortugalSeasonParticipants(state,2028);
 assert.equal(next.portugalPrimeiraLiga.length,18);
 assert.equal(next.portugalSegundaLiga.length,18);
 assert.equal(next.portugalCup.length,33);
 assert.ok(next.portugalPrimeiraLiga.every(c=>c.competitionIds.includes(FIRST)));
 assert.equal(next.portugalSegundaLiga.filter(c=>c.reserveTeam).length,3);
 assert.equal(next.portugalSegundaLiga.some(c=>c.id===incumbent),true);
 assert.equal(next.transition.secondDivisionRelegated.length,0);
 assert.equal(new Set([...next.portugalPrimeiraLiga,...next.portugalSegundaLiga].map(c=>c.id)).size,36);
});

test("vagas europeias portuguesas 2027/28 são redistribuídas conforme o vencedor da Taça",()=>{
 const initial=createSeasonEngine(FIRST,[],{seasonYear:2027});
 const saved=initial.getFixtures().map(match=>({matchId:match.id,homeGoals:1,awayGoals:0}));
 const completed=createSeasonEngine(FIRST,saved,{seasonYear:2027});
 const ranking=completed.getProgress().finalRanking;
 assert.equal(ranking.length,18);
 assert.ok(completed.getStandings().every(row=>row.tiebreakerPending));
 const cupWinner=ranking[4];
 const withCup=createSeasonEngine(FIRST,saved,{seasonYear:2027,participants:{portugalCupWinner:cupWinner}});
 const places=withCup.getNationalPlaces();
 assert.equal(places.status,"qualified");
 assert.equal(places.associationRank,6);
 assert.deepEqual(places.places.europaLeagueLeaguePhase.clubs,[cupWinner]);
 assert.deepEqual(places.places.europaLeagueQualifying.clubs,[ranking[3]]);
 assert.deepEqual(places.places.conferenceLeagueQualifying.clubs,[ranking[5]]);
 assert.equal(places.places.championsLeagueLeaguePhase.clubs.length,2);
 assert.equal(places.places.championsLeagueQualifying.clubs.length,1);
});

test("a temporada seguinte usa os clubes promovidos/rebaixados e mantém a Taça com 33 elegíveis",()=>{
 const first=portugalPrimeiraLigaClubs2026_27.map(c=>c.id),second=portugalSegundaLigaClubs2026_27.map(c=>c.id);
 const challenger=second.filter(id=>!["sporting-cp-b","benfica-b","porto-b"].includes(id))[2],incumbent=first[15];
 const state={seasonParticipants:{"2027":{portugalPrimeiraLiga:portugalPrimeiraLigaClubs2026_27,portugalSegundaLiga:portugalSegundaLigaClubs2026_27}},seasons:{"2027":{competitions:{
  [FIRST]:{progressSnapshot:{competitionComplete:true,finalRanking:first}},
  [SECOND]:{progressSnapshot:{competitionComplete:true,finalRanking:second}},
  [PLAYOFF]:{progressSnapshot:{competitionComplete:true,champion:challenger,runnerUp:incumbent}}
 }}}};
 const next=getPortugalSeasonParticipants(state,2028);
 const cup=createSeasonEngine(CUP,[],{seasonYear:2028,participants:next});
 const league=createSeasonEngine(FIRST,[],{seasonYear:2028,participants:{...next}});
 assert.equal(cup.getFixtures().length,7);
 assert.equal(league.getFixtures()[0].date,"2027-08-09");
 assert.throws(()=>createSeasonEngine(FIRST,[],{seasonYear:2028}),/Participantes portugueses/);
});

test("escudos portugueses reais estão incluídos no cache offline",async()=>{
 const worker=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
 const cached=worker.match(/https:\/\/raw\.githubusercontent\.com\/JoseArroyave\/football-logos\/main\/logos\/portugal\/[^"]+/g)??[];
 assert.equal(cached.length,33);
 assert.ok(worker.includes('requestUrl.pathname.startsWith("/JoseArroyave/football-logos/main/logos/portugal/")'));
});
