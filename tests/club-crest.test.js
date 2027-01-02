import test from "node:test";
import assert from "node:assert/strict";
import { renderClubCrest } from "../js/ui/club-crest.js";

test("os 12 escudos cariocas são renderizados como imagens oficiais sem moldura no HTML", () => {
  for (const id of ["americano","bangu","boavista","botafogo-rj","flamengo","fluminense","madureira","nova-iguacu","portuguesa-rj","sampaio-correa-rj","vasco","volta-redonda"]) {
    const html = renderClubCrest(id, { className: "coach-team-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
    assert.doesNotMatch(html, /background|clip-path|border-radius/);
  }
});

test("os 16 escudos paulistas também usam o componente central sem moldura", () => {
  for (const id of ["botafogo-sp","capivariano","corinthians","ferroviaria","guarani","juventus-sp","mirassol","noroeste","novorizontino","palmeiras","portuguesa-sp","primavera","red-bull-bragantino","santos","sao-bernardo","sao-paulo"]) {
    const html = renderClubCrest(id, { className: "match-prep-club-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
    assert.doesNotMatch(html, /background|clip-path|border-radius/);
  }
});

test("clube sem escudo mantém fallback tipográfico acessível", () => {
  const html = renderClubCrest("clube-sem-escudo");
  assert.match(html, /role="img"/);
  assert.match(html, /aria-label="Escudo de clube-sem-escudo"/);
  assert.match(html, /<span aria-hidden="true">CS<\/span>/);
  const underscoreHtml = renderClubCrest("clube_sem_escudo");
  assert.match(underscoreHtml, /<span aria-hidden="true">CS<\/span>/);
});


test("os 10 escudos do Brasileirão Série A 2027 usam o componente central sem moldura", () => {
  for (const id of ["athletico-pr","atletico-mg","bahia","coritiba","cruzeiro","fortaleza","gremio","juventude","vila-nova","vitoria"]) {
    const html = renderClubCrest(id, { className: "match-prep-club-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
    assert.doesNotMatch(html, /background|clip-path|border-radius/);
  }
});

test("escudos do Baianão usam o componente central apenas quando há arquivo local", () => {
  for (const id of ["bahia","jacuipense","jequie","juazeirense","porto-ba","vitoria"]) {
    const html = renderClubCrest(id, { className: "match-prep-club-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
  }
  for (const id of ["feira-forte","fluminense-de-feira","galicia","ssa"]) {
    const html = renderClubCrest(id);
    assert.match(html, /role="img"/);
  }
});

test("Barezão reutiliza os quatro escudos locais existentes e mantém fallback nos demais", () => {
  for (const id of ["amazonas","nacional-am","manauara","manaus"]) {
    const html = renderClubCrest(id, { className: "match-prep-club-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
  }
  for (const id of ["princesa-solimoes","rpe-parintins","itacoatiara","fast-clube"]) {
    const html = renderClubCrest(id);
    assert.match(html, /role="img"/);
  }
});


test("Acreanão mantém fallback nos clubes sem arquivo local confirmado", () => {
  for (const id of ["santa-cruz-ac","rio-branco-ac","galvez","humaita","independencia-ac","adesg","atletico-acreano","placido-de-castro"]) {
    const html = renderClubCrest(id);
    assert.match(html, /role="img"/);
  }
});

 
test("Cearense reutiliza escudos locais e mantém fallback nos três clubes sem arquivo confirmado", () => {
  for (const id of ["ceara","fortaleza","ferroviario-ce","floresta","iguatu","maracana"]) {
    const html = renderClubCrest(id, { className: "match-prep-club-crest" });
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.ok(html.includes('assets/crests/' + id + '.svg'));
  }
  for (const id of ["icasa","itapipoca","maranguape"]) assert.match(renderClubCrest(id), /role="img"/);
});

test("os 16 escudos bósnios são resolvidos pelo catálogo global e renderizados como imagens", () => {
  for (const id of ["ba-borac-banja-luka","ba-bsk-banja-luka","ba-celik-zenica","ba-radnik-bijeljina","ba-sarajevo","ba-sloga-doboj","ba-siroki-brijeg","ba-velez-mostar","ba-zeljeznicar-sarajevo","ba-zrinjski-mostar","ba-gosk-gabela","ba-igman-konjic","ba-kozara-gradiska","ba-leotar-trebinje","ba-zvijezda-09","ba-posusje"]) {
    const html = renderClubCrest(id);
    assert.ok(html.includes('data-club-id="' + id + '"'));
    assert.match(html, /<img src="https:\/\/escudosfc\.com\.br\/images\//);
  }
});
