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

test("playoff alemão decide pelo agregado, sem gol fora, e usa pênaltis na volta",()=>{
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

function completedState({lowerPlayoffWinner="third"}={}) {
 const bundes=getClubsForCompetition("germany-bundesliga-2026-27");
 const second=getClubsForCompetition("germany-2-bundesliga-2026-27");
 const third=getClubsForCompetition("germany-3-liga-2026-27");
 const b=bundes.map(c=>c.id),s=second.map(c=>c.id),t=third.map(c=>c.id);
 const topWinner=s[2],topRunner=b[15];
 const lowerWinner=lowerPlayoffWinner==="third"?t[2]:s[15];
 const lowerRunner=lowerPlayoffWinner==="third"?s[15]:t[2];
 return {b,s,t,state:{
  seasonParticipants:{"2027":{germanyBundesliga:bundes,germany2Bundesliga:second,germany3Liga:third}},
  seasons:{"2027":{competitions:{
   "germany-bundesliga-2026-27":{competitionComplete:true,finalRanking:b},
   "germany-2-bundesliga-2026-27":{competitionComplete:true,finalRanking:s},
   "germany-3-liga-2026-27":{competitionComplete:true,finalRanking:t},
   "germany-bundesliga-playoff-2026-27":{competitionComplete:true,champion:topWinner,runnerUp:topRunner},
   "germany-2-bundesliga-playoff-2026-27":{competitionComplete:true,champion:lowerWinner,runnerUp:lowerRunner}
  }}}
 }};
}

test("transição mantém 18 clubes nas duas primeiras divisões e 20 na 3. Liga",()=>{
 const {b,s,t,state}=completedState();
 const next=getGermanSeasonParticipants(state,2028);
 assert.equal(next.status,"complete");
 assert.equal(next.germanyBundesliga.length,18);
 assert.equal(next.germany2Bundesliga.length,18);
 assert.equal(next.germany3Liga.length,20);
 assert.equal(new Set([...next.germanyBundesliga,...next.germany2Bundesliga,...next.germany3Liga].map(c=>c.id)).size,56);
 assert.ok(next.germanyBundesliga.some(c=>c.id===s[2]));
 assert.ok(next.germanyBundesliga.includes(next.germanyBundesliga.find(c=>c.id===s[0])));
 assert.ok(next.germany2Bundesliga.some(c=>c.id===b[15]));
 assert.ok(next.germany2Bundesliga.some(c=>c.id===t[2]));
 assert.ok(next.germany3Liga.some(c=>c.id===s[15]));
 assert.ok(next.germany3Liga.some(c=>c.id===s[16]));
 assert.ok(next.germany3Liga.some(c=>c.id===s[17]));
 assert.deepEqual(next.transition.thirdRelegated,[]);
});

test("se o clube da 2. Bundesliga vence o playoff, permanece e o da 3. Liga não sobe",()=>{
 const {s,t,state}=completedState({lowerPlayoffWinner:"second"});
 const next=getGermanSeasonParticipants(state,2028);
 assert.ok(next.germany2Bundesliga.some(c=>c.id===s[15]));
 assert.ok(next.germany3Liga.some(c=>c.id===t[2]));
 assert.equal(next.germany3Liga.length,20);
});

test("transição aguarda resultados finais e dos dois playoffs",()=>{
 assert.equal(getGermanSeasonParticipants({seasons:{}},2028),null);
});
