import test from "node:test";
import assert from "node:assert/strict";
import { createArgentineSeasonEngine, getArgentinaContinentalPlaces } from "../js/core/argentina-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

const competitionId = "liga-profesional-argentina-2027";
const teams = getClubsForCompetition(competitionId);
const pairs = [
  ["boca-juniors","river-plate"],["independiente","racing-club"],["huracan","san-lorenzo"],
  ["estudiantes","gimnasia-la-plata"],["rosario-central","newells-old-boys"],["banfield","lanus"],
  ["belgrano","talleres"],["independiente-rivadavia","gimnasia-mendoza"],
  ["argentinos-juniors","platense"],["velez-sarsfield","tigre"],["barracas-central","deportivo-riestra"],
  ["defensa-y-justicia","sarmiento"],["atletico-tucuman","central-cordoba"],
  ["instituto","union-santa-fe"],["godoy-cruz","deportivo-madryn"]
];

test("Liga Argentina gera 30 rodadas, 450 partidas e divide 15 datas por torneio", () => {
  const engine = createArgentineSeasonEngine({ teams });
  const fixtures = engine.getFixtures();
  assert.equal(teams.length, 30);
  assert.equal(fixtures.length, 450);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 450);
  assert.equal(fixtures.filter(match => match.phase === "apertura").length, 225);
  assert.equal(fixtures.filter(match => match.phase === "clausura").length, 225);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 30);
  assert.equal(fixtures.find(match => match.round === 1).date, "2027-01-24");
  assert.equal(fixtures.find(match => match.round === 15).date, "2027-05-09");
  assert.equal(fixtures.find(match => match.round === 16).date, "2027-07-04");
  assert.equal(fixtures.find(match => match.round === 30).date, "2027-11-07");
});

test("cada uma das 30 rodadas tem 15 partidas e um clássico; todos fecham o ano com 15 mandos em casa", () => {
  const fixtures = createArgentineSeasonEngine({ teams }).getFixtures();
  for (let round = 1; round <= 30; round++) {
    const games = fixtures.filter(match => match.round === round);
    assert.equal(games.length, 15, "rodada " + round);
    const expectedPair = pairs.find(([a,b]) => games.some(match =>
      (match.home === a && match.away === b) || (match.home === b && match.away === a)
    ));
    assert.ok(expectedPair, "clássico ausente na rodada " + round);
  }
  for (const team of teams) {
    const own = fixtures.filter(match => match.home === team.id || match.away === team.id);
    assert.equal(own.filter(match => match.home === team.id).length, 15, team.id + " mandos em casa");
    assert.equal(own.filter(match => match.away === team.id).length, 15, team.id + " mandos fora");
  }
});

test("cada clube enfrenta os outros 29 uma vez e seu clássico duas vezes, com mandos invertidos", () => {
  const fixtures = createArgentineSeasonEngine({ teams }).getFixtures();
  for (const team of teams) {
    const own = fixtures.filter(match => match.home === team.id || match.away === team.id);
    assert.equal(own.length, 30, team.id);
    for (const opponent of teams.filter(item => item.id !== team.id)) {
      const meetings = own.filter(match => [match.home, match.away].includes(opponent.id));
      const isPair = pairs.some(([a,b]) => [a,b].includes(team.id) && [a,b].includes(opponent.id));
      assert.equal(meetings.length, isPair ? 2 : 1, `${team.id} x ${opponent.id}`);
      if (isPair) {
        assert.equal(meetings.filter(match => match.home === team.id).length, 1);
        assert.equal(meetings.filter(match => match.away === team.id).length, 1);
      }
    }
  }
});

test("a tabela anual e as tabelas do Apertura e Clausura recebem resultados", () => {
  const engine = createArgentineSeasonEngine({ teams });
  const fixtures = engine.getFixtures();
  for (const match of fixtures.filter(item => item.round === 1)) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  }
  assert.equal(engine.getStandings().reduce((sum, row) => sum + row.played, 0), 30);
  assert.equal(engine.getStandings("apertura").reduce((sum, row) => sum + row.played, 0), 30);
  assert.equal(engine.getProgress().matchesPlayed, 15);
});

test("a Liga Argentina está integrada ao motor geral de temporadas", () => {
  const engine = createSeasonEngine(competitionId);
  assert.equal(engine.getFixtures().length, 450);
  assert.equal(engine.getGroups()[0].id, "geral");
  assert.equal(engine.getProgress().phases.length, 2);
});


test("Apertura libera oitavas após as 15 rodadas e avança com pênaltis", () => {
  const engine = createArgentineSeasonEngine({ teams });
  const regular = engine.getFixtures().filter(match => match.phase === "apertura");
  for (const match of regular) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  let available = engine.getAvailableMatches();
  const roundOf16 = available.filter(match => match.phase === "oitavas" && match.phaseGroup === "apertura");
  assert.equal(roundOf16.length, 8);
  assert.equal(roundOf16.every(match => match.allowPenalties), true);
  for (const match of roundOf16) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 }).ok, true);
  }
  available = engine.getAvailableMatches();
  const quarterfinals = available.filter(match => match.phase === "quartas" && match.phaseGroup === "apertura");
  assert.equal(quarterfinals.length, 4);
  assert.equal(quarterfinals.every(match => match.homeAdvantage === true), true);
  assert.equal(available.some(match => match.phase === "semifinal" && match.phaseGroup === "apertura"), false);
});

test("regras argentinas não incluem rebaixamento nem segunda divisão", () => {
  const engine = createArgentineSeasonEngine({ teams });
  const rules = engine.getRules();
  assert.equal(rules.relegation, false);
  assert.equal(rules.secondDivision, false);
  assert.equal(engine.getProgress().totalMatches, 480);
});


test("Argentina consolida Liga e Copa com repasse de vagas duplicadas", () => {
 const teams=Array.from({length:30},(_,i)=>({id:`arg-${i+1}`}));
 const ranking=teams.map(team=>({clubId:team.id}));
 const result=getArgentinaContinentalPlaces({
  leagueProgress:{competitionComplete:true,annualStandings:ranking,phases:[{champion:"arg-2"},{champion:"arg-3"}]},
  cupProgress:{competitionComplete:true,champion:"arg-2"},teams
 });
 assert.equal(result.status,"completed");
 assert.deepEqual(result.places.copaLibertadores2028.clubs,["arg-1","arg-2","arg-3","arg-4","arg-5","arg-6"]);
 assert.deepEqual(result.places.copaSulAmericana2028.clubs,["arg-7","arg-8","arg-9","arg-10","arg-11","arg-12"]);
});
