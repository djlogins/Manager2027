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

test("clube sem escudo mantém fallback tipográfico acessível", () => {
  const html = renderClubCrest("clube-sem-escudo");
  assert.match(html, /role="img"/);
  assert.match(html, /aria-label="Escudo de clube-sem-escudo"/);
  assert.match(html, /<span aria-hidden="true">CS<\/span>/);
});
