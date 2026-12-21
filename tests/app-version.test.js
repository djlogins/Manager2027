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
  assert.ok(serviceWorker.includes('const CACHE_NAME = `${CACHE_PREFIX}v98`;'));
});

test("service worker inclui persistência da escalação e avaliador no shell", () => {
  assert.ok(serviceWorker.includes("./js/core/match-preparation-persistence.js"));
  assert.ok(serviceWorker.includes("./js/core/player-match-ratings.js"));
});

test("histórico registra a versão atual", () => {
  assert.match(changelog, new RegExp("## \\[" + packageVersion.replaceAll(".", "\\.") + "\\]"));
});
