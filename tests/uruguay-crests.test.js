import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { clubs } from "../js/data/clubs.js";

const uruguayClubs = clubs.filter(club => club.countryId === "uruguay");
const linkedClubs = uruguayClubs.filter(club => club.crest);
const serviceWorker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");

test("clubes uruguaios com escudo local possuem arquivo SVG válido", async () => {
  assert.equal(linkedClubs.length, 25);
  for (const club of linkedClubs) {
    const path = new URL("../" + club.crest, import.meta.url);
    const svg = await readFile(path, "utf8");
    assert.match(svg, /<svg[\\s>]/i, club.id + " deve conter SVG");
    assert.doesNotMatch(svg, /<script\\b|<foreignObject\\b|(?:href|xlink:href)\\s*=\\s*["']https?:/i, club.id + " não pode carregar conteúdo externo");
    assert.ok(serviceWorker.includes("./" + club.crest), club.id + " deve estar no cache offline");
  }
});

test("os escudos uruguaios estão vinculados aos clubes corretos", () => {
  const expected = [
    "penarol","nacional-uru","liverpool-uru","albion-uru","central-espanol",
    "juventud-las-piedras","boston-river","colon-uru","montevideo-city-torque",
    "racing-uru","wanderers-uru","defensor-sporting","cerro-uru","plaza-colonia",
    "rentistas","cerro-largo","danubio","progreso-uru","atenas-san-carlos",
    "cerrito","fenix-uru","oriental-la-paz","river-plate-uru","rampla-juniors",
    "deportivo-maldonado"
  ];
  assert.deepEqual(linkedClubs.map(club => club.id).sort(), expected.sort());
});
