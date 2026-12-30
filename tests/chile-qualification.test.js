import test from "node:test";
import assert from "node:assert/strict";
import { getChilePlayoffSetup, getChileContinentalPlaces, createChile4PlayoffEngine } from "../js/core/chile-qualification.js";

const teams = Array.from({ length: 16 }, (_, index) => ({ id: "chile-" + (index + 1) }));
const ranking = teams.map(team => team.id);
const cupProgress = (champion, runnerUp) => ({ competitionComplete: true, champion,
  phases: [{ id: "final", matches: [{ home: champion, away: runnerUp }] }] });
const leagueProgress = { competitionComplete: true, finalRanking: ranking };

test("Chile entrega Chile 3 e Chile 4 diretamente quando os dois finalistas da Copa de la Liga já estão no top 2", () => {
  const setup = getChilePlayoffSetup({
    leagueProgress, copaLigaProgress: cupProgress("chile-1", "chile-2"),
    copaChileProgress: cupProgress("chile-8", "chile-9"), teams
  });
  assert.equal(setup.status, "direct-chile4");
  const places = getChileContinentalPlaces({
    leagueProgress, copaLigaProgress: cupProgress("chile-1", "chile-2"),
    copaChileProgress: cupProgress("chile-8", "chile-9"), teams
  });
  assert.deepEqual(places.places.copaLibertadores2028.clubs, ["chile-1","chile-2","chile-3","chile-4"]);
  assert.deepEqual(places.places.copaSulAmericana2028.clubs, ["chile-5","chile-6","chile-7","chile-8"]);
});

test("Chile cria confronto único entre o terceiro da liga e o campeão elegível da Copa Chile", () => {
  const setup = getChilePlayoffSetup({
    leagueProgress, copaLigaProgress: cupProgress("chile-10", "chile-11"),
    copaChileProgress: cupProgress("chile-12", "chile-13"), teams
  });
  assert.equal(setup.status, "playoff-required");
  assert.deepEqual(setup.participants, ["chile-3","chile-12"]);
  const engine = createChile4PlayoffEngine({ participants: setup.participants });
  const match = engine.getFixtures()[0];
  assert.equal(match.date, "2027-12-12");
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1 }).reason, "penalties-required");
  assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 1, homePenalties: 4, awayPenalties: 5 }).ok, true);
  const places = getChileContinentalPlaces({
    leagueProgress, copaLigaProgress: cupProgress("chile-10", "chile-11"),
    copaChileProgress: cupProgress("chile-12", "chile-13"),
    playoffProgress: engine.getProgress(), teams
  });
  assert.deepEqual(places.places.copaLibertadores2028.clubs, ["chile-1","chile-2","chile-10","chile-12"]);
  assert.deepEqual(places.places.copaSulAmericana2028.clubs, ["chile-3","chile-4","chile-5","chile-6"]);
});

test("Chile usa o vice da Copa Chile quando o campeão já tem vaga na Libertadores", () => {
  const setup = getChilePlayoffSetup({
    leagueProgress, copaLigaProgress: cupProgress("chile-10", "chile-11"),
    copaChileProgress: cupProgress("chile-1", "chile-14"), teams
  });
  assert.deepEqual(setup.participants, ["chile-3","chile-14"]);
});
