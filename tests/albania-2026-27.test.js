import test from "node:test";
import assert from "node:assert/strict";
import { albaniaLeagueClubs2026_27, albaniaCupOnlyClubs2026_27 } from "../js/data/albania-2026-27.js";
import { competitions } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCountriesForContinent } from "../js/data/football-geography.js";
import { createAlbaniaLeagueSeasonEngine } from "../js/core/albania-engine.js";
import { createAlbaniaCupSeasonEngine } from "../js/core/albania-cup-engine.js";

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

test("Abissnet Superiore: 135 jogos regulares e fases finais geradas após a rodada 27",()=>{
  const engine=createAlbaniaLeagueSeasonEngine({teams:albaniaLeagueClubs2026_27});
  assert.equal(engine.getFixtures().length,135);
  for(const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const fixtures=engine.getFixtures();
  assert.equal(fixtures.length,183);
  assert.equal(fixtures.filter(match=>match.phase==="playoff").length,30);
  assert.equal(fixtures.filter(match=>match.phase==="playout").length,18);
  assert.equal(engine.getProgress().competitionComplete,false);
  assert.equal(engine.getGroups().playoff.length,6);
  assert.equal(engine.getGroups().playout.length,4);
});
test("Copa da Albânia: começa com oito oitavas e progride em mata-mata",()=>{
  const engine=createAlbaniaCupSeasonEngine({teams:[...albaniaLeagueClubs2026_27,...albaniaCupOnlyClubs2026_27]});
  assert.equal(engine.getFixtures().length,8);
  assert.ok(engine.getFixtures().every(match=>match.phase==="round-of-16"));
  for(const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const qf=engine.getFixtures().filter(match=>match.phase==="quarter-final");
  assert.equal(qf.length,8);
  assert.equal(qf.filter(match=>match.leg===1).length,4);
  assert.equal(qf.filter(match=>match.leg===2).length,4);
});

test("Albânia: todos os 16 participantes têm escudo SVG associado",()=>{
  const all=[...albaniaLeagueClubs2026_27,...albaniaCupOnlyClubs2026_27];
  assert.equal(all.length,16);
  assert.ok(all.every(club=>typeof club.crestSource==="string"&&/\.(svg|png)$/i.test(club.crestSource)), "cada clube deve ter uma fonte SVG de escudo");
  assert.equal(new Set(all.map(club=>club.id)).size,16);
});
