import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const routes = ["overview","squad","tactics","training","calendar","competitions","rankings","market","finance","staff","scouting","youth","club","board","inbox"];

test("painel apresenta as 15 áreas de gerenciamento", () => {
  const start = source.indexOf('<section class="career-menu-grid"');
  const end = source.indexOf("</section>", start);
  const menu = source.slice(start, end);
  const cards = [...menu.matchAll(/data-route="career-area-([a-z-]+)"/g)].map(match => match[1]);
  assert.equal(cards.length, 15);
  assert.deepEqual(cards, routes);
});

test("configurações fica separada das 15 áreas principais", () => {
  const start = source.indexOf('<section class="career-menu-grid"');
  const end = source.indexOf("</section>", start);
  const menu = source.slice(start, end);
  const settingsStart = source.indexOf('<section class="career-settings-entry"');
  const settingsEnd = source.indexOf("</section>", settingsStart);
  const settings = source.slice(settingsStart, settingsEnd);
  assert.doesNotMatch(menu, /career-area-settings/);
  assert.match(settings, /data-route="career-area-settings"/);
});

test("as 15 opções têm rotas cadastradas na navegação", () => {
  const navigation = readFileSync(new URL("../js/modules/navigation/module.js", import.meta.url), "utf8");
  for (const route of [...routes, "settings"]) assert.match(navigation, new RegExp('"career-area-' + route + '"'));
});
