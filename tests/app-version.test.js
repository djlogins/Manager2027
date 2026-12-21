import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [app, index, pkg, serviceWorker, changelog] = await Promise.all([
  readFile(new URL("../js/core/app.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../CHANGELOG.md", import.meta.url), "utf8")
]);
const packageVersion = JSON.parse(pkg).version;

test("versão exibida pelo aplicativo acompanha a versão do pacote", () => {
  assert.ok(app.includes('const APP_VERSION = "' + packageVersion + '";'));
  assert.ok(index.includes('id="app-version">' + packageVersion + '<'));
});

test("HTML identifica os arquivos de entrada com a versão atual para evitar cache antigo", () => {
  assert.ok(index.includes("./css/global.css?v=" + packageVersion));
  assert.ok(index.includes("./js/core/app.js?v=" + packageVersion));
});

test("service worker usa um cache novo para esta versão", () => {
  assert.ok(serviceWorker.includes('const CACHE_NAME = `${CACHE_PREFIX}v100`;'));
});

test("service worker inclui todos os módulos usados pela carreira e pelo mercado", () => {
  const requiredRuntimeFiles = [
    "./js/core/career-finance.js",
    "./js/core/career-market.js",
    "./js/core/club-finance.js",
    "./js/core/player-market-engine.js",
    "./js/core/team-strength.js",
    "./js/data/club-finance-profiles.js",
    "./js/data/rosters/index.js",
    "./js/modules/career/finance-view.js",
    "./js/modules/career/market-view.js"
  ];
  for (const file of requiredRuntimeFiles) assert.ok(serviceWorker.includes(file), "arquivo ausente do cache offline: " + file);
});

test("service worker inclui persistência da escalação e avaliador no shell", () => {
  assert.ok(serviceWorker.includes("./js/core/match-preparation-persistence.js"));
  assert.ok(serviceWorker.includes("./js/core/player-match-ratings.js"));
});

test("histórico registra a versão atual", () => {
  assert.match(changelog, new RegExp("## \\[" + packageVersion.replaceAll(".", "\\.") + "\\]"));
});
