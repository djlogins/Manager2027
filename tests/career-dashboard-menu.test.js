import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const routes = ["overview","squad","tactics","training","calendar","competitions","market","finance","staff","scouting","youth","club","board","inbox"];

test("painel apresenta as 14 áreas de gerenciamento", () => {
  const menu = source.match(/<section class="career-menu-grid"[\\s\\S]*?<\\/section>/)?.[0] ?? "";
  const cards = [...menu.matchAll(/data-route="career-area-([a-z-]+)"/g)].map(match => match[1]);
  assert.equal(cards.length, 14);
  assert.deepEqual(cards, routes);
});

test("configurações fica separada das 14 áreas principais", () => {
  const menu = source.match(/<section class="career-menu-grid"[\\s\\S]*?<\\/section>/)?.[0] ?? "";
  const settings = source.match(/<section class="career-settings-entry"[\\s\\S]*?<\\/section>/)?.[0] ?? "";
  assert.doesNotMatch(menu, /career-area-settings/);
  assert.match(settings, /data-route="career-area-settings"/);
});

test("as 15 opções têm rotas cadastradas na navegação", () => {
  const navigation = readFileSync(new URL("../js/modules/navigation/module.js", import.meta.url), "utf8");
  for (const route of [...routes, "settings"]) assert.match(navigation, new RegExp('"career-area-' + route + '"'));
});
