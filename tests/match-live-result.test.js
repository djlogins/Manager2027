import test from "node:test";
import assert from "node:assert/strict";
import { createLiveMatchResult } from "../js/core/match-live-result.js";

test("converte apenas partidas encerradas em resultado oficial", () => {
  assert.equal(createLiveMatchResult({ status: "playing" }), null);
  assert.equal(createLiveMatchResult({ status: "halftime" }), null);
  const result = createLiveMatchResult({
    status: "finished",
    score: { home: 2, away: 1 },
    stats: {
      home: { shots: 8, shotsOnTarget: 4, goals: 2, passes: 90, tackles: 12, fouls: 7, yellowCards: 1, redCards: 0 },
      away: { shots: 5, shotsOnTarget: 2, goals: 1, passes: 70, tackles: 10, fouls: 9, yellowCards: 2, redCards: 1 }
    },
    events: [{ minute: 12, type: "goal", playerName: "Atacante", description: "Gol" }, { minute: 70, type: "red-card", playerName: "Defensor", description: "Expulso" }]
  });
  assert.equal(result.homeGoals, 2);
  assert.equal(result.awayGoals, 1);
  assert.equal(result.homeYellowCards, 1);
  assert.equal(result.awayYellowCards, 2);
  assert.equal(result.awayRedCards, 1);
  assert.equal(result.simulation.duration, 90);
  assert.equal(result.simulation.events.length, 2);
  assert.equal(result.simulation.stats.homeShots, 8);
  assert.equal(result.simulation.stats.awayRedCards, 1);
});
