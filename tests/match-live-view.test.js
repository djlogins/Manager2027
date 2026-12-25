import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createLiveMatch } from "../js/core/match-live-engine.js";
import { renderLiveMatchScreen } from "../js/modules/career/match-live-view.js";

const positions = ["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD"];
function squad(prefix) {
  return positions.map((position, index) => ({ id: prefix + "-" + index, name: prefix + " Atleta " + index, position, overall: 70, shirtNumber: index + 1 }));
}
test("tela ao vivo exibe campo, 22 jogadores, relógio e equipes", () => {
  const match = { id: "live-view-test", date: "2027-01-10", round: 1 };
  const engine = createLiveMatch({
    match,
    homeTeam: { id: "home", name: "Mandante", players: squad("h") },
    awayTeam: { id: "away", name: "Visitante", players: squad("a") }
  });
  const html = renderLiveMatchScreen({ match, competitionName: "Carioca 2027", homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  assert.match(html, /JOGO AO VIVO/);
  assert.match(html, /Carioca 2027/);
  assert.match(html, /data-live-clock/);
  assert.match(html, /DESEMPENHO FÍSICO/);
  assert.equal((html.match(/data-live-stamina-row=/g) ?? []).length, 11);
  assert.match(html, /data-live-stamina-fill=/);
  assert.match(html, /data-live-ball/);
  assert.equal((html.match(/data-live-player=/g) ?? []).length, 22);
  assert.ok(!html.includes("M500 12V628"), "linha central longitudinal removida conforme solicitado");
  assert.match(html, /live-ball-base/);
  assert.match(html, /live-ball-mark/);
  assert.match(html, /data-live-ball transform="translate\(/);
});
test("nomes de clubes são escapados na tela ao vivo", () => {
  const match = { id: "live-view-escape" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "<script>" }, awayClub: { name: "Visitante" }, engine });
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(!html.includes("<strong><script></strong>"));
});

test("placar ao vivo começa com zero a zero e é ligado ao estado da partida", () => {
  const match = { id: "live-score-test" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, engine });
  assert.match(html, /data-live-score>0 x 0</);
});

test("tela de substituições usa botão e janela modal com energia de titulares e reservas", () => {
  const match = { id: "live-sub-modal" };
  const players = [...squad("h"), { id: "h-reserve", name: "Reserva", position: "ATA", overall: 70 }];
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  assert.match(html, /data-live-sub-open/);
  assert.match(html, /data-live-sub-modal/);
  assert.match(html, /data-live-roster-starters/);
  assert.match(html, /data-live-roster-bench/);
  assert.match(html, /data-live-roster-player/);
  assert.match(html, /OVER/);
  assert.match(html, /ENERGIA/);
  assert.match(html, /NOTA/);
  assert.match(html, /data-live-rating=/);
  assert.match(html, /EM CAMPO/);
  assert.match(html, /NO BANCO/);
});

