import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const view = readFileSync(new URL("../js/modules/career/squad-view.js", import.meta.url), "utf8");
const career = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/core/app.js", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const sw = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");

test("Meu Elenco usa o elenco da carreira ativa e separa os setores", () => {
  assert.match(view, /engine\.getClubRoster\(career\.clubId\)/);
  for (const label of ["GOLEIROS","DEFESA","MEIO-CAMPO","ATAQUE"]) assert.match(view, new RegExp(label));
  assert.match(career, /view === "career-area-squad" \? squadPanel/);
});

test("Meu Elenco oferece busca, filtros e ficha individual", () => {
  assert.match(view, /data-squad-filter/);
  assert.match(view, /type="search"/);
  assert.match(view, /renderCareerSquadProfile/);
  assert.match(career, /data-squad-player-id/);
});

test("versão 0.48.0 e cache do aplicativo estão sincronizados", () => {
  assert.equal(pkg.version, "0.48.0");
  assert.match(html, /0\.48\.0/);
  assert.match(app, /0\.48\.0/);
  assert.match(sw, /manager2027-shell-v111/);
  assert.match(sw, /squad-view\.js/);
});
