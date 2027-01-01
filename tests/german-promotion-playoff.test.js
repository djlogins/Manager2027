import test from "node:test";
import assert from "node:assert/strict";
import { createGermanPromotionPlayoffEngine } from "../js/core/german-promotion-playoff-engine.js";
import { getGermanPlayoffParticipants, getGermanSeasonParticipants } from "../js/core/german-season-transition.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

const TOP="germany-bundesliga-playoff-2026-27";
const LOWER="germany-2-bundesliga-playoff-2026-27";

test("playoff alemão exige a ida antes de aceitar o resultado da volta",()=>{
 const engine=createGermanPromotionPlayoffEngine({competitionId:TOP,seasonYear:2027,participants:["challenger","incumbent"]});
 const second=engine.getFixtures()[1];
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:0,awayGoals:0}).reason,"first-leg-required");
});

test("playoff alemão é decidido pelo agregado e não usa gol fora",()=>{
 const engine=createGermanPromotionPlayoffEngine({competitionId:TOP,seasonYear:2027,participants:["challenger","incumbent"]});
 const [first,second]=engine.getFixtures();
 assert.equal(engine.recordMatchResult(first.id,{homeGoals:2,awayGoals:0}).ok,true);
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:2,awayGoals:0}).reason,"extra-time-required");
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:2,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:0}).reason,"penalties-required");
 assert.equal(engine.recordMatchResult(second.id,{homeGoals:2,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:0,homePenalties:4,awayPenalties:5}).ok,true);
 assert.equal(engine.getProgress().champion,"challenger");
 assert.equal(engine.getProgress().runnerUp,"incumbent");
});

test("os participantes dos playoffs são derivados das classificações finais",()=>{
 const state={seasons:{"2027":{competitions:{
  "germany-bundesliga-2026-27":{competitionComplete:true,finalRanking:Array.from({length:18},(_,i)=>"b"+(i+1))},
  "germany-2-bundesliga-2026-27":{competitionComplete:true,finalRanking:Array.from({length:18},(_,i)=>"s"+(i+1))},
  "germany-3-liga-2026-27":{competitionComplete:true,finalRanking:Array.from({length:20},(_,i)=>"t"+(i+1))}
 }}}};
 assert.deepEqual(getGermanPlayoffParticipants(state,2027,TOP),["s3","b16"]);
 assert.deepEqual(getGermanPlayoffParticipants(state,2027,LOWER),["t3","s16"]);
});

test("a transição não inventa quatro promovidos das Regionalligen",()=>{
 assert.equal(getGermanSeasonParticipants({seasons:{}},2028),null);
});

test("transição automática preserva 18 clubes na Bundesliga e na 2. Bundesliga",()=>{
 const bundes=getClubsForCompetition("germany-bundesliga-2026-27");
 const second=getClubsForCompetition("germany-2-bundesliga-2026-27");
 const third=getClubsForCompetition("germany-3-liga-2026-27");
 const bRank=bundes.map(c=>c.id),sRank=second.map(c=>c.id),tRank=third.map(c=>c.id);
 const state={seasonParticipants:{"2027":{germanyBundesliga:bundes,germany2Bundesliga:second,germany3Liga:third}},
  seasons:{"2027":{competitions:{
   "germany-bundesliga-2026-27":{competitionComplete:true,finalRanking:bRank},
   "germany-2-bundesliga-2026-27":{competitionComplete:true,finalRanking:sRank},
   "germany-3-liga-2026-27":{competitionComplete:true,finalRanking:tRank},
   "germany-bundesliga-playoff-2026-27":{competitionComplete:true,champion:sRank[2],runnerUp:bRank[15]},
   "germany-2-bundesliga-playoff-2026-27":{competitionComplete:true,champion:tRank[2],runnerUp:sRank[15]}
  }}}};
 const next=getGermanSeasonParticipants(state,2028);
 assert.ok(next);
 assert.equal(next.status,"partial");
 assert.equal(next.germanyBundesliga.length,18);
 assert.equal(next.germany2Bundesliga.length,18);
 assert.equal(next.germany3Liga,undefined);
});


