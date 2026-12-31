import test from "node:test";
import assert from "node:assert/strict";
import { footballContinents } from "../js/data/football-geography.js";

test("Copa Sul-Sudeste não aparece mais no catálogo geográfico", () => {
  const brazil = footballContinents.find(continent => continent.id === "south-america")
    ?.countries.find(country => country.id === "brazil");
  assert.ok(brazil);
  assert.equal(brazil.competitions.some(item => item.id === "copa-sul-sudeste-2027"), false);
});
