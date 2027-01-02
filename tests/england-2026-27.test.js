import test from "node:test";
import assert from "node:assert/strict";
import { englandChampionshipClubs2026_27, englandLeagueOneClubs2026_27, englandLeagueTwoClubs2026_27, englandFACupOnlyClubs2026_27, englandLeagues2026_27 } from "../js/data/england-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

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
    assert.equal(getCompetitionById(id)?.status,"planned");
    assert.ok(getCompetitionRules(id)?.knockout);
    assert.ok(getCompetitionsForCountry("england").some(item=>item.id===id&&item.status==="planned"));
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
