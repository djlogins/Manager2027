import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [app, index, pkg, serviceWorker] = await Promise.all([
  readFile(new URL("../js/core/app.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8")
]);
const packageVersion = JSON.parse(pkg).version;

test("versão exibida pelo aplicativo acompanha a versão do pacote", () => {
  assert.ok(app.includes('const APP_VERSION = "' + packageVersion + '";'));
  assert.ok(index.includes('id="app-version">' + packageVersion + '<'));
});

test("arquivo principal recebe identificador de cache e service worker tem cache novo", () => {
  assert.match(index, /\.\/js\/core\/app\.js\?v=20261219-20/);
  assert.ok(serviceWorker.includes("`${CACHE_PREFIX}v60`"));
});
