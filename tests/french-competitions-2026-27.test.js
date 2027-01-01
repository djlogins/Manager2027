import test from "node:test";
import assert from "node:assert/strict";
import { frenchLeagueClubs2026_27, frenchLeagues2026_27, frenchLigue1Clubs2026_27, frenchLigue2Clubs2026_27, frenchLigue3Clubs2026_27 } from "../js/data/french-leagues-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { competitions, getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { createFrenchPromotionPlayoffEngine } from "../js/core/french-promotion-playoff-engine.js";
import { getFrenchPlayoffParticipants, getFrenchSeasonParticipants } from "../js/core/french-season-transition.js";

const L1="france-ligue-1-2026-27",L2="france-ligue-2-2026-27",L3="france-ligue-3-2026-27",CUP="france-coupe-de-france-2026-27",LOWER_BARRAGE="france-ligue-3-ligue-2-barrage-2026-27";
function completedLeagueResults(id){
 const fixtures=createSeasonEngine(id).getFixtures();
 return fixtures.map(match=>({matchId:match.id,homeGoals:1,awayGoals:0}));
}

test("Etapa 84: França 2026/27 cadastra 18 clubes em cada divisão e 54 na copa",()=>{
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
 assert.equal(getClubsForCompetition(CUP).length,54);
});

test("Etapa 84: os 54 clubes têm escudos SVG reais associados",()=>{
 for(const club of frenchLeagueClubs2026_27){
  const catalog=getClubsForCompetition(club.competitionIds[0]).find(item=>item.id===club.id);
  assert.ok(catalog?.crestSource,club.id);
  assert.match(catalog.crestSource,/raw\.githubusercontent\.com\/JoseArroyave\/football-logos\/main\/logos\/france\/.+\.svg$/,club.id);
 }
});

test("Etapa 84: Ligue 3 mantém zero rebaixamentos para divisão inferior",()=>{
 const rules=getCompetitionRules(L3);
 assert.equal(rules.relegation.directPlaces,0);
 assert.equal(rules.relegation.policy,"no-relegation-to-lower-division-by-project-decision");
 assert.deepEqual(rules.promotion.playoffPositions,[3,4,5,6]);
});

test("Etapa 84: playoffs internos da Ligue 3 são 3º x 6º, 4º x 5º e final",()=>{
 const engine=createFrenchPromotionPlayoffEngine({competitionId:L3,seasonYear:2027,kind:"ligue3-internal",participants:["3","4","5","6"]});
 const semis=engine.getFixtures();
 assert.equal(semis.length,2);
 assert.deepEqual(semis.map(m=>[m.home,m.away]),[["3","6"],["4","5"]]);
 assert.equal(engine.recordMatchResult(semis[0].id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.recordMatchResult(semis[1].id,{homeGoals:0,awayGoals:1}).ok,true);
 const final=engine.getFixtures().find(m=>m.phase==="promotion-final");
 assert.ok(final);
 assert.equal(final.home,"3","o clube mais bem classificado deve receber a final");
 assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1}).reason,"draw-requires-penalties");
 assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4}).ok,true);
 assert.equal(engine.getProgress().competitionComplete,true);
 assert.equal(engine.getProgress().champion,"3");
});

test("Etapa 84: playoffs da Ligue 2 seguem 4º x 5º e vencedor x 3º",()=>{
 const engine=createFrenchPromotionPlayoffEngine({competitionId:L2,seasonYear:2027,kind:"ligue2-internal",participants:["3","4","5"]});
 const first=engine.getFixtures()[0];
 assert.deepEqual([first.home,first.away],["4","5"]);
 assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:1,homePenalties:4,awayPenalties:3}).ok,true);
 const second=engine.getFixtures().find(m=>m.phase==="promotion-playoff-2");
 assert.deepEqual([second.home,second.away],["3","4"]);
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:0,awayGoals:1}).ok,true);
 assert.equal(engine.getProgress().champion,"4");
});

test("Etapa 84: barragem interdivisional exige agregado, prorrogação e pênaltis quando necessário",()=>{
 const engine=createFrenchPromotionPlayoffEngine({competitionId:L2,seasonYear:2027,kind:"ligue3-ligue2-barrage",participants:["L3","L2"]});
 const [first,second]=engine.getFixtures();
 assert.equal(first.date,"2027-06-01");
 assert.deepEqual([first.home,first.away],["L3","L2"]);
 assert.equal(second.date,"2027-06-06");
 assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}).reason,"extra-time-required");
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:0}).reason,"penalties-required");
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:0,homePenalties:5,awayPenalties:4}).ok,true);
 assert.equal(engine.getProgress().champion,"L2");
});

