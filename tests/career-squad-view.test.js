import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderCareerSquadPanel, renderCareerSquadProfile } from "../js/modules/career/squad-view.js";

const view = readFileSync(new URL("../js/modules/career/squad-view.js", import.meta.url), "utf8");
const career = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/core/app.js", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const sw = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");

test("Meu Elenco usa o elenco da carreira ativa e separa os setores", () => {
  assert.match(view, /engine\.getClubRoster\(career\.clubId\)/);
  for (const label of ["GOLEIROS","DEFESA","MEIO-CAMPO","ATAQUE"]) assert.match(view, new RegExp(label));
  assert.match(career, /view === "career-area-squad-plantel" \? squadPanel/);
});

test("Meu Elenco oferece busca, filtros e ficha individual", () => {
  assert.match(view, /data-squad-filter/);
  assert.match(view, /type="search"/);
  assert.match(view, /renderCareerSquadProfile/);
  assert.match(career, /data-squad-player-id/);
});

test("versão 0.50.0 e cache do aplicativo estão sincronizados", () => {
  assert.equal(pkg.version, "0.50.0");
  assert.match(html, /0\.50\.0/);
  assert.match(app, /0\.50\.0/);
  assert.match(sw, /CACHE_PREFIX.*v113/);
  assert.match(sw, /squad-view\.js/);
});

test("renderiza o elenco da carreira com dados reais do motor sem inventar campos", () => {
  const roster = [
    { id:"gk-1", name:"Goleiro Teste", position:"GOL", age:25, shirtNumber:1, overall:70, potential:75, squadCategory:"professional", contractStatus:"confirmed", rosterRole:"current", movementType:"none", attributes:{diving:70,handling:70,kicking:70,reflexes:70,speed:70,positioning:70} },
    { id:"fw-1", name:"Atacante Base", position:"ATA", age:18, shirtNumber:null, overall:64, potential:82, squadCategory:"sub20", contractStatus:"youth", rosterRole:"current", movementType:"none", attributes:null }
  ];
  const html = renderCareerSquadPanel({ career:{clubId:"vasco"}, engine:{getClubRoster:()=>roster,getSelectablePlayers:()=>roster}, getClubName:()=> "Vasco" });
  assert.match(html, /GOLEIROS/);
  assert.match(html, /DEFESA|ATAQUE/);
  assert.match(html, /Goleiro Teste/);
  assert.match(html, /Atacante Base/);
  assert.match(html, /data-squad-category="sub20"/);
  assert.match(html, /class="club-crest/);
  const profile=renderCareerSquadProfile(roster[0],"Vasco");
  assert.match(profile,/FICHA DO JOGADOR/);
  assert.match(profile,/Defesas/);
});
