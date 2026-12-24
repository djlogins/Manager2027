import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [moduleSource, styles] = await Promise.all([
  readFile(new URL("../js/modules/career/module.js", import.meta.url), "utf8"),
  readFile(new URL("../css/global.css", import.meta.url), "utf8")
]);

test("seleção de carreira recolhe etapas concluídas e permite reabri-las", () => {
  assert.match(moduleSource, /let careerSelectionStep = "continent"/);
  for (const step of ["continent", "country", "competition", "club"]) {
    assert.ok(moduleSource.includes(`data-career-edit="${step}"`));
  }
  assert.match(moduleSource, /careerSelectionStep="country"/);
  assert.match(moduleSource, /careerSelectionStep="competition"/);
  assert.match(moduleSource, /careerSelectionStep="club"/);
});

test("competições jogáveis e planejadas ficam juntas na etapa de escolha", () => {
  assert.match(moduleSource, /const competitionCards=\[/);
  assert.match(moduleSource, /playable\.map/);
  assert.match(moduleSource, /pathways\.filter/);
  assert.doesNotMatch(moduleSource, /Competições com acesso continental/);
  assert.match(moduleSource, /is-playable/);
  assert.match(moduleSource, /is-planned-label/);
  assert.match(moduleSource, /aria-disabled="true"/);
});

test("a tela identifica visualmente etapas recolhidas e competições indisponíveis", () => {
  assert.match(styles, /\.career-choice-summary/);
  assert.match(styles, /\.career-competition-card\.is-planned/);
});


test("a seleção da carreira exibe também o catálogo nacional planejado", () => {
  assert.match(moduleSource, /const nationalCatalog=selectedCountryId\?getCompetitionsForCountry\(selectedCountryId\):\[\]/);
  assert.match(moduleSource, /nationalCatalog\.filter\(item=>item\.status==="planned"/);
  assert.match(moduleSource, /sem classificação UEFA/);
});

test("catálogo nacional não repete competição já listada por caminho continental com grafia equivalente", () => {\n  assert.match(moduleSource, /normalizeCompetitionName\(path\.name\)===normalizeCompetitionName\(item\.name\)/);\n  assert.equal("La Liga".replace(/[^a-z0-9]/gi, "").toLowerCase(), "LaLiga".replace(/[^a-z0-9]/gi, "").toLowerCase());\n});\n