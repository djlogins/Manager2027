import test from "node:test";
import assert from "node:assert/strict";
import { simulateMatch } from "../js/core/match-simulation.js";
import { createMatchEngine } from "../js/core/match-engine.js";

const match = { id: "teste-1", home: "vasco", away: "flamengo", phase: "taça-guanabara" };

test("simulates a complete 90-minute match with a reproducible seed", () => {
  const first = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "seed-fixo" });
  const second = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "seed-fixo" });
  assert.equal(first.ok, true);
  assert.equal(first.simulation.duration, 90);
  assert.deepEqual(first, second);
  assert.ok(Number.isInteger(first.homeGoals) && first.homeGoals >= 0);
  assert.ok(Number.isInteger(first.awayGoals) && first.awayGoals >= 0);
  assert.ok(first.simulation.events.every(event => event.minute >= 1 && event.minute <= 90));
});

test("rejects invalid matches and team strengths", () => {
  assert.equal(simulateMatch({ match: null }).reason, "invalid-match");
  assert.equal(simulateMatch({ match, homeStrength: 0 }).reason, "invalid-team-strength");
  assert.equal(simulateMatch({ match, awayStrength: 101 }).reason, "invalid-team-strength");
});

test("records only valid event categories and non-negative statistics", () => {
  const result = simulateMatch({ match, seed: 123 });
  const categories = new Set(["falta","escanteio","gol","defesa","finalizacao","cartao-amarelo","cartao-vermelho"]);
  assert.ok(result.simulation.events.every(event => categories.has(event.type)));
  assert.ok(Object.values(result.simulation.stats).every(value => Number.isInteger(value) && value >= 0));
  assert.ok(result.homeYellowCards >= 0 && result.awayYellowCards >= 0);
});

test("stores the simulated score, event log and statistics as a match result", () => {
  const simulated = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "persistencia" });
  const engine = createMatchEngine();
  const saved = engine.record(match, simulated);
  assert.equal(saved.ok, true);
  assert.equal(saved.result.homeGoals, simulated.homeGoals);
  assert.deepEqual(saved.result.simulation, simulated.simulation);
  assert.equal(engine.getResults()[0].simulation.duration, 90);
});


test("stores the roster-based team strengths used by the simulation", () => {
  const strengths = { home: { clubId: "vasco", strength: 76, playersUsed: 11, ratedPlayers: 9, estimatedPlayers: 2, source: "roster" }, away: { clubId: "flamengo", strength: 78, playersUsed: 11, ratedPlayers: 11, estimatedPlayers: 0, source: "roster" } };
  const result = simulateMatch({ match, homeStrength: 76, awayStrength: 78, teamStrengths: strengths, seed: "forcas" });
  assert.deepEqual(result.simulation.teamStrengths, strengths);
  assert.equal(result.simulation.version, "0.2.0");
});
