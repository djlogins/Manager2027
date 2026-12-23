import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const navigation = readFileSync(new URL("../js/modules/navigation/module.js", import.meta.url), "utf8");
const career = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
test("todas as áreas do Meu Elenco são reconhecidas pela navegação principal", () => {
  const routes = ["career-area-squad","career-area-squad-plantel","career-area-squad-contracts","career-area-squad-development","career-area-squad-training","career-area-squad-medical","career-area-squad-stats"];
  const pageTitles = navigation.match(/const PAGE_TITLES = \{([\s\S]*?)\n\};/)?.[1] ?? "";
  for (const route of routes) assert.match(pageTitles, new RegExp('"' + route + '"\\s*:'), "rota não registrada: " + route);
});
test("Meu Elenco abre uma central com seis áreas independentes", () => {
  for (const route of ["plantel","contracts","development","training","medical","stats"]) assert.match(career, new RegExp('data-route="career-area-squad-' + route + '"'));
  assert.match(career, /view === "career-area-squad" \? squadAreaMenu/);
  assert.match(career, /view === "career-area-squad-plantel" \? squadPanel/);
  assert.match(career, /view === "career-area-squad-contracts" \? contractsPanel/);
});
test("botão voltar da central de mensagens retorna ao painel da carreira", () => {
  assert.match(career, /data-route="\\$\\{view\\.startsWith\\("career-area-squad-"\\) \\? "career-area-squad" : "career-dashboard"\\}"/);
  assert.doesNotMatch(career, /view\.startsWith\("career-area-inbox"\) \? "career-area-inbox"/);
});
test("subáreas do elenco retornam à central Meu Elenco", () => {
  assert.match(career, /view\.startsWith\("career-area-squad-"\) \? "career-area-squad"/);
});
