import test from "node:test";
import assert from "node:assert/strict";
import { fifaAssociations, fifaConfederations, getFifaAssociationById, getFifaAssociationsByConfederation, getFifaAssociationFlag } from "../js/data/fifa-associations.js";
import { getPlayableCompetitionsForCountry, isValidCareerSelection } from "../js/core/career-selection.js";

test("catálogo FIFA contém exatamente 211 associações únicas", () => {
  assert.equal(fifaAssociations.length, 211);
  assert.equal(new Set(fifaAssociations.map(item => item.fifaCode)).size, 211);
  assert.equal(new Set(fifaAssociations.map(item => item.id)).size, 211);
  assert.ok(fifaAssociations.every(item => item.fifaCode && item.flagCode && item.flag !== "🏳️"));
});

test("totais por confederação correspondem à distribuição oficial", () => {
  const expected = { CAF: 54, CONCACAF: 35, CONMEBOL: 10, AFC: 46, UEFA: 55, OFC: 11 };
  assert.equal(fifaConfederations.length, 6);
  for (const [id, count] of Object.entries(expected)) {
    assert.equal(getFifaAssociationsByConfederation(id).length, count, id);
    assert.equal(fifaConfederations.find(item => item.id === id)?.count, count);
  }
});

test("filiação respeita confederação oficial, não apenas geografia", () => {
  assert.equal(getFifaAssociationById("australia")?.confederation, "AFC");
  assert.equal(getFifaAssociationById("kazakhstan")?.confederation, "UEFA");
  assert.equal(getFifaAssociationById("guyana")?.confederation, "CONCACAF");
  assert.equal(getFifaAssociationById("tahiti")?.confederation, "OFC");
});

test("associações já presentes no catálogo antigo mantêm seus identificadores", () => {
  for (const id of ["argentina", "brazil", "united-states", "south-korea", "new-zealand", "uae", "turkey"]) {
    assert.ok(getFifaAssociationById(id), "identificador legado ausente: " + id);
  }
});

test("cada associação possui código FIFA, nome e confederação válidos", () => {
  for (const item of fifaAssociations) {
    assert.match(item.fifaCode, /^[A-Z]{3}$/);
    assert.ok(item.name.length > 1);
    assert.ok(item.displayName.length > 1);
    assert.ok(fifaConfederations.some(confed => confed.id === item.confederation));
  }
});

test("bandeiras estão disponíveis para as 211 associações", () => {
  for (const item of fifaAssociations) {
    assert.ok(getFifaAssociationFlag(item.id).length > 0);
    assert.notEqual(getFifaAssociationFlag(item.id), "🏳️", item.name);
  }
});

test("a expansão do catálogo preserva a carreira brasileira já jogável", () => {
  assert.ok(getPlayableCompetitionsForCountry("brazil").some(item => item.id === "carioca-2027"));
  assert.equal(isValidCareerSelection({
    continentId: "south-america",
    countryId: "brazil",
    competitionId: "carioca-2027",
    clubId: "vasco"
  }), true);
});

test("países cadastrados sem competição jogável não liberam nova carreira", () => {
  assert.deepEqual(getPlayableCompetitionsForCountry("australia"), []);
  assert.deepEqual(getPlayableCompetitionsForCountry("japan"), []);
});
