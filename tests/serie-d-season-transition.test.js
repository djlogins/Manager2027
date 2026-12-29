import test from "node:test";
import assert from "node:assert/strict";
import { createSerieDSeasonEngine } from "../js/core/serie-d-engine.js";

const clubs = Array.from({ length: 96 }, (_, index) => ({
  id: "serie-d-next-" + String(index + 1).padStart(3, "0"),
  name: "Clube Série D " + String(index + 1).padStart(3, "0"),
  state: ["RJ", "SP", "MG", "PR", "RS", "BA", "CE", "GO"][index % 8]
}));

test("Série D aceita os participantes calculados para uma nova temporada e mantém 16 grupos de seis", () => {
  const engine = createSerieDSeasonEngine({ seasonYear: 2028, clubs });
  const groups = engine.getGroups();
  assert.equal(groups.length, 16);
  assert.ok(groups.every(group => group.clubIds.length === 6));
  assert.equal(new Set(groups.flatMap(group => group.clubIds)).size, 96);
  assert.equal(engine.getFixtures().length, 480);
  assert.equal(engine.getRules().participants, 96);
});

test("Série D não aceita uma lista dinâmica com quantidade incorreta ou duplicidades", () => {
  assert.throws(() => createSerieDSeasonEngine({ seasonYear: 2028, clubs: clubs.slice(0, 90) }), /96 clubes/);
  assert.throws(() => createSerieDSeasonEngine({ seasonYear: 2028, clubs: [...clubs.slice(0, 95), clubs[0]] }), /96 clubes/);
});
