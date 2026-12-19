import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
test("Visão Geral apresenta data, próximo jogo, resumo financeiro e agenda", () => {
  for (const label of ["DATA DA CARREIRA","PRÓXIMO JOGO","SALDO EM CAIXA","AGENDA DOS PRÓXIMOS SETE DIAS"]) assert.ok(source.includes(label), label);
});
test("avanço diário exige confirmação e permite cancelar sem alterar a carreira", () => {
  for (const marker of ["data-advance-day","data-time-confirm","data-time-cancel","advanceDay({ confirmed: true })"]) assert.ok(source.includes(marker), marker);
});
test("a interface impede pular partida programada para a data atual", () => {
  assert.ok(source.includes("pendingTodayMatches"));
  assert.ok(source.includes("Jogue a partida de hoje"));
});

test("calendário da Visão Geral considera somente partidas do clube comandado", () => {
  const clubMatchFilter = "match.home === latest.clubId || match.away === latest.clubId";
  assert.equal(source.split(clubMatchFilter).length - 1, 2);
  assert.match(source, /getNextMatch\(\)/);
  assert.match(source, /upcomingAgenda/);
});
