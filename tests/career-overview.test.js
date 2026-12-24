import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
test("Visão Geral apresenta data, próximo jogo, resumo financeiro e agenda", () => {
  for (const label of ["DATA DE HOJE","PRÓXIMO JOGO","SALDO EM CAIXA","AGENDA DOS PRÓXIMOS SETE DIAS"]) assert.ok(source.includes(label), label);
});
test("avanço diário exige confirmação e permite cancelar sem alterar a carreira", () => {
  for (const marker of ["data-advance-day","data-time-confirm","data-time-cancel","advanceDay({ confirmed: true })"]) assert.ok(source.includes(marker), marker);
});
test("a interface impede pular partida programada para a data atual", () => {
  assert.ok(source.includes("pendingTodayMatches"));
  assert.ok(source.includes("DIA DE JOGO"));
  assert.ok(source.includes("coach-command-center"));
});

test("calendário da Visão Geral considera somente partidas do clube comandado", () => {
  assert.equal(source.split("getCareerSchedule(latest)").length - 1, 2);
  assert.ok(source.includes("match.home === career.clubId || match.away === career.clubId"));
  assert.match(source, /getNextMatch\(\)/);
  assert.match(source, /upcomingAgenda/);
});

test("Central do Treinador fica acima das áreas e usa apenas jogos do clube", () => {
  const dashboard = source.indexOf('<section class="career-dashboard-intro">');
  const central = source.indexOf('${centralCommandHtml}', dashboard);
  const menu = source.indexOf('<section class="career-menu-grid"', dashboard);
  assert.ok(dashboard >= 0 && central > dashboard && menu > central);
  assert.match(source, /const upcomingAgenda = season && careerDate \? allCareerMatches\.filter\(match => \(match\.home === currentCareer\.clubId \|\| match\.away === currentCareer\.clubId\)/);
  assert.ok(source.includes("const clubForm = clubId =>"));
  assert.ok(source.includes("const clubPosition = clubId =>"));
});
test("a Visão Geral deixa de concentrar o avanço do calendário", () => {
  const overviewStart = source.indexOf('${view === "career-area-overview" ?');
  const overviewEnd = source.indexOf('${view === "career-area-squad" ?', overviewStart);
  const overview = source.slice(overviewStart, overviewEnd);
  assert.doesNotMatch(overview, /data-advance-day/);
  assert.doesNotMatch(overview, /Jogue a partida de hoje/);
});

test("Central oferece simulação confirmada em dia de jogo e avanço até a próxima partida", () => {
  assert.ok(source.includes("data-central-simulate"));
  assert.ok(source.includes("data-confirm-central-sim"));
  assert.ok(source.includes("showSimulationLoading"));
  assert.ok(source.includes("showSimulationReport"));
  assert.ok(source.includes("data-advance-until-match"));
  assert.ok(source.includes("advanceUntilNextMatch({ confirmed: true })"));
});

test("posição na Central do Treinador não duplica a palavra Grupo", () => {
  assert.ok(source.includes('` • ${group.name}`'));
  assert.ok(!source.includes('` • Grupo ${group.name}`'));
});

test("Central do Treinador compara o GER médio dos 11 titulares dos dois clubes", () => {
  assert.ok(source.includes("clubStartingGer"));
  assert.ok(source.includes("homeStartingGer"));
  assert.ok(source.includes("awayStartingGer"));
  assert.equal(source.split("GER DOS 11 TITULARES").length - 1, 2);
  assert.ok(source.includes("Math.round(total / 11)"));
});
