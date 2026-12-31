import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { CONMEBOL_RANKING_2027 } from "../js/data/conmebol-2027.js";

function playAllCurrentlyAvailable(engine,{skipFinal=false,stopAfterGroup=false}={}) {
  let guard=0, recorded=0;
  while(guard++<20) {
    const pending=engine.getAvailableMatches().filter(match=>match.status!=="played");
    if(!pending.length) break;
    let changed=false;
    for(const match of pending) {
      if(skipFinal&&match.phase==="final") continue;
      if(stopAfterGroup&&["playoff","oitavas","quartas","semifinal","final"].includes(match.phase)) continue;
      const input={homeGoals:1,awayGoals:0};
      if(match.leg===2) { input.homePenalties=5; input.awayPenalties=4; }
      const result=engine.recordMatchResult(match.id,input);
      if(result.ok){recorded++;changed=true;}
      else if(result.reason!=="match-not-available") {
        assert.fail(`Falha ao registrar ${match.id}: ${result.reason}`);
      }
    }
    if(!changed) break;
  }
  return recorded;
}

test("Libertadores 2027 inicia com três confrontos preliminares em ida e volta",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  const fixtures=engine.getAvailableMatches();
  assert.equal(fixtures.length,6);
  assert.equal(fixtures.filter(match=>match.leg===1).length,3);
  assert.equal(fixtures.filter(match=>match.leg===2).length,3);
  assert.equal(engine.getProgress().phases[0].id,"fase-1");
});

test("Sul-Americana 2027 inicia com 16 confrontos nacionais em ida e volta",()=>{
  const engine=createSeasonEngine("sul-americana-2027");
  const fixtures=engine.getAvailableMatches();
  assert.equal(fixtures.length,32);
  assert.equal(fixtures.filter(match=>match.leg===1).length,16);
  assert.equal(fixtures.filter(match=>match.leg===2).length,16);
});

test("Libertadores desbloqueia Fase 2, Fase 3 e grupos conforme resultados",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  for(const match of engine.getAvailableMatches().filter(item=>item.leg===1)) {
    assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  }
  for(const match of engine.getAvailableMatches().filter(item=>item.leg===2)) {
    assert.equal(engine.recordMatchResult(match.id,{homeGoals:0,awayGoals:0}).ok,true);
  }
  const phase2=engine.getAvailableMatches().filter(match=>match.phase==="fase-2");
  assert.equal(phase2.length,16);
  assert.equal(new Set(phase2.flatMap(match=>[match.home,match.away])).size,16);
});

test("Sul-Americana aguarda a transferência da Libertadores antes de formar grupos",()=>{
  const engine=createSeasonEngine("sul-americana-2027",[],{
    participants:{libertadoresPhase3Losers:["bolivar","colo-colo","junior","independiente-del-valle"]}
  });
  for(const match of engine.getAvailableMatches().filter(item=>item.leg===1))
    assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  for(const match of engine.getAvailableMatches().filter(item=>item.leg===2))
    assert.equal(engine.recordMatchResult(match.id,{homeGoals:0,awayGoals:0}).ok,true);
  const progress=engine.getProgress();
  assert.ok(progress.phases.some(phase=>phase.id==="grupos"));
  assert.equal(engine.getAvailableMatches().filter(match=>match.phase==="group").length,96);
});

test("Motores CONMEBOL não aceitam empate sem pênaltis em jogo eliminatório",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  const first=engine.getAvailableMatches().find(match=>match.leg===1);
  const second=engine.getAvailableMatches().find(match=>match.tieId===first.tieId&&match.leg===2);
  assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
  assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0}).ok,false);
  assert.equal(engine.recordMatchResult(second.id,{homeGoals:1,awayGoals:0,homePenalties:5,awayPenalties:4}).ok,true);
});


test("Libertadores completa as fases e entrega quatro perdedores da Fase 3 e oito terceiros",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  const recorded=playAllCurrentlyAvailable(engine);
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.ok(progress.champion);
  assert.equal(progress.libertadoresPhase3Losers.length,4);
  assert.equal(progress.libertadoresThirds.length,8);
  assert.equal(recorded,155);
});

test("Sul-Americana completa o caminho com os transferidos e os terceiros da Libertadores",()=>{
  const libertadores=createSeasonEngine("libertadores-2027");
  playAllCurrentlyAvailable(libertadores);
  const continental=libertadores.getProgress();
  const engine=createSeasonEngine("sul-americana-2027",[],{
    participants:{
      libertadoresPhase3Losers:continental.libertadoresPhase3Losers,
      libertadoresThirds:continental.libertadoresThirds
    }
  });
  const recorded=playAllCurrentlyAvailable(engine);
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.ok(progress.champion);
  assert.equal(recorded,173);
});


