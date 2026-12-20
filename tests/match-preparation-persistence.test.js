import test from "node:test";
import assert from "node:assert/strict";
import { getCareerMatchPreparation, saveCareerMatchPreparation } from "../js/core/match-preparation-persistence.js";

const first = { formation:"4-2-3-1", playerIds:Array.from({length:11},(_,i)=>"player-"+i), tactics:{mentality:"attacking",pressing:"high",style:"direct",tempo:"fast",defensiveLine:"high"}, confirmedAt:"2026-12-20T12:00:00.000Z" };
test("escalação e táticas salvas em uma partida viram padrão da carreira para o próximo jogo",()=>{
 const career=saveCareerMatchPreparation({id:"career-1"}, "match-1", first);
 assert.deepEqual(getCareerMatchPreparation(career,"match-2"),{formation:first.formation,playerIds:first.playerIds,tactics:first.tactics});
 assert.equal(career.matchPreparations["match-1"].confirmedAt,first.confirmedAt);
});
test("preparação específica da partida tem prioridade sobre o padrão da carreira",()=>{
 const career=saveCareerMatchPreparation({id:"career-1"}, "match-1", first);
 const next={formation:"3-5-2",playerIds:Array.from({length:11},(_,i)=>"next-"+i),tactics:{tempo:"slow"}};
 const updated=saveCareerMatchPreparation(career,"match-2",next,"2026-12-21T12:00:00.000Z");
 assert.equal(getCareerMatchPreparation(updated,"match-2").formation,"3-5-2");
 assert.equal(getCareerMatchPreparation(updated,"match-3").formation,"4-2-3-1");
 assert.equal(updated.matchPreparations["match-1"].formation,"4-2-3-1");
});
test("não compartilha referências mutáveis da escalação entre carreiras",()=>{
 const career=saveCareerMatchPreparation({id:"career-1"},"match-1",first);
 const loaded=getCareerMatchPreparation(career,"match-2");
 loaded.playerIds[0]="changed";
 loaded.tactics.tempo="slow";
 assert.equal(getCareerMatchPreparation(career,"match-2").playerIds[0],"player-0");
 assert.equal(getCareerMatchPreparation(career,"match-2").tactics.tempo,"fast");
});
