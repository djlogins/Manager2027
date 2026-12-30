import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getUruguayContinentalPlaces } from "../js/core/uruguay-engine.js";

test("Primera División uruguaia gera os 37 jogos por clube e final da Copa de la Liga", () => {
  const engine = createSeasonEngine("uruguay-primera-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.filter(item => item.phase === "copa-de-la-liga").length, 56);
  assert.equal(fixtures.filter(item => item.phase === "apertura").length, 120);
  assert.equal(fixtures.filter(item => item.phase === "clausura").length, 120);
  assert.equal(new Set(fixtures.map(item => item.id)).size, fixtures.length);
  assert.ok(fixtures.every(item => item.date >= "2027-01-01"));
  for (const match of fixtures.filter(item => item.phase === "copa-de-la-liga")) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  const final = engine.getFixtures().find(item => item.phase === "final-copa-de-la-liga");
  assert.ok(final);
  assert.equal(final.date, "2027-03-14");
  assert.equal(engine.recordMatchResult(final.id, { homeGoals: 2, awayGoals: 0 }).ok, true);
  assert.equal(engine.getProgress().annualStandings.length, 16);
});

test("Copa AUF inicia com 24 profissionais em grupos e quatro eliminatórias da Divisional C", () => {
  const engine = createSeasonEngine("copa-auf-uruguay-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.filter(item => item.phase === "fase-de-grupos-profissional").length, 36);
  assert.equal(fixtures.filter(item => item.phase === "classificatoria-divisional-c").length, 4);
  assert.equal(getClubsForCompetition("copa-auf-uruguay-2027").length, 44);
  assert.equal(new Set(getClubsForCompetition("copa-auf-uruguay-2027").map(item => item.id)).size, 44);
  for (const match of fixtures) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  const round32 = engine.getFixtures().filter(item => item.phase === "dezesseis-avos");
  assert.equal(round32.length, 16);
  assert.equal(engine.getRules().participants, 44);
  assert.equal(engine.getRules().startingParticipants, 44);
  assert.equal(engine.getRules().secondPhaseParticipants, 40);
  assert.match(engine.getCoverage(), /44 clubes na fase inicial.*40 participantes da fase principal/);
  assert.equal(engine.getRules().professionalPhase.includes("24 clubes profissionais"), true);
  assert.equal(engine.getRules().divisionalC.includes("Oito clubes"), true);
  assert.equal(engine.getRules().amateurPhase.includes("dez da OFI"), true);
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.required, 1);
  for (const phase of ["dezesseis-avos", "oitavas", "quartas", "semifinal", "final"]) {
    for (const match of engine.getFixtures().filter(item => item.phase === phase)) {
      assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
    }
  }
  assert.equal(engine.getProgress().competitionComplete, true);
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.clubs.length, 1);
});

test("Copa AUF exige vencedor e pênaltis quando há empate no mata-mata", () => {
  const engine = createSeasonEngine("copa-auf-uruguay-2027");
  const match = engine.getFixtures().find(item => item.phase === "classificatoria-divisional-c");
  const invalid = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1 });
  assert.equal(invalid.ok, false);
  assert.equal(invalid.reason, "winner-required-penalties");
  const valid = engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
  assert.equal(valid.ok, true);
});

test("Liga uruguaia conclui a tabela anual e entrega as vagas domésticas definidas", () => {
  const engine = createSeasonEngine("uruguay-primera-2027");
  for (const match of engine.getFixtures().filter(item => ["copa-de-la-liga", "apertura", "clausura"].includes(item.phase))) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  const cupFinal = engine.getFixtures().find(item => item.phase === "final-copa-de-la-liga");
  assert.ok(cupFinal);
  assert.equal(engine.recordMatchResult(cupFinal.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  const semifinal = engine.getFixtures().find(item => item.phase === "semifinal-campeonato");
  if (semifinal) assert.equal(engine.recordMatchResult(semifinal.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  const championshipFinal = engine.getFixtures().find(item => item.phase === "final-campeonato");
  if (championshipFinal) assert.equal(engine.recordMatchResult(championshipFinal.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  const places = engine.getNationalPlaces().places.copaLibertadores2028;
  assert.equal(places.status, "determined");
  assert.equal(places.clubs.length, 3);
});


test("Uruguai consolida Copa AUF e tabela anual sem duplicar vagas", () => {
  const teams = Array.from({ length: 16 }, (_, index) => ({ id: "uru-" + (index + 1) }));
  const ranking = teams.map(team => ({ clubId: team.id }));
  const result = getUruguayContinentalPlaces({
    leagueProgress: { competitionComplete: true, champion: "uru-1", annualStandings: ranking, phases: [{ id: "final-campeonato", matches: [{ home: "uru-1", away: "uru-2" }] }] },
    cupProgress: { competitionComplete: true, champion: "uru-2" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["uru-1", "uru-2", "uru-3", "uru-4"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["uru-5", "uru-6", "uru-7", "uru-8"]);
});


test("Uruguai repassa a vaga da Copa AUF se o campeão não estiver na primeira divisão", () => {
  const teams = Array.from({ length: 16 }, (_, index) => ({ id: "uru-" + (index + 1) }));
  const ranking = teams.map(team => ({ clubId: team.id }));
  const result = getUruguayContinentalPlaces({
    leagueProgress: { competitionComplete: true, champion: "uru-1", annualStandings: ranking,
      phases: [{ id: "final-campeonato", matches: [{ home: "uru-1", away: "uru-2" }] }] },
    cupProgress: { competitionComplete: true, champion: "campeao-segunda-divisao" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["uru-1", "uru-2", "uru-3", "uru-4"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["uru-5", "uru-6", "uru-7", "uru-8"]);
});