test("Finais CONMEBOL exigem prorrogação antes dos pênaltis",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  playAllCurrentlyAvailable(engine,{skipFinal:true});
  const final=engine.getAvailableMatches().find(match=>match.phase==="final");
  assert.ok(final);
  assert.equal(final.allowExtraTime,true);
  assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1}).reason,"extra-time-required");
  assert.equal(engine.recordMatchResult(final.id,{
    homeGoals:1,awayGoals:1,extraTimeHomeGoals:0,extraTimeAwayGoals:0
  }).reason,"extra-time-tie-requires-penalties");
  assert.equal(engine.recordMatchResult(final.id,{
    homeGoals:1,awayGoals:1,extraTimeHomeGoals:0,extraTimeAwayGoals:0,
    homePenalties:5,awayPenalties:4
  }).ok,true);
  assert.equal(engine.getProgress().competitionComplete,true);
});


test("Fase 3 da Libertadores cruza C1-C8, C2-C7, C3-C6 e C4-C5 com mando pelo ranking",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  const playPhase=(phase,firstLegScore={homeGoals:1,awayGoals:0},secondLegScore={homeGoals:0,awayGoals:0})=>{
    const fixtures=engine.getAvailableMatches().filter(match=>match.phase===phase);
    for(const match of fixtures.filter(item=>item.leg===1))
      assert.equal(engine.recordMatchResult(match.id,firstLegScore).ok,true);
    for(const match of fixtures.filter(item=>item.leg===2))
      assert.equal(engine.recordMatchResult(match.id,secondLegScore).ok,true);
  };
  playPhase("fase-1");
  const phase2FirstLegs=engine.getAvailableMatches().filter(match=>match.phase==="fase-2"&&match.leg===1);
  const winners=phase2FirstLegs.map(match=>match.home);
  playPhase("fase-2");
  const actual=engine.getAvailableMatches().filter(match=>match.phase==="fase-3"&&match.leg===1)
    .map(match=>[match.home,match.away]);
  const expected=[
    [winners[0],winners[7]],[winners[1],winners[6]],
    [winners[2],winners[5]],[winners[3],winners[4]]
  ].map(([a,b])=>(CONMEBOL_RANKING_2027[a]??999999)>(CONMEBOL_RANKING_2027[b]??999999)?[a,b]:[b,a]);
  assert.deepEqual(actual,expected);
});


test("Oitavas da Libertadores não repetem grupos e respeitam o mando por desempenho",()=>{
  const engine=createSeasonEngine("libertadores-2027");
  playAllCurrentlyAvailable(engine,{stopAfterGroup:true});
  const progress=engine.getProgress();
  const fixtures=engine.getAvailableMatches().filter(match=>match.phase==="oitavas");
  assert.equal(fixtures.length,16);
  const groupByClub=new Map(Object.values(progress.groups).flatMap(group=>group.teams.map(team=>[team.clubId,group.id])));
  const rank=new Map(progress.performanceRanking.map(row=>[row.clubId,row.performanceRank]));
  for(let i=0;i<8;i++){
    const first=fixtures.find(match=>match.tieId===fixtures.filter(item=>item.leg===1)[i].tieId&&match.leg===1);
    const second=fixtures.find(match=>match.tieId===first.tieId&&match.leg===2);
    assert.notEqual(groupByClub.get(first.home),groupByClub.get(first.away));
    assert.ok(rank.get(first.home)>rank.get(first.away));
    assert.ok(rank.get(second.home)<rank.get(second.away));
  }
});

test("Playoff da Sul-Americana cruza 9º-16º contra 24º-17º e dá mando inicial à Libertadores",()=>{
  const libertadores=createSeasonEngine("libertadores-2027");
  playAllCurrentlyAvailable(libertadores,{stopAfterGroup:true});
  const lib=libertadores.getProgress();
  const engine=createSeasonEngine("sul-americana-2027",[],{
    participants:{libertadoresPhase3Losers:lib.libertadoresPhase3Losers,libertadoresThirds:lib.libertadoresThirds}
  });
  playAllCurrentlyAvailable(engine,{stopAfterGroup:true});
  const progress=engine.getProgress();
  const fixtures=engine.getAvailableMatches().filter(match=>match.phase==="playoff");
  assert.equal(fixtures.length,16);
  const rank=new Map(progress.performanceRanking.map(row=>[row.clubId,row.performanceRank]));
  for(let i=0;i<8;i++){
    const first=fixtures.filter(match=>match.leg===1)[i];
    const second=fixtures.find(match=>match.tieId===first.tieId&&match.leg===2);
    assert.ok(rank.get(first.home)>=17);
    assert.ok(rank.get(first.away)>=9&&rank.get(first.away)<=16);
    assert.ok(rank.get(first.home)>rank.get(first.away));
    assert.equal(second.home,first.away);
  }
});
