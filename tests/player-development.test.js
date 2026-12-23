import test from "node:test";
import assert from "node:assert/strict";
import { getDevelopmentFocuses, processCareerDevelopment, setPlayerDevelopmentFocus } from "../js/core/player-development.js";

function career(player, overrides = {}) {
  return {
    id:"development-test",
    currentDate:"2027-01-01",
    playerMarketState:{version:1,clubs:["club"],rosterClubIds:["club"],players:[{player:{id:"player-1",name:"Atleta",position:"ATA",age:19,overall:60,potential:82,...player},ownershipClubId:"club",currentClubId:"club",marketStatus:"at-club"}]},
    ...overrides
  };
}

test("publica focos individuais de treinamento válidos",()=>{
  const focuses=getDevelopmentFocuses().map(item=>item.id);
  assert.deepEqual(focuses,["balanced","pace","shooting","passing","dribbling","defending","physical","goalkeeper"]);
});

test("permite definir foco individual sem alterar o save original",()=>{
  const original=career({});
  const result=setPlayerDevelopmentFocus(original,"player-1","shooting");
  assert.equal(result.ok,true);
  assert.equal(result.career.playerMarketState.players[0].player.developmentFocus,"shooting");
  assert.equal(original.playerMarketState.players[0].player.developmentFocus,undefined);
  assert.equal(setPlayerDevelopmentFocus(original,"player-1","invalid").ok,false);
});

test("evolui atributos após semanas e respeita o potencial",()=>{
  const original=career({developmentFocus:"shooting"});
  const baseline=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-01-08"});
  const baselineFinishing=baseline.career.playerMarketState.players[0].player.attributes.finishing;
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-12-31"});
  assert.equal(result.ok,true);
  const player=result.career.playerMarketState.players[0].player;
  assert.ok(player.attributes.finishing>baselineFinishing);
  assert.ok(player.overall>=60);
  assert.ok(player.overall<=player.potential);
  assert.equal(result.summary.weeksProcessed,52);
  assert.ok(result.summary.attributeGains>0);
  assert.equal(original.playerMarketState.players[0].player.attributes,undefined);
});

test("jogador no potencial não recebe evolução artificial",()=>{
  const original=career({overall:75,potential:75,developmentFocus:"balanced"});
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-03-01"});
  const player=result.career.playerMarketState.players[0].player;
  assert.equal(player.overall,75);
  assert.equal(result.summary.attributeGains,0);
});

test("envelhece uma vez por virada de ano e usa idade na progressão",()=>{
  const original=career({age:22});
  const first=processCareerDevelopment(original,{fromDate:"2027-12-30",toDate:"2028-01-02"});
  assert.equal(first.career.playerMarketState.players[0].player.age,23);
  const second=processCareerDevelopment(first.career,{fromDate:"2028-01-02",toDate:"2028-01-05"});
  assert.equal(second.career.playerMarketState.players[0].player.age,23);
  assert.equal(second.summary.playersAged,0);
});

test("não processa posições desconhecidas nem inventa seus atributos",()=>{
  const original=career({position:"UNK",overall:60,potential:70});
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-02-01"});
  const player=result.career.playerMarketState.players[0].player;
  assert.equal(player.attributes,undefined);
  assert.equal(player.overall,60);
});

test("rejeita datas inválidas e não retrocede a carreira",()=>{
  const original=career({});
  assert.equal(processCareerDevelopment(original,{fromDate:"2027-01-10",toDate:"2027-01-01"}).ok,false);
  assert.equal(processCareerDevelopment(original,{fromDate:"invalid",toDate:"2027-01-01"}).ok,false);
});
