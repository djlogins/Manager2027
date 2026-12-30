import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";

const competitionId = "chile-primera-2027";
const teams = getClubsForCompetition(competitionId);

test("Liga de Primera 2027 possui os 16 clubes confirmados", () => {
  assert.equal(teams.length, 16);
  assert.equal(new Set(teams.map(team => team.id)).size, 16);
  assert.ok(teams.every(team => team.country === "Chile" && team.crestSource));
  assert.equal(getCompetitionById(competitionId).participantCount, 16);
  assert.equal(getCompetitionsForCountry("chile").find(item => item.id === competitionId).status, "available");
});

test("Liga chilena gera 30 rodadas, 240 partidas e dois jogos por adversário", () => {
  const engine = createSeasonEngine(competitionId);
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 240);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 240);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 30);
  assert.equal(fixtures.filter(match => match.round === 1).length, 8);
  assert.equal(fixtures.find(match => match.round === 1).date, "2027-01-30");
  assert.equal(fixtures.find(match => match.round === 30).date, "2027-12-05");
  for (const team of teams) {
    const own = fixtures.filter(match => match.home === team.id || match.away === team.id);
    assert.equal(own.length, 30, team.id);
    assert.equal(own.filter(match => match.home === team.id).length, 15, team.id);
    assert.equal(own.filter(match => match.away === team.id).length, 15, team.id);
  }
});

test("classificação e rebaixamento funcionam na temporada chilena", () => {
  const engine = createSeasonEngine(competitionId);
  for (const match of engine.getFixtures()) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.equal(progress.relegated.length, 2);
  assert.equal(progress.finalRanking.length, 16);
  const places = engine.getNationalPlaces();
  assert.equal(places.places.copaLibertadores2028.clubs.length, 2);
  assert.equal(places.places.chile4Playoff2028.status, "awaiting-copa-chile-champion");
  assert.equal(places.places.copaSulAmericana2028.clubs.length, 3);
});

import { createCopaChileEngine, createCopaDeLaLigaChileEngine } from "../js/core/chile-cup-engine.js";

test("Copa Chile 2027 reúne 32 clubes de Primera y Ascenso em oito grupos", () => {
  const cupTeams = getClubsForCompetition("copa-chile-2027");
  assert.equal(cupTeams.length, 32);
  assert.equal(new Set(cupTeams.map(team => team.id)).size, 32);
  const engine = createCopaChileEngine({ teams: cupTeams });
  assert.equal(engine.getFixtures().length, 96);
  assert.equal(engine.getGroups().length, 8);
  assert.equal(engine.getProgress().totalMatches, 125);
});

test("Copa de la Liga 2027 tem 16 clubes, quatro grupos e classificação de dois por grupo", () => {
  const cupTeams = getClubsForCompetition("copa-de-la-liga-chile-2027");
  assert.equal(cupTeams.length, 16);
  const engine = createCopaDeLaLigaChileEngine({ teams: cupTeams });
  assert.equal(engine.getFixtures().length, 48);
  assert.equal(engine.getGroups().length, 4);
  assert.equal(engine.getProgress().totalMatches, 61);
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.status, "pending");
});