test("Etapa 84: engine da Ligue 3 libera os playoffs depois das 34 rodadas",()=>{
 const results=completedLeagueResults(L3);
 const engine=createSeasonEngine(L3,results);
 assert.equal(engine.getProgress().competitionComplete,false);
 const semis=engine.getFixtures().filter(m=>m.phase==="promotion-semi-final-1"||m.phase==="promotion-semi-final-2");
 assert.equal(semis.length,2);
 for(const match of semis)assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 const final=engine.getFixtures().find(m=>m.phase==="promotion-final");
 assert.ok(final);
 assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.getProgress().competitionComplete,true);
 assert.deepEqual(engine.getProgress().relegated,[]);
 assert.ok(engine.getProgress().promotionPlayoffWinner);
});

test("Etapa 84: playoffs internos da Ligue 2 terminam antes da barragem da Ligue 1",()=>{
 const results=completedLeagueResults(L2);
 const engine=createSeasonEngine(L2,results);
 const first=engine.getFixtures().find(m=>m.phase==="promotion-playoff-1");
 assert.ok(first);
 assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
 const second=engine.getFixtures().find(m=>m.phase==="promotion-playoff-2");
 assert.ok(second);
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.getProgress().competitionComplete,true);
 assert.ok(engine.getProgress().promotionPlayoffWinner);
 assert.equal(engine.getProgress().relegated.length,2);
});

test("Etapa 84: a barragem Ligue 3 x Ligue 2 é criada separadamente e tem ida e volta",()=>{
 const ranking=createSeasonEngine(L2,completedLeagueResults(L2)).getProgress().finalRanking;
 const engine=createSeasonEngine(LOWER_BARRAGE,[],{participants:{franceLigue3Ligue2Barrage:["fr-amiens",ranking[15]]}});
 const [first,second]=engine.getFixtures();
 assert.equal(first.date,"2027-06-01");
 assert.deepEqual([first.home,first.away],["fr-amiens",ranking[15]]);
 assert.equal(second.date,"2027-06-06");
 assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:0,awayGoals:0}).ok,true);
 assert.equal(engine.getProgress().competitionComplete,true);
 assert.equal(engine.getProgress().champion,"fr-amiens");
});

test("Etapa 84: participantes da barragem são obtidos das classificações e playoffs concluídos",()=>{
 const l2=createSeasonEngine(L2,completedLeagueResults(L2)).getProgress();
 const l3=createSeasonEngine(L3,completedLeagueResults(L3)).getProgress();
 const state={seasons:{"2027":{competitions:{
  [L2]:{progressSnapshot:{...l2,competitionComplete:true,promotionPlayoffWinner:l2.finalRanking[2]}},
  [L3]:{progressSnapshot:{...l3,competitionComplete:true,promotionPlayoffWinner:l3.finalRanking[2]}},
  [CUP]:{progressSnapshot:{competitionComplete:true,champion:"fr-psg"}}
 }}}};
 const lower=getFrenchPlayoffParticipants(state,2027,LOWER_BARRAGE);
 assert.deepEqual(lower.franceLigue3Ligue2Barrage,[l3.finalRanking[2],l2.finalRanking[15]]);
 const upper=getFrenchPlayoffParticipants(state,2027,L1);
 assert.equal(upper.franceLigue2PromotionWinner,l2.finalRanking[2]);
 assert.equal(upper.franceCupWinner,"fr-psg");
});

