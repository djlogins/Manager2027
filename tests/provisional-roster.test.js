import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { createProvisionalPlayerMarketState } from "../js/core/provisional-roster.js";

test("clube da Série A sem elenco cadastrado recebe 20 jogadores provisórios apenas na carreira", () => {
  const base = { version: 1, clubs: ["atletico-mg"], rosterClubIds: [], players: [] };
  const state = createProvisionalPlayerMarketState(base, "atletico-mg");
  const market = createPlayerMarketEngine([], state);
  const squad = market.getSelectablePlayers("atletico-mg");
  assert.equal(squad.length, 20);
  assert.equal(squad.filter(player => player.position === "GOL").length, 2);
  assert.equal(new Set(squad.map(player => player.id)).size, 20);
  assert.ok(squad.every(player => player.isProvisional === true));
  assert.equal(market.hasRoster("atletico-mg"), true);
  assert.equal(base.players.length, 0);
  assert.equal(base.rosterClubIds.length, 0);
});

test("clube que já possui elenco real não recebe jogadores provisórios", () => {
  const base = { version: 1, clubs: ["vasco"], rosterClubIds: ["vasco"], players: [] };
  assert.equal(createProvisionalPlayerMarketState(base, "vasco"), base);
});
