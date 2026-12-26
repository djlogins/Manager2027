import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { paraibano2027Clubs } from "../js/data/brazilian-state-competitions.js";
import { getClubsForCompetition } from "../js/data/clubs.js";

function record(engine,match,score={homeGoals:1,awayGoals:0}) {
  const result=engine.recordMatchResult(match.id,score);
  assert.equal(result.ok,true,`Falha em ${match.id}: ${result.reason}`);
}
function play(engine,matches,score) { for(const match of matches) record(engine,match,score); }

test("Paraibano 2027 tem dez participantes e 45 jogos em turno único",()=>{
  const engine=createSeasonEngine("paraibano-2027"),fixtures=engine.getFixtures();
  assert.equal(paraibano2027Clubs.length,10);
  assert.equal(getClubsForCompetition("paraibano-2027").length,10);
  assert.equal(fixtures.length,45);
  assert.equal(new Set(fixtures.map(match=>match.id)).size,45);
  assert.equal(new Set(fixtures.map(match=>[match.home,match.away].sort().join("|"))).size,45);
  for(const club of paraibano2027Clubs) {
    assert.equal(fixtures.filter(match=>match.home===club.id||match.away===club.id).length,9);
  }
  for(let round=1;round<=9;round++)assert.equal(fixtures.filter(match=>match.round===round).length,5);
});

test("Paraibano preserva os confrontos e mandos da tabela básica da FPF-PB",()=>{
  const fixtures=createSeasonEngine("paraibano-2027").getFixtures();
  const find=(home,away)=>fixtures.find(match=>match.home===home&&match.away===away);
  assert.ok(find("botafogo-pb","nacional-de-patos"));
  assert.ok(find("campinense","esporte-de-patos"));
  assert.ok(find("cruzeiro-pb","treze"));
  assert.ok(find("sousa","serra-branca"));
  assert.ok(find("atletico-santa-rita","atletico-pb"));
  assert.equal(find("botafogo-pb","nacional-de-patos")?.date,"2027-01-16");
  assert.equal(find("botafogo-pb","nacional-de-patos")?.dateSource,"generated-window");
  assert.deepEqual(find("botafogo-pb","nacional-de-patos")?.dateWindow,["2027-01-16","2027-01-17"]);
  const homeCounts=Object.fromEntries(paraibano2027Clubs.map(club=>[club.id,fixtures.filter(match=>match.home===club.id).length]));
  for(const id of ["botafogo-pb","sousa","campinense","serra-branca","nacional-de-patos"])assert.equal(homeCounts[id],5);
  for(const id of ["atletico-pb","atletico-santa-rita","cruzeiro-pb","esporte-de-patos","treze"])assert.equal(homeCounts[id],4);
});

test("quatro melhores avançam às semifinais em ida e volta e a final é em jogo único",()=>{
  const engine=createSeasonEngine("paraibano-2027");
  play(engine,engine.getFixtures(),{homeGoals:1,awayGoals:0});
  const first=engine.getProgress();
  assert.equal(first.firstPhaseComplete,true);
  assert.equal(first.qualified.length,4);
  assert.equal(first.relegated.length,2);
  const semis=engine.getAvailableMatches().filter(match=>match.phase==="semifinal");
  assert.equal(semis.length,4);
  assert.deepEqual([semis[0].home,semis[0].away],[first.qualified[3],first.qualified[0]]);
  assert.deepEqual([semis[1].home,semis[1].away],[first.qualified[0],first.qualified[3]]);
  assert.deepEqual([semis[2].home,semis[2].away],[first.qualified[2],first.qualified[1]]);
  assert.deepEqual([semis[3].home,semis[3].away],[first.qualified[1],first.qualified[2]]);
  for(let i=0;i<semis.length;i+=2) {
    record(engine,semis[i],{homeGoals:0,awayGoals:1});
    record(engine,semis[i+1],{homeGoals:0,awayGoals:0});
  }
  const final=engine.getAvailableMatches().filter(match=>match.phase==="final");
  assert.equal(final.length,1);
  const finalists=engine.getProgress().semifinalWinners;
  const table=engine.getProgress().firstPhaseStandings;
  const rank=id=>table.findIndex(row=>row.clubId===id);
  const expectedHome=rank(finalists[0])<rank(finalists[1])?finalists[0]:finalists[1];
  assert.equal(final[0].home,expectedHome);
  record(engine,final[0],{homeGoals:0,awayGoals:0,homePenalties:5,awayPenalties:4});
  const done=engine.getProgress();
  assert.equal(done.competitionComplete,true);
  assert.ok(done.champion);
  assert.ok(done.runnerUp);
  assert.equal(done.finalRanking.length,10);
  assert.equal(new Set(done.finalRanking).size,10);
  assert.equal(engine.getStatistics().matches,50);
  assert.equal(engine.getNationalPlaces().status,"finalists-guaranteed");
  assert.deepEqual(engine.getNationalPlaces().places.copaDoBrasil2028.clubs,[done.champion,done.runnerUp]);
  assert.deepEqual(engine.getNationalPlaces().places.copaDoNordeste2028.clubs,[done.champion,done.runnerUp]);
  assert.equal(engine.recordMatchResult(engine.getFixtures()[0].id,{homeGoals:0,awayGoals:1}).reason,"dependent-results-exist");
});

test("temporadas futuras deslocam as janelas e identificadores do Paraibano",()=>{
  const current=createSeasonEngine("paraibano-2027");
  const next=createSeasonEngine("paraibano-2027",[],{seasonYear:2028});
  assert.equal(current.getFixtures()[0].date,"2027-01-16");
  assert.equal(next.getFixtures()[0].date,"2028-01-16");
  assert.notEqual(current.getFixtures()[0].id,next.getFixtures()[0].id);
  assert.deepEqual(next.getFixtures()[0].dateWindow,["2028-01-16","2028-01-17"]);
});
