import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { createVenezuelaLeagueEngine, getVenezuelaContinentalPlaces } from "../js/core/venezuela-engine.js";

const id = "venezuela-liga-futve-2027";

test("Liga FUTVE 2027 disponibiliza os 14 clubes corretos e começa em janeiro", () => {
  const clubs = getClubsForCompetition(id);
  assert.equal(clubs.length, 14);
  assert.equal(new Set(clubs.map(c => c.id)).size, 14);
  assert.ok(clubs.some(c => c.id === "barquisimeto-sc"));
  assert.ok(!clubs.some(c => c.id === "anzoategui"));
  assert.equal(getCompetitionById(id).startDate, "2027-01-01");
  assert.ok(getPlayableCompetitionsForCountry("venezuela").some(c => c.id === id));
});

test("Apertura e Clausura têm 13 rodadas de turno único", () => {
  const engine = createVenezuelaLeagueEngine({ teams: getClubsForCompetition(id) });
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 182);
  assert.equal(fixtures.filter(m => m.phase === "apertura").length, 91);
  assert.equal(fixtures.filter(m => m.phase === "clausura").length, 91);
  for (const phase of ["apertura","clausura"]) {
    const rounds = new Set(fixtures.filter(m => m.phase === phase).map(m => m.round));
    assert.equal(rounds.size, 13);
  }
  assert.equal(fixtures.find(m => m.phase === "apertura").date, "2027-01-22");
  assert.equal(engine.getAvailableMatches().length, 182);
});

test("quartas só são liberadas após a fase regular e usam os oito melhores", () => {
  const engine = createVenezuelaLeagueEngine({ teams: getClubsForCompetition(id) });
  const regular = engine.getFixtures().filter(m => m.phase === "apertura");
  for (const match of regular) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const available = engine.getAvailableMatches();
  const quarters = available.filter(m => m.phase === "cuartos" && m.phaseGroup === "apertura");
  assert.equal(quarters.length,8);
  assert.equal(new Set(quarters.flatMap(m => [m.home,m.away])).size,8);
  assert.ok(quarters.every(m => m.allowPenalties === (m.roundName.endsWith("(volta)"))));
});

test("o motor não exige pênaltis em empate na ida e exige na volta", () => {
  const engine = createVenezuelaLeagueEngine({ teams: getClubsForCompetition(id) });
  const regular = engine.getFixtures().filter(m => m.phase === "apertura");
  for (const match of regular) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  const firstLeg = engine.getAvailableMatches().find(m => m.phase === "cuartos" && m.roundName.endsWith("(ida)"));
  assert.equal(engine.recordMatchResult(firstLeg.id,{homeGoals:0,awayGoals:0}).ok,true);
  const secondLeg = engine.getAvailableMatches().find(m => m.phase === "cuartos" && m.roundName.endsWith("(volta)") && m.id.includes(firstLeg.id.split("-ida")[0]));
  assert.ok(secondLeg);
  assert.equal(engine.recordMatchResult(secondLeg.id,{homeGoals:0,awayGoals:0}).reason,"draw-requires-penalties");
});


test("Venezuela repassa vagas dos vice-campeões curtos já classificados à Libertadores", () => {
  const teams = Array.from({ length: 14 }, (_, index) => ({ id: "ven-" + (index + 1) }));
  const ranking = teams.map(team => ({ clubId: team.id }));
  const result = getVenezuelaContinentalPlaces({
    competitionComplete: true, champion: "ven-1", runnerUp: "ven-2",
    annualStandings: ranking,
    phases: [{ id: "apertura", runnerUp: "ven-3" }, { id: "clausura", runnerUp: "ven-4" }]
  }, teams);
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["ven-1", "ven-2", "ven-3", "ven-4"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ven-5", "ven-6", "ven-7", "ven-8"]);
});

test("Venezuela não entrega vaga continental ao último colocado rebaixado", () => {
  const teams = Array.from({ length: 14 }, (_, index) => ({ id: "ven-" + (index + 1) }));
  const ranking = teams.map(team => ({ clubId: team.id }));
  const result = getVenezuelaContinentalPlaces({
    competitionComplete: true, champion: "ven-1", runnerUp: "ven-2",
    annualStandings: ranking,
    phases: [{ id: "apertura", runnerUp: "ven-14" }, { id: "clausura", runnerUp: "ven-3" }]
  }, teams);
  assert.equal(result.status, "completed");
  assert.equal(result.places.copaSulAmericana2028.clubs.includes("ven-14"), false);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ven-5", "ven-6", "ven-7", "ven-8"]);
});


test("Venezuela separa o líder anual do campeão e respeita o vice da final", () => {
  const teams = Array.from({ length: 14 }, (_, index) => ({ id: "ven-" + (index + 1) }));
  const order = ["ven-2","ven-3","ven-4","ven-5","ven-1","ven-6","ven-7","ven-8","ven-9","ven-10","ven-11","ven-12","ven-13","ven-14"];
  const result = getVenezuelaContinentalPlaces({
    competitionComplete: true, champion: "ven-1", runnerUp: "ven-6",
    annualStandings: order.map(clubId => ({ clubId })),
    phases: [{ id: "apertura", runnerUp: "ven-3" }, { id: "clausura", runnerUp: "ven-4" }]
  }, teams);
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["ven-1","ven-2","ven-6","ven-3"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ven-4","ven-5","ven-7","ven-8"]);
});
