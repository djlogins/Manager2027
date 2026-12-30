import test from "node:test";
import assert from "node:assert/strict";
import {
  footballContinents,
  getCountriesForContinent,
  getCountryById,
  getCompetitionsForCountry
} from "../js/data/football-geography.js";

test("os sete continentes estão em ordem alfabética", () => {
  assert.deepEqual(
    footballContinents.map(item => item.name),
    ["África", "América Central", "América do Norte", "América do Sul", "Ásia", "Europa", "Oceania"]
  );
});

test("os países estão organizados por continente e em ordem alfabética", () => {
  for (const continent of footballContinents) {
    const names = getCountriesForContinent(continent.id).map(item => item.name);
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "pt-BR")));
  }
  assert.equal(getCountryById("brazil")?.name, "Brasil");
  assert.equal(getCountryById("chile")?.name, "Chile");
  assert.equal(getCountryById("not-a-country"), null);
});

test("Brasil apresenta competições ativas e planejadas sem confundi-las", () => {
  const competitions = getCompetitionsForCountry("brazil");
  assert.ok(competitions.some(item => item.id === "carioca-2027" && item.status === "available"));
  const chile = getCompetitionsForCountry("chile");
  assert.ok(chile.some(item => item.id === "chile-primera-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "paulista-a1-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "amapaense-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "catarinense-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "goiano-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "mineiro-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "paraibano-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "paranaense-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "paraense-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "brasileirao-serie-a-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "brasileirao-serie-b-2027" && item.status === "available"));
  assert.ok(competitions.some(item => item.id === "copa-do-brasil-2027" && item.status === "available"));
});

test("países do catálogo mundial já têm sua competição principal planejada", () => {
  for (const continent of footballContinents) {
    for (const country of continent.countries) {
      assert.ok(country.competitions.length > 0, `Sem competição catalogada: ${country.name}`);
    }
  }
});
