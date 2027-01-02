import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative, sep } from "node:path";

const [app, index, pkg, serviceWorker, changelog] = await Promise.all([
  readFile(new URL("../js/core/app.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../CHANGELOG.md", import.meta.url), "utf8")
]);
const packageVersion = JSON.parse(pkg).version; // Conferência de versão e histórico da Etapa 74.
const jsRoot = fileURLToPath(new URL("../js/", import.meta.url));
async function collectRuntimeJavaScript(directory = jsRoot) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectRuntimeJavaScript(path);
    return entry.isFile() && entry.name.endsWith(".js") ? [path] : [];
  }));
  return nested.flat();
}

test("versão exibida pelo aplicativo acompanha a versão do pacote", () => {
  assert.ok(app.includes('const APP_VERSION = "' + packageVersion + '";'));
  assert.ok(index.includes('id="app-version">' + packageVersion + '<'));
});

test("interface do jogo não deve ser traduzida automaticamente pelo navegador", () => {
  assert.match(index, /<html lang="pt-BR" translate="no" class="notranslate">/);
  assert.match(index, /<meta name="google" content="notranslate">/);
  assert.match(index, /<body translate="no">/);
  assert.match(index, /id="app" class="main-content notranslate" translate="no"/);
});

test("HTML identifica os arquivos de entrada com a versão atual para evitar cache antigo", () => {
  assert.ok(index.includes("./css/global.css?v=" + packageVersion));
  assert.ok(index.includes("./js/core/app.js?v=" + packageVersion));
});

test("service worker usa um cache novo para esta versão", () => {
  assert.ok(serviceWorker.includes('const CACHE_NAME = `${CACHE_PREFIX}v392`;'));
});

test("service worker inclui todos os módulos usados pela carreira e pelo mercado", () => {
  const requiredRuntimeFiles = [
    "./js/ui/club-crest.js",
    "./js/data/spanish-crest-sources.js",
    "./js/core/career-finance.js",
    "./js/core/player-development.js",
    "./js/core/global-player-development.js",
    "./js/core/global-market-ai.js",
    "./js/core/manager-journey.js",
    "./js/core/career-contract-negotiations.js",
    "./js/core/career-market.js",
    "./js/core/club-finance.js",
    "./js/core/player-market-engine.js",
    "./js/core/team-strength.js",
    "./js/data/club-finance-profiles.js",
    "./js/data/fifa-competitions.js",
    "./js/core/global-calendar.js",
    "./js/core/supercopa-do-brasil-engine.js",
    "./js/core/conmebol-qualification.js",
    "./js/core/career-global-agenda.js",
    "./js/core/sergipano-engine.js",
    "./js/core/sul-mato-grossense-engine.js",
    "./js/core/tocantinense-engine.js",
    "./js/core/italian-leagues-engine.js",
    "./js/core/italian-season-transition.js",
    "./js/core/spanish-leagues-engine.js",
    "./js/core/spanish-season-transition.js",
    "./js/core/spanish-supercopa-engine.js",
    "./js/core/spanish-copa-del-rey-engine.js",
    "./js/core/german-dfb-pokal-engine.js",
    "./js/core/portugal-leagues-engine.js",
    "./js/core/portugal-promotion-playoff-engine.js",
    "./js/core/portugal-taca-de-portugal-engine.js",
    "./js/core/greece-engine.js",
    "./js/core/turkey-cup-engine.js",
    "./js/core/belgium-croky-cup-engine.js",
    "./js/data/belgium-2026-27.js",
    "./js/data/greece-2026-27.js",
    "./js/data/turkey-2026-27.js",
    "./js/data/andorra-2026-27.js",
    "./js/core/andorra-engine.js",
    "./js/data/azerbaijan-2026-27.js",
    "./js/core/azerbaijan-engine.js",
    "./js/data/belarus-2027.js",
    "./js/core/belarus-engine.js",
    "./js/data/bosnia-2026-27.js",
    "./js/core/bosnia-engine.js",
    "./js/data/bulgaria-2026-27.js",
    "./js/core/bulgaria-engine.js",
    "./js/data/kazakhstan-2027.js",
    "./js/core/kazakhstan-engine.js",
    "./assets/crests/bulgaria-arda.svg",
    "./assets/crests/bulgaria-botev-plovdiv.svg",
    "./assets/crests/bulgaria-botev-vratsa.svg",
    "./assets/crests/bulgaria-cherno-more.svg",
    "./assets/crests/bulgaria-cska-1948.svg",
    "./assets/crests/bulgaria-cska-sofia.svg",
    "./assets/crests/bulgaria-dunav-ruse.svg",
    "./assets/crests/bulgaria-levski-sofia.svg",
    "./assets/crests/bulgaria-lokomotiv-plovdiv.svg",
    "./assets/crests/bulgaria-lokomotiv-sofia.svg",
    "./assets/crests/bulgaria-ludogorets.svg",
    "./assets/crests/bulgaria-septemvri-sofia.svg",
    "./assets/crests/bulgaria-slavia-sofia.svg",
    "./assets/crests/bulgaria-spartak-varna.svg",
    "./assets/crests/bulgaria-beroe.svg",
    "./assets/crests/bulgaria-hebar.svg",
    "./js/core/portugal-season-transition.js",
    "./js/data/portugal-leagues-2026-27.js",
    "./js/data/spanish-leagues-2026-27.js",
    "./js/data/spanish-copa-del-rey-2026-27.js",
    "./js/data/german-dfb-pokal-2026-27.js",
    "./js/data/italian-leagues-2026-27.js",
    "./js/data/rosters/index.js",
    "./js/modules/career/finance-view.js",
    "./js/modules/career/market-view.js",
    "./js/modules/career/squad-view.js",
    "./js/modules/career/contracts-view.js"
  ];
  for (const file of requiredRuntimeFiles) assert.ok(serviceWorker.includes(file), "arquivo ausente do cache offline: " + file);
});

test("service worker inclui persistência da escalação e avaliador no shell", () => {
  assert.ok(serviceWorker.includes("./js/core/match-preparation-persistence.js"));
  assert.ok(serviceWorker.includes("./js/core/player-match-ratings.js"));
  for (const id of ["americano","bangu","boavista","botafogo-rj","flamengo","fluminense","madureira","nova-iguacu","portuguesa-rj","sampaio-correa-rj","vasco","volta-redonda","botafogo-sp","capivariano","corinthians","ferroviaria","guarani","juventus-sp","mirassol","noroeste","novorizontino","palmeiras","portuguesa-sp","primavera","red-bull-bragantino","santos","sao-bernardo","sao-paulo"]) assert.ok(serviceWorker.includes("./assets/crests/" + id + ".svg"));
});

test("histórico registra a versão atual", () => {
  assert.match(changelog, new RegExp("## \\[" + packageVersion.replaceAll(".", "\\.") + "\\]"));
});


test("service worker inclui todos os arquivos JavaScript do aplicativo no cache offline", async () => {
  const runtimeFiles = (await collectRuntimeJavaScript()).map(path => "./js/" + relative(jsRoot, path).split(sep).join("/"));
  for (const file of runtimeFiles) assert.ok(serviceWorker.includes(file), "arquivo ausente do cache offline: " + file);
});