test("tela ao vivo apresenta o menu do intervalo, estatísticas e formação ajustável", () => {
  const match = { id: "halftime-view-test" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  assert.match(html, /data-live-halftime-modal/);
  assert.match(html, /data-live-second-half/);
  assert.match(html, /data-live-halftime-stats/);
  assert.match(html, /data-live-stat="home\.shots"/);
  assert.match(html, /data-live-formation/);
});

test("painel de pausa reutiliza o menu do intervalo e oferece retomar partida", () => {
  const match = { id: "pause-menu-view" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  assert.match(html, /data-live-resume/);
  assert.match(html, /data-live-menu-title/);
  assert.match(html, /data-live-menu-description/);
  assert.match(html, /data-live-second-half/);
});

test("entrada automática no intervalo configura imediatamente o botão de iniciar segundo tempo", async () => {
  const source = await readFile(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");
  assert.match(source, /state\.status === "halftime" && halftimeModal\.hidden[^\n]*showHalftimeMenu\(\)/);
});

test("relógio oferece três velocidades e notificações para acontecimentos decisivos", async () => {
  const match = { id: "live-speed-alerts" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  for (const speed of ["slow", "normal", "fast"]) assert.match(html, new RegExp('data-live-speed="' + speed + '"'));
  assert.match(html, /data-live-pitch-alert/);
  const source = await readFile(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");
  assert.match(source, /engine\.advance\(delta \* speedMultipliers\[matchSpeed\]\)/);
  for (const type of ["goal", "post", "yellow-card", "red-card", "penalty", "penalty-goal", "penalty-missed", "substitution", "free-kick", "corner"]) assert.ok(source.includes(type));
});

test("tela informa que substituições em jogo aguardam paralisação oficial",async()=>{
 const source=await readFile(new URL("../js/modules/career/match-live-view.js",import.meta.url),"utf8");
 assert.match(source,/engine\.queueSubstitution/);assert.match(source,/próxima paralisação oficial/);assert.match(source,/substitutionWindowsUsed/);
});


test("escalação projetada antecipa titulares e reservas enquanto a troca aguarda a paralisação", async () => {
  const source = await readFile(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");
  assert.match(source, /const projectedStarters = team\.players\.map/);
  assert.match(source, /const projectedBench = team\.bench\.filter/);
  assert.match(source, /TROCA PENDENTE/);
  assert.match(source, /pendingIncoming\.has\(player\.id\)/);
});

test("substituição efetivada possui notificação de acontecimento importante", async () => {
  const source = await readFile(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");
  assert.match(source, /substitution: \["SUBSTITUIÇÃO!"/);
});


test("tela de estatísticas do intervalo inclui faltas e cartões", () => {
  const match = { id: "discipline-stats-view" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, managedTeamId: "home", engine });
  for (const key of ["fouls", "yellowCards", "redCards"]) {
    assert.match(html, new RegExp('data-live-stat="home\\.' + key + '"'));
    assert.match(html, new RegExp('data-live-stat="away\\.' + key + '"'));
  }
});


test("placar reserva uma área para autores dos gols e jogadores advertidos", () => {
  const match = { id: "live-score-highlights" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const html = renderLiveMatchScreen({ match, homeClub: { name: "Mandante" }, awayClub: { name: "Visitante" }, engine });
  assert.match(html, /data-live-score-events/);
  assert.match(html, /data-live-score-events-side="home"/);
  assert.match(html, /data-live-score-events-side="away"/);
});

test("motor mantém histórico próprio de gols e cartões separado do registro geral", () => {
  const match = { id: "live-score-highlights-state" };
  const engine = createLiveMatch({ match, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  assert.deepEqual(engine.getState().matchHighlights, []);
});

test("tela oferece encerramento e salvamento do resultado ao apito final", async () => {
  const html = renderLiveMatchScreen({
    match: { id: "live-finish-test" },
    homeClub: { name: "Mandante" },
    awayClub: { name: "Visitante" },
    engine: createLiveMatch({ match: { id: "live-finish-test" }, homeTeam: { id: "home", name: "Mandante", players: squad("h") }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } })
  });
  assert.match(html, /data-live-match-finish hidden/);
  const source = await readFile(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");
  assert.match(source, /finishButton\.hidden = state\.status !== "finished"/);
});

import { bindLiveMatchFinishButton } from "../js/modules/career/match-live-view.js";
function fakeFinishButton() {
  const listeners = new Map();
  return {
    disabled: false,
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener(type, callback) { if (listeners.get(type) === callback) listeners.delete(type); },
    click() { listeners.get("click")?.({ preventDefault() {} }); },
    hasClickListener() { return listeners.has("click"); }
  };
}
test("botão de encerramento chama diretamente a ação de finalização e remove o evento ao desmontar", () => {
  const button = fakeFinishButton(); let calls = 0;
  const dispose = bindLiveMatchFinishButton(button, clickedButton => { assert.equal(clickedButton, button); calls++; });
  assert.equal(button.hasClickListener(), true); button.click(); assert.equal(calls, 1);
  dispose(); assert.equal(button.hasClickListener(), false);
});
test("botão de encerramento ignora acionamento enquanto estiver desabilitado", () => {
  const button = fakeFinishButton(); let calls = 0;
  bindLiveMatchFinishButton(button, () => calls++); button.disabled = true; button.click();
  assert.equal(calls, 0);
});
