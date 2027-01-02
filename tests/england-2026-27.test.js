import test from "node:test";
import assert from "node:assert/strict";
import { englandChampionshipClubs2026_27, englandLeagueOneClubs2026_27, englandLeagueTwoClubs2026_27, englandFACupOnlyClubs2026_27, englandLeagues2026_27 } from "../js/data/england-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

function completePhase(engine,phase,score={homeGoals:1,awayGoals:0}) {
  const matches=engine.getFixtures().filter(match=>match.phase===phase);
  assert.ok(matches.length>0,`fase ${phase} deve estar disponível`);
  for(const match of matches) assert.equal(engine.recordMatchResult(match.id,score).ok,true,match.id);
  return matches;
}

test("Etapa 94: três divisões inglesas têm 24 clubes oficiais cada", () => {
  assert.equal(englandChampionshipClubs2026_27.length,24);
  assert.equal(englandLeagueOneClubs2026_27.length,24);
  assert.equal(englandLeagueTwoClubs2026_27.length,24);
  const all=[...englandChampionshipClubs2026_27,...englandLeagueOneClubs2026_27,...englandLeagueTwoClubs2026_27];
  assert.equal(new Set(all.map(club=>club.id)).size,72);
  assert.ok(all.every(club=>club.countryId==="england"));
});

test("Etapa 94: os 72 clubes inferiores têm escudos SVG associados", () => {
  const all=[...englandChampionshipClubs2026_27,...englandLeagueOneClubs2026_27,...englandLeagueTwoClubs2026_27];
  assert.ok(all.every(club=>/^https:\/\/raw\.githubusercontent\.com\/JoseArroyave\/football-logos\/main\/logos\/england\/.+\.svg$/.test(club.crestSource)));
});

test("Etapa 94: divisões e copas inglesas estão disponíveis no catálogo", () => {
  for(const competition of englandLeagues2026_27) {
    assert.equal(getCompetitionById(competition.id)?.status,"available");
    assert.equal(getClubsForCompetition(competition.id).length,24);
    assert.ok(getCompetitionRules(competition.id)?.firstPhase);
    assert.ok(getCompetitionsForCountry("england").some(item=>item.id===competition.id&&item.status==="available"));
  }
  for(const id of ["england-fa-cup-2026-27","england-efl-cup-2026-27"]) {
    assert.equal(getCompetitionById(id)?.status,"available");
    assert.ok(getCompetitionRules(id)?.knockout);
    assert.ok(getCompetitionsForCountry("england").some(item=>item.id===id&&item.status==="available"));
  }
});

test("Etapa 94: as duas copas reúnem os 92 clubes profissionais cadastrados", () => {
  assert.equal(englandFACupOnlyClubs2026_27.length,32);
  assert.equal(new Set(englandFACupOnlyClubs2026_27.map(club=>club.id)).size,32);
  assert.ok(englandFACupOnlyClubs2026_27.every(club=>club.competitionIds.length===1&&club.competitionIds[0]==="england-fa-cup-2026-27"&&/^https:\/\//.test(club.crestSource)));
  assert.equal(getClubsForCompetition("england-fa-cup-2026-27").length,124);
  assert.equal(getClubsForCompetition("england-efl-cup-2026-27").length,92);
});

test("Etapa 94: cada divisão inglesa gera 552 jogos em 46 rodadas", () => {
  for(const competition of englandLeagues2026_27) {
    const engine=createSeasonEngine(competition.id);
    const fixtures=engine.getFixtures();
    assert.equal(fixtures.length,552,competition.id);
    assert.equal(engine.getStandings().length,24,competition.id);
    assert.equal(new Set(fixtures.map(match=>match.round)).size,46,competition.id);
    assert.equal(fixtures[0].date,"2026-08-14",competition.id);
    assert.equal(fixtures.at(-1).date,"2027-05-08",competition.id);
  }
});


test("Etapa 94: FA Cup integra as oito fases e 123 jogos", () => {
  const engine=createSeasonEngine("england-fa-cup-2026-27");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="first-round-proper").length,40);
  completePhase(engine,"first-round-proper");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="second-round-proper").length,20);
  completePhase(engine,"second-round-proper");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="third-round-proper").length,32);
  completePhase(engine,"third-round-proper");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="fourth-round-proper").length,16);
  completePhase(engine,"fourth-round-proper");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="fifth-round-proper").length,8);
  completePhase(engine,"fifth-round-proper");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="quarter-final").length,4);
  completePhase(engine,"quarter-final");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="semi-final").length,2);
  completePhase(engine,"semi-final");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="final").length,1);
  completePhase(engine,"final");
  assert.equal(engine.getProgress().totalMatches,123);
  assert.equal(engine.getProgress().competitionComplete,true);
});

test("Etapa 94: Carabao Cup respeita preliminar, entradas UEFA e semifinais em ida e volta", () => {
  const engine=createSeasonEngine("england-efl-cup-2026-27");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="preliminary").length,2);
  completePhase(engine,"preliminary");
  const first=engine.getFixtures().filter(match=>match.phase==="first-round");
  assert.equal(first.length,35);
  assert.equal(new Set(first.map(match=>match.id)).size,35);
  assert.equal(first.filter(match=>match.region==="north").length,17);
  assert.equal(first.filter(match=>match.region==="south").length,18);
  completePhase(engine,"first-round");
  const second=engine.getFixtures().filter(match=>match.phase==="second-round");
  assert.equal(second.length,23);
  assert.equal(new Set(second.map(match=>match.id)).size,23);
  assert.equal(second.filter(match=>match.region==="north").length,11);
  assert.equal(second.filter(match=>match.region==="south").length,12);
  completePhase(engine,"second-round");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="third-round").length,16);
  completePhase(engine,"third-round");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="fourth-round").length,8);
  completePhase(engine,"fourth-round");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="fifth-round").length,4);
  completePhase(engine,"fifth-round");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="semi-final-first").length,2);
  completePhase(engine,"semi-final-first");
  assert.equal(engine.getFixtures().filter(match=>match.phase==="semi-final-second").length,2);
  completePhase(engine,"semi-final-second",{homeGoals:0,awayGoals:0});
  assert.equal(engine.getFixtures().filter(match=>match.phase==="final").length,1);
  completePhase(engine,"final");
  assert.equal(engine.getProgress().totalMatches,93);
  assert.equal(engine.getProgress().competitionComplete,true);
});
