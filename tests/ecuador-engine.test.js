import test from "node:test";
import assert from "node:assert/strict";
import { getEcuadorContinentalPlaces } from "../js/core/ecuador-engine.js";

const teams = Array.from({ length: 16 }, (_, index) => ({ id: "ecu-" + (index + 1) }));
const ranking = teams.map(team => team.id);
const completeLeague = { competitionComplete: true, champion: "ecu-10", runnerUp: "ecu-11", regularRanking: ranking, relegated: ["ecu-15","ecu-16"] };

test("Equador distribui as vagas 2028 entre LigaPro e copas nacionais", () => {
  const result = getEcuadorContinentalPlaces({
    leagueProgress: completeLeague,
    copaEcuadorProgress: { competitionComplete: true, champion: "ecu-12" },
    copaIntermediaProgress: { competitionComplete: true, champion: "ecu-13" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["ecu-10","ecu-1","ecu-11","ecu-12"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ecu-2","ecu-3","ecu-4","ecu-13"]);
});

test("Equador repassa vaga da Copa Ecuador se o campeão não estiver na primeira divisão elegível", () => {
  const result = getEcuadorContinentalPlaces({
    leagueProgress: completeLeague,
    copaEcuadorProgress: { competitionComplete: true, champion: "ecu-serie-b" },
    copaIntermediaProgress: { competitionComplete: true, champion: "ecu-13" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaLibertadores2028.clubs, ["ecu-10","ecu-1","ecu-11","ecu-2"]);
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ecu-3","ecu-4","ecu-5","ecu-13"]);
});

test("Equador repassa a vaga da Copa Intermedia quando o campeão já está na Libertadores", () => {
  const result = getEcuadorContinentalPlaces({
    leagueProgress: completeLeague,
    copaEcuadorProgress: { competitionComplete: true, champion: "ecu-12" },
    copaIntermediaProgress: { competitionComplete: true, champion: "ecu-1" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ecu-2","ecu-3","ecu-4","ecu-5"]);
});


test("Equador prioriza o vice da Copa de la Liga quando o campeão já tem vaga na Libertadores", () => {
  const result = getEcuadorContinentalPlaces({
    leagueProgress: completeLeague,
    copaEcuadorProgress: { competitionComplete: true, champion: "ecu-12" },
    copaIntermediaProgress: { competitionComplete: true, champion: "ecu-1", runnerUp: "ecu-14" },
    teams
  });
  assert.equal(result.status, "completed");
  assert.deepEqual(result.places.copaSulAmericana2028.clubs, ["ecu-2","ecu-3","ecu-4","ecu-14"]);
});
