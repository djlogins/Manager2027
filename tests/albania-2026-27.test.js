import test from "node:test";
import assert from "node:assert/strict";
import { albaniaLeagueClubs2026_27, albaniaCupOnlyClubs2026_27 } from "../js/data/albania-2026-27.js";
import { competitions } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCountriesForContinent } from "../js/data/football-geography.js";
import { createAlbaniaLeagueSeasonEngine } from "../js/core/albania-engine.js";

test("Albânia: dez clubes na liga e seis exclusivos da copa",()=>{
  assert.equal(albaniaLeagueClubs2026_27.length,10);
  assert.equal(albaniaCupOnlyClubs2026_27.length,6);
  assert.ok(albaniaCupOnlyClubs2026_27.every(club=>club.competitionIds.length===1&&club.competitionIds[0]==="albania-cup-2026-27"));
});
test("Albânia: liga e copa aparecem como disponíveis na Europa",()=>{
  const europe=getCountriesForContinent("europe");
  const albania=europe.find(country=>country.id==="albania");
  assert.ok(albania);
  assert.deepEqual(albania.competitions.map(item=>item.id),["albania-superiore-2026-27","albania-cup-2026-27"]);
  assert.equal(competitions.find(item=>item.id==="albania-superiore-2026-27").participantCount,10);
  assert.equal(competitions.find(item=>item.id==="albania-cup-2026-27").participantCount,16);
});
test("Albânia: regulamento mantém dez clubes e sem rebaixamento",()=>{
  const rules=getCompetitionRules("albania-superiore-2026-27");
  assert.equal(rules.firstPhase.clubs,10);
  assert.equal(rules.relegation.places,0);
  assert.equal(rules.split.pointsHalved,true);
});
test("Albânia: motor rejeita quantidade incorreta de participantes",()=>{
  assert.throws(()=>createAlbaniaLeagueSeasonEngine({teams:albaniaLeagueClubs2026_27.slice(0,9)}),/exatamente 10/);
});
