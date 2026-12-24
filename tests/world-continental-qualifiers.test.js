import test from "node:test";
import assert from "node:assert/strict";
import { fifaAssociations } from "../js/data/fifa-associations.js";
import { worldContinentalPathways, getContinentalPathwaysForAssociation, getContinentalPathwaysByConfederation } from "../js/data/world-continental-qualifiers.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";

test("primeiro bloco da Etapa 26 contém as 54 associações FIFA da CAF", () => {
  const cafIds = new Set(fifaAssociations.filter(item => item.confederation === "CAF").map(item => item.id));
  const pathways = getContinentalPathwaysByConfederation("CAF");
  assert.equal(cafIds.size, 54);
  assert.equal(pathways.length, 54);
  assert.ok(pathways.every(item => cafIds.has(item.associationId)));
  assert.equal(new Set(pathways.map(item => item.associationId)).size, 54);
});

test("caminhos CAF são referências planejadas e não liberam carreira jogável", () => {
  for (const item of getContinentalPathwaysByConfederation("CAF")) {
    assert.equal(item.status, "planned");
    assert.equal(item.type, "league");
    assert.equal(item.continentalCompetition, "CAF Champions League");
    assert.equal(item.qualificationPath, "national-champion");
    assert.deepEqual(getContinentalPathwaysForAssociation(item.associationId).map(row => row.id), [item.id]);
    assert.deepEqual(getPlayableCompetitionsForCountry(item.associationId), []);
  }
});

test("Brasil e competições já jogáveis permanecem inalterados", () => {
  assert.deepEqual(getPlayableCompetitionsForCountry("brazil").map(item => item.id), [
    "brasileirao-serie-a-2027", "carioca-2027", "paulista-a1-2027"
  ]);
});

test("catálogo não contém associações repetidas ou registros sem fonte", () => {
  assert.equal(new Set(worldContinentalPathways.map(item => item.id)).size, worldContinentalPathways.length);
  assert.ok(worldContinentalPathways.every(item => item.source && item.reference));
});