test("Etapa 84: Coupe de France mantém os 18 clubes da Ligue 1 para os 16 avos",()=>{
 const cup=createSeasonEngine(CUP);
 assert.equal(cup.getFixtures().length,9);
 assert.equal(cup.getProgress().participants.length,54);
 for(const match of cup.getFixtures().filter(m=>m.phase==="ligue3-entry"))assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 let phase=cup.getProgress().phases.find(p=>p.id==="ligue2-entry");
 assert.equal(phase.totalMatches,11);
 assert.equal(phase.byeClubIds.length,5);
 for(const match of cup.getFixtures().filter(m=>m.phase==="ligue2-entry"))assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 phase=cup.getProgress().phases.find(p=>p.id==="lower-play-in");
 assert.equal(phase.totalMatches,2);
 assert.equal(phase.byeClubIds.length,12);
 for(const match of cup.getFixtures().filter(m=>m.phase==="lower-play-in"))assert.equal(cup.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 const roundOf32=cup.getFixtures().filter(m=>m.phase==="round-of-32");
 assert.equal(roundOf32.length,16);
 const entrants=new Set(roundOf32.flatMap(m=>[m.home,m.away]));
 for(const club of frenchLigue1Clubs2026_27)assert.ok(entrants.has(club.id),club.id+" deve entrar nos 16 avos");
});

test("Etapa 84: a Ligue 1 gera barragem contra o vencedor dos playoffs da Ligue 2",()=>{
 const results=completedLeagueResults(L1);
 const ranking=createSeasonEngine(L1,results).getProgress().finalRanking;
 const engine=createSeasonEngine(L1,results,{participants:{franceLigue2PromotionWinner:"fr-paris-fc",franceCupWinner:"fr-psg"}});
 const barrage=engine.getFixtures().filter(m=>m.phase==="promotion-barrage-first-leg"||m.phase==="promotion-barrage-second-leg");
 assert.equal(barrage.length,2);
 assert.deepEqual([barrage[0].home,barrage[0].away],["fr-paris-fc",ranking[15]]);
 assert.equal(barrage[0].date,"2027-06-03");
 assert.equal(barrage[1].date,"2027-06-06");
 assert.equal(engine.recordMatchResult(barrage[0].id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(engine.recordMatchResult(barrage[1].id,{homeGoals:0,awayGoals:0}).ok,true);
 assert.ok(engine.getProgress().relegated.includes(ranking[15]));
});

test("Etapa 84: catálogo processa copa, Ligue 3, Ligue 2, barragem e Ligue 1 nessa ordem",()=>{
 const ids=competitions.map(item=>item.id);
 const order=[CUP,L3,L2,LOWER_BARRAGE,L1].map(id=>ids.indexOf(id));
 assert.ok(order.every(index=>index>=0));
 assert.deepEqual(order,[...order].sort((a,b)=>a-b));
});

test("Etapa 84: a Ligue 1 distribui sete vagas europeias e redistribui a vaga da copa",()=>{
 const results=completedLeagueResults(L1);
 const rankingEngine=createSeasonEngine(L1,results);
 const ranking=rankingEngine.getProgress().finalRanking;
 const cupWinnerInTopSix=ranking[1];
 const withTopSixWinner=createSeasonEngine(L1,results,{participants:{franceCupWinner:cupWinnerInTopSix}});
 const places=withTopSixWinner.getNationalPlaces().places;
 assert.deepEqual(places.championsLeagueLeaguePhase.clubs,ranking.slice(0,3));
 assert.deepEqual(places.championsLeagueQualifying.clubs,ranking.slice(3,4));
 assert.deepEqual(places.europaLeagueLeaguePhase.clubs,ranking.slice(4,6));
 assert.deepEqual(places.conferenceLeagueQualifying.clubs,ranking.slice(6,7));
 const outsideWinner="fr-amiens";
 const withOutsideWinner=createSeasonEngine(L1,results,{participants:{franceCupWinner:outsideWinner}});
 const outsidePlaces=withOutsideWinner.getNationalPlaces().places;
 assert.deepEqual(outsidePlaces.europaLeagueLeaguePhase.clubs,[ranking[4],outsideWinner]);
 assert.deepEqual(outsidePlaces.conferenceLeagueQualifying.clubs,[ranking[5]]);
 assert.equal(getCompetitionRules(L1).europeanQualification.totalPlaces,7);
});

test("Etapa 84: transição francesa mantém 18 clubes por divisão e não rebaixa ninguém da Ligue 3",()=>{
 const current=getFrenchSeasonParticipants(null,2027);
 const a=current.franceLigue1.map(c=>c.id),b=current.franceLigue2.map(c=>c.id),c=current.franceLigue3.map(c=>c.id);
 const l2Playoff=b[2],l3Playoff=c[2];
 const state={seasonParticipants:{"2027":current},seasons:{"2027":{competitions:{
  [L1]:{progressSnapshot:{competitionComplete:true,finalRanking:a,relegated:a.slice(-3),promotionBarrageWinner:l2Playoff}},
  [L2]:{progressSnapshot:{competitionComplete:true,finalRanking:b,relegated:b.slice(-2),promotionPlayoffWinner:l2Playoff}},
  [L3]:{progressSnapshot:{competitionComplete:true,finalRanking:c,promotionPlayoffWinner:l3Playoff,relegated:[]}},
  [LOWER_BARRAGE]:{progressSnapshot:{competitionComplete:true,champion:l3Playoff}}
 }}}};
 const next=getFrenchSeasonParticipants(state,2028);
 assert.ok(next);
 assert.equal(next.franceLigue1.length,18);
 assert.equal(next.franceLigue2.length,18);
 assert.equal(next.franceLigue3.length,18);
 assert.equal(next.franceCoupeDeFrance.length,54);
 assert.deepEqual(next.transition.ligue3Relegated,[]);
});
