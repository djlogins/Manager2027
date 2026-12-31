import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createCareerRankingsState, recordCareerRankingSeason, getCareerCbfPoints, getCareerConmebolPoints } from "../js/core/club-rankings-engine.js";

test("cada carreira começa com um estado independente de rankings", () => {
  const first = createCareerRankingsState();
  const second = createCareerRankingsState();
  first.cbf.push({ clubId: "clube-a", points: 100 });
  assert.equal(second.cbf.length, 0);
  assert.equal(first.baselineYear, 2027);
  assert.equal(second.baselineYear, 2027);
});

test("estado de rankings preserva fotografia inicial e registra temporada sem alterar save anterior", () => {
  const original = createCareerRankingsState({
    cbf: [{ clubId: "clube-a", points: 500 }],
    conmebol: [{ clubId: "clube-a", total: 250 }]
  });
  const result = recordCareerRankingSeason(original, {
    year: 2027,
    cbfRecords: [{ clubId: "clube-a", points: 20 }],
    conmebolRecords: [{ clubId: "clube-a", points: 100 }]
  });
  assert.equal(result.ok, true);
  assert.equal(original.cbfSeasonRecords.length, 0);
  assert.equal(getCareerCbfPoints(result.state, "clube-a", 2027), 600);
  assert.equal(getCareerConmebolPoints(result.state, "clube-a", 2027), 350);
});

test("criação e migração de carreira inicializam estado próprio de rankings", async () => {
  const source = await readFile(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
  assert.match(source, /rankingsState: createCareerRankingsState\(OFFICIAL_2027_RANKING_BASE\)/);
  assert.match(source, /cbf: Array\.isArray\(previousRankings\.cbf\)/);
  assert.match(source, /conmebol: Array\.isArray\(previousRankings\.conmebol\)/);
  assert.match(source, /if \(!savedCareer\.rankingsState/);
  assert.match(source, /storage\.save\(\{\s*\.\.\.savedCareer,\s*rankingsState:/);
});
