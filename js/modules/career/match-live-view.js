import { LIVE_MATCH_FIELD } from "../../core/match-live-engine.js";
import { getMatchPreparationFormations } from "../../core/match-preparation.js";
import { renderClubCrest } from "../../ui/club-crest.js";

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

export function renderLiveMatchScreen({ match, competitionName, homeClub, awayClub, managedTeamId, engine }) {
  const state = engine.getState();
  const managedTeam = state.teams.find(team => team.id === managedTeamId);
  const tacticOptions = {
    mentality: [["defensive","Defensiva"],["balanced","Equilibrada"],["attacking","Ofensiva"]],
    pressing: [["low","Baixa"],["medium","Média"],["high","Alta"]],
    style: [["possession","Posse de bola"],["balanced","Equilibrado"],["direct","Direto"]],
    tempo: [["slow","Lento"],["normal","Normal"],["fast","Rápido"]]
  };
  const tacticLabels = { mentality: "Mentalidade", pressing: "Pressão", style: "Estilo de jogo", tempo: "Ritmo" };
  const staminaPanel = managedTeam ? '<section class="live-stamina-panel"><div class="live-stamina-heading"><div><p class="eyebrow">DESEMPENHO FÍSICO</p><h3>Condição dos jogadores</h3></div><small>ENERGIA</small></div><div class="live-stamina-list">' + managedTeam.players.map(player => '<div class="live-stamina-row" data-live-stamina-row="' + esc(player.id) + '"><div class="live-stamina-player"><strong>' + esc(player.shirtNumber ?? "•") + '</strong><span>' + esc(player.name) + '</span><small>' + esc(player.position) + '</small></div><div class="live-stamina-meter"><span data-live-stamina-fill="' + esc(player.id) + '" style="width:' + Math.round(player.stamina ?? 100) + '%"></span></div><b data-live-stamina-value="' + esc(player.id) + '">' + Math.round(player.stamina ?? 100) + '%</b></div>').join("") + '</div><p>O desgaste é individual. Ritmo acelerado, mentalidade ofensiva e pressão alta aumentam o consumo; jogadores cansados se movimentam e pressionam com menos intensidade.</p></section>' : "";
  const tacticsPanel = managedTeam ? '<section class="live-tactics-panel"><div><p class="eyebrow">COMANDO DO TREINADOR</p><h3>Instruções táticas</h3><p>Altere o comportamento e a formação da sua equipe. As mudanças são aplicadas imediatamente.</p></div><div class="live-tactics-grid">' + Object.entries(tacticOptions).map(([key, options]) => '<label>' + tacticLabels[key] + '<select data-live-tactic="' + key + '">' + options.map(([value,label]) => '<option value="' + value + '"' + ((managedTeam.tactics?.[key] ?? (key === "pressing" ? "medium" : key === "tempo" ? "normal" : "balanced")) === value ? " selected" : "") + '>' + label + '</option>').join("") + '</select></label>').join("") + '</div><label class="live-formation-control">Formação<select data-live-formation>' + getMatchPreparationFormations().map(formation => '<option value="' + formation + '"' + (managedTeam.formation === formation ? " selected" : "") + '>' + formation + '</option>').join("") + '</select></label><small data-live-tactics-feedback>As instruções são aplicadas imediatamente.</small><button type="button" class="secondary-button" data-live-back-halftime hidden>VOLTAR AO INTERVALO</button></section>' : "";
  const players = state.teams.flatMap(team => team.players);
  const rosterRows = (list, side) => list.map(player => '<button type="button" class="live-roster-player" data-live-roster-player="' + esc(player.id) + '" data-roster-side="' + side + '"><span class="live-roster-shirt">' + esc(player.shirtNumber ?? "•") + '</span><span class="live-roster-main"><strong>' + esc(player.name) + '</strong><small>' + esc(player.position ?? "—") + ' • OVER ' + Math.round(player.overall ?? 0) + '</small></span><span class="live-roster-energy"><b>' + Math.round(player.stamina ?? 100) + '%</b><small>ENERGIA</small><b class="live-roster-rating" data-live-rating="' + esc(player.id) + '">' + (player.performance?.played ? Number(player.rating ?? 6).toFixed(1) : "—") + '</b><small>NOTA</small></span></button>').join("");
  const substitutionPanel = managedTeam ? '<div class="live-substitution-backdrop" data-live-sub-modal hidden><section class="live-substitution-dialog live-substitution-dialog-roster" role="dialog" aria-modal="true" aria-labelledby="live-sub-title"><header><div><p class="eyebrow">COMANDO DO TREINADOR</p><h3 id="live-sub-title">Escalação e substituições</h3><small data-live-sub-feedback>Selecione um jogador e depois outro para trocar.</small></div><button type="button" class="secondary-button" data-live-sub-close>FECHAR</button></header><div class="live-roster-columns"><section class="live-roster-side"><h4>EM CAMPO (' + managedTeam.players.length + ')</h4><div class="live-roster-list" data-live-roster-starters>' + rosterRows(managedTeam.players, "starter") + '</div></section><section class="live-roster-side"><h4>NO BANCO (' + (managedTeam.bench ?? []).length + ')</h4><div class="live-roster-list" data-live-roster-bench>' + rosterRows(managedTeam.bench ?? [], "bench") + '</div></section></div><p class="live-substitution-note">Selecione dois titulares para trocar suas posições sem gastar substituição. Durante o jogo, titular + reserva solicita uma substituição que será efetivada na próxima paralisação oficial; no intervalo, ela é imediata.</p><small class="live-roster-counter" data-live-sub-counter>Substituições utilizadas: ' + (managedTeam.substitutionsUsed ?? 0) + '/5.</small></section></div>' : "";
  const halftimePanel = '<div class="live-halftime-backdrop" data-live-halftime-modal hidden><section class="live-halftime-dialog" role="dialog" aria-modal="true" aria-labelledby="live-halftime-title"><div data-live-halftime-menu><p class="eyebrow" data-live-menu-eyebrow>COMANDO DO TREINADOR</p><h3 id="live-halftime-title" data-live-menu-title>Partida pausada</h3><p data-live-menu-description>O jogo está parado. Faça seus ajustes ou retome quando estiver pronto.</p><div class="live-halftime-score" data-live-halftime-score>0 x 0</div><div class="live-halftime-actions"><button type="button" class="secondary-button" data-live-halftime-tactics>TÁTICAS E FORMAÇÕES</button><button type="button" class="secondary-button" data-live-halftime-subs>SUBSTITUIÇÕES</button><button type="button" class="secondary-button" data-live-halftime-stats>ESTATÍSTICAS DA PARTIDA</button><button type="button" class="secondary-button" data-live-halftime-restart>REINICIAR PARTIDA</button><button type="button" class="secondary-button" data-live-match-exit>SAIR DA PARTIDA</button></div><button type="button" class="primary-button" data-live-resume hidden>RETOMAR PARTIDA</button><button type="button" class="primary-button" data-live-second-half>INICIAR SEGUNDO TEMPO</button></div><div data-live-halftime-stats-panel hidden><p class="eyebrow">NÚMEROS DO JOGO</p><h3>Estatísticas da partida</h3><div class="live-halftime-stats-grid"><span>Finalizações <b><i data-live-stat="home.shots">0</i> x <i data-live-stat="away.shots">0</i></b></span><span>No alvo <b><i data-live-stat="home.shotsOnTarget">0</i> x <i data-live-stat="away.shotsOnTarget">0</i></b></span><span>Gols <b><i data-live-stat="home.goals">0</i> x <i data-live-stat="away.goals">0</i></b></span><span>Passes <b><i data-live-stat="home.passes">0</i> x <i data-live-stat="away.passes">0</i></b></span><span>Desarmes <b><i data-live-stat="home.tackles">0</i> x <i data-live-stat="away.tackles">0</i></b></span><span>Faltas <b><i data-live-stat="home.fouls">0</i> x <i data-live-stat="away.fouls">0</i></b></span><span>Amarelos <b><i data-live-stat="home.yellowCards">0</i> x <i data-live-stat="away.yellowCards">0</i></b></span><span>Vermelhos <b><i data-live-stat="home.redCards">0</i> x <i data-live-stat="away.redCards">0</i></b></span></div><button type="button" class="secondary-button" data-live-halftime-stats-back>VOLTAR</button></div></section></div>';
  const markers = players.map(player => {
    const color = player.side === "home" ? "live-player-home" : "live-player-away";
    return '<g class="live-player-marker"><circle class="' + color + '" data-live-player="' + esc(player.id) + '" cx="' + player.x + '" cy="' + player.y + '" r="17"><title>' + esc(player.name) + '</title></circle><text class="live-player-number" data-live-label="' + esc(player.id) + '" x="' + player.x + '" y="' + (player.y + 4) + '">' + esc(player.shirtNumber ?? "•") + '</text></g>';
  }).join("");
  const date = match.date ? new Date(match.date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long" }) : "Data a confirmar";
  return '<section class="live-match-screen" data-live-match-screen>' +
    '<header class="match-screen-heading"><div><p class="eyebrow">MANAGER2027 • JOGO AO VIVO</p><h2>' + esc(competitionName ?? "Partida") + '</h2><p>' + esc(date) + ' • ' + esc(match.round ? "Rodada " + match.round : match.phase ?? "Confronto") + '</p></div><span class="live-match-status" data-live-status>AO VIVO</span></header>' +
    '<div class="live-match-scoreboard"><div class="live-score-team">' + renderClubCrest(homeClub?.id ?? state.teams[0].id, { className: "live-team-crest" }) + '<strong>' + esc(homeClub?.name ?? state.teams[0].name) + '</strong><small>MANDANTE</small></div><b data-live-score>0 x 0</b><div class="live-score-team">' + renderClubCrest(awayClub?.id ?? state.teams[1].id, { className: "live-team-crest" }) + '<strong>' + esc(awayClub?.name ?? state.teams[1].name) + '</strong><small>VISITANTE</small></div><div class="live-score-events" data-live-score-events aria-live="polite"><div data-live-score-events-side="home"><small>MANDANTE</small><span>—</span></div><div data-live-score-events-side="away"><small>VISITANTE</small><span>—</span></div></div></div>' +
    '<div class="live-match-clock"><span>RELÓGIO DA PARTIDA</span><strong data-live-clock>0\'</strong><small data-live-possession>Posse: ' + esc(state.teams[0].name) + '</small><div class="live-speed-controls" role="group" aria-label="Velocidade da partida"><button type="button" data-live-speed="slow" aria-pressed="false">LENTA</button><button type="button" data-live-speed="normal" aria-pressed="true" class="is-active">NORMAL</button><button type="button" data-live-speed="fast" aria-pressed="false">RÁPIDA</button></div></div>' +
    '<div class="live-pitch-wrap"><svg class="live-pitch" viewBox="0 0 ' + LIVE_MATCH_FIELD.width + ' ' + LIVE_MATCH_FIELD.height + '" role="img" aria-label="Campo de futebol com os 22 jogadores em movimento">' +
    '<rect x="12" y="12" width="976" height="616" rx="8" class="live-pitch-grass"/><path class="live-pitch-lines" d="M12 12H988V628H12Z M12 210H150V430H12 M12 255H70V385H12 M988 210H850V430H988 M988 255H930V385H988"/><circle class="live-pitch-lines" cx="500" cy="320" r="92"/><circle class="live-pitch-center" cx="500" cy="320" r="5"/>' +
    ' <g data-live-player-layer>' + markers + '</g><g class="live-ball" data-live-ball transform="translate(' + state.ball.x + ' ' + state.ball.y + ')" aria-label="Bola"><circle class="live-ball-base" r="8.5"/><path class="live-ball-mark" d="M0 -4.2L4 -1.3L2.5 3.5H-2.5L-4 -1.3Z M0 -4.2L0 -7 M4 -1.3L7 -2 M2.5 3.5L4.5 6 M-2.5 3.5L-4.5 6 M-4 -1.3L-7 -2"/></g></svg><div class="live-pitch-alert" data-live-pitch-alert hidden role="status" aria-live="assertive"><strong data-live-alert-title></strong><span data-live-alert-detail></span></div></div>' +
    '<div class="live-match-legend"><span><i class="live-legend-home"></i>' + esc(homeClub?.name ?? state.teams[0].name) + '</span><span><i class="live-legend-away"></i>' + esc(awayClub?.name ?? state.teams[1].name) + '</span></div>' +
    '<div class="live-match-controls"><button type="button" class="primary-button" data-live-match-pause>PAUSAR</button><button type="button" class="secondary-button" data-live-sub-open>SUBSTITUIÇÕES</button><button type="button" class="secondary-button" data-live-match-exit>VOLTAR À PREPARAÇÃO</button><button type="button" class="primary-button" data-live-match-finish hidden>ENCERRAR E SALVAR RESULTADO</button></div><p class="live-match-footnote" data-live-finish-feedback role="status" aria-live="polite" hidden></p>' +
    tacticsPanel +
    staminaPanel +
    substitutionPanel +
    halftimePanel +
    '<section class="live-match-events"><p class="eyebrow">ACONTECIMENTOS DA PARTIDA</p><ol data-live-events><li>A partida começou.</li></ol></section>' +
    '<p class="live-match-footnote">Ao apito final, encerre e salve o resultado para atualizar o calendário e a classificação da competição.</p>' +
    '</section>';
}

export function bindLiveMatchFinishButton(button, onFinish) {
  if (!button || typeof onFinish !== "function") return () => {};
  const handleClick = event => {
    event.preventDefault();
    if (button.disabled) return;
    onFinish(button, event);
  };
  button.addEventListener("click", handleClick);
  return () => button.removeEventListener("click", handleClick);
}

export function mountLiveMatchView(root, engine, managedTeamId, onFinish = null) {
  const pitch = root.querySelector(".live-pitch");
  if (!pitch) return { togglePause() {}, dispose() {} };
  const clock = root.querySelector("[data-live-clock]");
  const speedButtons = [...root.querySelectorAll("[data-live-speed]")];
  const pitchAlert = root.querySelector("[data-live-pitch-alert]");
  const alertTitle = root.querySelector("[data-live-alert-title]");
  const alertDetail = root.querySelector("[data-live-alert-detail]");
  const speedMultipliers = { slow: 0.5, normal: 1, fast: 2 };
  let matchSpeed = "normal", alertTimer = 0;
  const notifiedEvents = new Set();
  const score = root.querySelector("[data-live-score]");
  const scoreEvents = root.querySelector("[data-live-score-events]");
  const status = root.querySelector("[data-live-status]");
  const possession = root.querySelector("[data-live-possession]");
  const pauseButton = root.querySelector("[data-live-match-pause]");
  const finishButton = root.querySelector("[data-live-match-finish]");
  const unbindFinishButton = bindLiveMatchFinishButton(finishButton, onFinish);
  const eventList = root.querySelector("[data-live-events]");
  const playerNodes = [...pitch.querySelectorAll("[data-live-player]")];
  const labelNodes = [...pitch.querySelectorAll("[data-live-label]")];
  const ball = pitch.querySelector("[data-live-ball]");
  let frame = 0, lastFrame = 0, lastEventKey = "";
  let disposed = false;
  const tacticsPanel = root.querySelector(".live-tactics-panel");
  const tacticsFeedback = root.querySelector("[data-live-tactics-feedback]");
  const formationSelect = root.querySelector("[data-live-formation]");
  const halftimeModal = root.querySelector("[data-live-halftime-modal]");
  const halftimeMenu = root.querySelector("[data-live-halftime-menu]");
  const halftimeStatsPanel = root.querySelector("[data-live-halftime-stats-panel]");
  const halftimeScore = root.querySelector("[data-live-halftime-score]");
  const halftimeTacticsButton = root.querySelector("[data-live-halftime-tactics]");
  const halftimeSubsButton = root.querySelector("[data-live-halftime-subs]");
  const halftimeStatsButton = root.querySelector("[data-live-halftime-stats]");
  const halftimeStatsBackButton = root.querySelector("[data-live-halftime-stats-back]");
  const halftimeRestartButton = root.querySelector("[data-live-halftime-restart]");
  const secondHalfButton = root.querySelector("[data-live-second-half]");
  const resumeButton = root.querySelector("[data-live-resume]");
  const menuTitle = root.querySelector("[data-live-menu-title]");
  const menuDescription = root.querySelector("[data-live-menu-description]");
  const menuEyebrow = root.querySelector("[data-live-menu-eyebrow]");
  const backHalftimeButton = root.querySelector("[data-live-back-halftime]");
  const staminaRows = [...root.querySelectorAll("[data-live-stamina-row]")];
  const subFeedback = root.querySelector("[data-live-sub-feedback]");
  const subOpenButton = root.querySelector("[data-live-sub-open]");
  const subModal = root.querySelector("[data-live-sub-modal]");
  const subCloseButton = root.querySelector("[data-live-sub-close]");
  let pausedBeforeSubModal = false;
  const playerLayer = root.querySelector("[data-live-player-layer]");
  let markerSignature = playerNodes.map(node => node.getAttribute("data-live-player")).join("|");
  let selectedRosterPlayerId = null;
  function renderRoster(state) {
    const team = state.teams.find(item => item.id === managedTeamId);
    const starters = subModal?.querySelector("[data-live-roster-starters]");
    const bench = subModal?.querySelector("[data-live-roster-bench]");
    if (!team || !starters || !bench) return;
    const pending = team.pendingSubstitutions ?? [];
    const pendingOutgoing = new Set(pending.map(item => item.outgoingId));
    const pendingIncoming = new Set(pending.map(item => item.incomingId));
    const projectedStarters = team.players.map(player => {
      const change = pending.find(item => item.outgoingId === player.id);
      return change ? team.bench.find(playerOnBench => playerOnBench.id === change.incomingId) ?? player : player;
    });
    const projectedBench = team.bench.filter(player => !pendingIncoming.has(player.id)).concat(
      team.players.filter(player => pendingOutgoing.has(player.id))
    );
    const pendingIds = new Set([...pendingOutgoing, ...pendingIncoming]);
    if (pendingIds.has(selectedRosterPlayerId)) selectedRosterPlayerId = null;
    const makeRow = (player, side, isPending = false) => {
      const button = document.createElement("button"); button.type = "button"; button.className = "live-roster-player";
      button.dataset.liveRosterPlayer = player.id; button.dataset.rosterSide = side;
      if (player.id === selectedRosterPlayerId) button.classList.add("is-selected");
      if (isPending) { button.classList.add("is-pending"); button.disabled = true; button.setAttribute("aria-label", player.name + " — substituição pendente"); }
      const shirt = document.createElement("span"); shirt.className = "live-roster-shirt"; shirt.textContent = player.shirtNumber ?? "•";
      const main = document.createElement("span"); main.className = "live-roster-main";
      const name = document.createElement("strong"); name.textContent = player.name;
      const details = document.createElement("small"); details.textContent = (player.position ?? "—") + " • OVER " + Math.round(player.overall ?? 0) + (isPending ? " • TROCA PENDENTE" : ""); main.append(name, details);
      const energy = document.createElement("span"); energy.className = "live-roster-energy";
      const value = document.createElement("b"); value.textContent = Math.round(player.stamina ?? 100) + "%";
      const label = document.createElement("small"); label.textContent = "ENERGIA"; const rating = document.createElement("b"); rating.className = "live-roster-rating"; rating.textContent = player.performance?.played ? Number(player.rating ?? 6).toFixed(1) : "—"; rating.dataset.liveRating = player.id; const ratingLabel = document.createElement("small"); ratingLabel.textContent = "NOTA"; energy.append(value, label, rating, ratingLabel);
      button.append(shirt, main, energy); return button;
    };
    starters.replaceChildren(...projectedStarters.map(player => makeRow(player, "starter", pendingIncoming.has(player.id))));
    bench.replaceChildren(...projectedBench.map(player => makeRow(player, "bench", pendingOutgoing.has(player.id))));
    starters.previousElementSibling.textContent = "ESCALAÇÃO (" + projectedStarters.length + ")";
    bench.previousElementSibling.textContent = "RESERVAS (" + projectedBench.length + ")";
    const counter = subModal.querySelector("[data-live-sub-counter]");
    if (counter) counter.textContent = "Substituições: " + team.substitutionsUsed + "/5 • Oportunidades: " + (team.substitutionWindowsUsed ?? 0) + "/3 • Pendentes: " + pending.length + ".";
  }
  function onRosterSelection(event) {
    const row = event.target.closest?.("[data-live-roster-player]"); if (!row) return;
    const playerId = row.dataset.liveRosterPlayer, state = engine.getState();
    const team = state.teams.find(item => item.id === managedTeamId); if (!team) return;
    if (!selectedRosterPlayerId) { selectedRosterPlayerId = playerId; renderRoster(state); if (subFeedback) subFeedback.textContent = "Agora selecione o jogador com quem deseja trocar."; return; }
    if (selectedRosterPlayerId === playerId) { selectedRosterPlayerId = null; renderRoster(state); return; }
    const firstStarter = team.players.some(player => player.id === selectedRosterPlayerId);
    const secondStarter = team.players.some(player => player.id === playerId);
    try {
      let updated;
      if (firstStarter && secondStarter) updated = engine.swapPlayers(managedTeamId, selectedRosterPlayerId, playerId);
      else if (firstStarter || secondStarter) updated = state.status === "halftime" ? engine.substitute(managedTeamId, firstStarter ? selectedRosterPlayerId : playerId, firstStarter ? playerId : selectedRosterPlayerId) : engine.queueSubstitution(managedTeamId, firstStarter ? selectedRosterPlayerId : playerId, firstStarter ? playerId : selectedRosterPlayerId);
      else { selectedRosterPlayerId = playerId; renderRoster(state); if (subFeedback) subFeedback.textContent = "Selecione dois titulares ou um titular e um reserva."; return; }
      selectedRosterPlayerId = null; update(updated); renderRoster(updated);
      if (subFeedback) subFeedback.textContent = firstStarter && secondStarter ? "Posições trocadas sem consumir substituição." : updated.status === "halftime" ? "Substituição realizada no intervalo." : "Substituição solicitada. Será efetivada na próxima paralisação oficial.";
    } catch (error) { selectedRosterPlayerId = null; renderRoster(state); if (subFeedback) subFeedback.textContent = error.message; }
  }
  function rebuildMarkers(state) {
    if (!playerLayer) return;
    const ids = state.teams.flatMap(team => team.players).map(player => player.id).join("|");
    if (ids === markerSignature) return;
    markerSignature = ids;
    playerLayer.replaceChildren();
    for (const team of state.teams) for (const player of team.players) {
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      group.setAttribute("class", "live-player-marker");
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("class", player.side === "home" ? "live-player-home" : "live-player-away");
      circle.setAttribute("data-live-player", player.id); circle.setAttribute("r", "17");
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("class", "live-player-number"); label.setAttribute("data-live-label", player.id);
      label.textContent = player.shirtNumber ?? "•";
      group.append(circle, label); playerLayer.append(group);
    }
    playerNodes.splice(0, playerNodes.length, ...playerLayer.querySelectorAll("[data-live-player]"));
    labelNodes.splice(0, labelNodes.length, ...playerLayer.querySelectorAll("[data-live-label]"));
  }
  subModal?.addEventListener("click", onRosterSelection);
  function openSubstitutions() {
    const current = engine.getState();
    if (!subModal || subModal.hidden === false || !["playing", "halftime"].includes(current.status)) return;
    if (halftimeModal) halftimeModal.hidden = true;
    pausedBeforeSubModal = engine.getState().paused;
    selectedRosterPlayerId = null;
    subModal.hidden = false;
    renderRoster(current);
    update(engine.setPaused(true));
  }
  function closeSubstitutions() {
    if (!subModal || subModal.hidden) return;
    subModal.hidden = true;
    if (!pausedBeforeSubModal) update(engine.setPaused(false));
    else update(engine.getState());
    if (halftimeModal && (engine.getState().status === "halftime" || engine.getState().paused)) halftimeModal.hidden = false;
    lastFrame = 0;
  }
  subOpenButton?.addEventListener("click", openSubstitutions);
  subCloseButton?.addEventListener("click", closeSubstitutions);
  subModal?.addEventListener("click", event => { if (event.target === subModal) closeSubstitutions(); });
  function showHalftimeMenu() {
    const state = engine.getState(), isInterval = state.status === "halftime";
    if (halftimeModal) halftimeModal.hidden = false;
    if (halftimeMenu) halftimeMenu.hidden = false;
    if (halftimeStatsPanel) halftimeStatsPanel.hidden = true;
    if (menuEyebrow) menuEyebrow.textContent = isInterval ? "MANAGER2027 • INTERVALO" : "COMANDO DO TREINADOR";
    if (menuTitle) menuTitle.textContent = isInterval ? "Fim do primeiro tempo" : "Partida pausada";
    if (menuDescription) menuDescription.textContent = isInterval ? "Confira o desempenho, ajuste sua equipe e prepare o segundo tempo." : "O jogo está parado. Faça seus ajustes ou retome quando estiver pronto.";
    if (secondHalfButton) secondHalfButton.hidden = !isInterval;
    if (resumeButton) resumeButton.hidden = isInterval;
  }
  function openHalftimeTactics() { if (halftimeModal) halftimeModal.hidden = true; if (backHalftimeButton) { backHalftimeButton.hidden = false; backHalftimeButton.textContent = engine.getState().status === "halftime" ? "VOLTAR AO INTERVALO" : "VOLTAR AO PAINEL"; } tacticsPanel?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  function returnToHalftime() { if (backHalftimeButton) backHalftimeButton.hidden = true; showHalftimeMenu(); }
  function openHalftimeStats() { if (halftimeMenu) halftimeMenu.hidden = true; if (halftimeStatsPanel) halftimeStatsPanel.hidden = false; }
  function backToHalftimeMenu() { if (halftimeStatsPanel) halftimeStatsPanel.hidden = true; if (halftimeMenu) halftimeMenu.hidden = false; }
  function beginSecondHalf() { const state = engine.startSecondHalf(); if (halftimeModal) halftimeModal.hidden = true; if (backHalftimeButton) backHalftimeButton.hidden = true; lastFrame = 0; update(state); if (!frame) frame = requestAnimationFrame(loop); }
  function resumeMatch() { const state = engine.setPaused(false); if (halftimeModal) halftimeModal.hidden = true; if (backHalftimeButton) backHalftimeButton.hidden = true; lastFrame = 0; update(state); if (!frame) frame = requestAnimationFrame(loop); }
  function restartMatch() { if (!window.confirm("Reiniciar a partida? O placar, o relógio e as substituições deste jogo serão zerados.")) return; const state = engine.restart(); if (halftimeModal) halftimeModal.hidden = true; if (backHalftimeButton) backHalftimeButton.hidden = true; lastFrame = 0; update(state); if (!frame) frame = requestAnimationFrame(loop); }
  halftimeTacticsButton?.addEventListener("click", openHalftimeTactics);
  halftimeSubsButton?.addEventListener("click", openSubstitutions);
  halftimeStatsButton?.addEventListener("click", openHalftimeStats);
  halftimeStatsBackButton?.addEventListener("click", backToHalftimeMenu);
  halftimeRestartButton?.addEventListener("click", restartMatch);
  secondHalfButton?.addEventListener("click", beginSecondHalf);
  resumeButton?.addEventListener("click", resumeMatch);
  backHalftimeButton?.addEventListener("click", returnToHalftime);
  if (!subModal?.hidden) renderRoster(engine.getState());
  function onTacticsChange(event) {
    const formation = event.target.closest?.("[data-live-formation]");
    if (formation && managedTeamId) {
      try { update(engine.setFormation(managedTeamId, formation.value)); if (tacticsFeedback) tacticsFeedback.textContent = "Formação " + formation.value + " aplicada em campo."; }
      catch (error) { if (tacticsFeedback) tacticsFeedback.textContent = error.message; }
      return;
    }
    const select = event.target.closest?.("[data-live-tactic]");
    if (!select || !managedTeamId) return;
    const controls = [...tacticsPanel.querySelectorAll("[data-live-tactic]")];
    const tactics = Object.fromEntries(controls.map(control => [control.dataset.liveTactic, control.value]));
    engine.setTactics(managedTeamId, tactics);
    if (tacticsFeedback) tacticsFeedback.textContent = "Instruções atualizadas e aplicadas em campo.";
    update(engine.getState());
  }
  tacticsPanel?.addEventListener("change", onTacticsChange);

  function setMatchSpeed(speed) {
    if (!Object.hasOwn(speedMultipliers, speed)) return;
    matchSpeed = speed;
    for (const button of speedButtons) {
      const active = button.dataset.liveSpeed === speed;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }
  function notifyImportantEvent(event) {
    const signature = [event.minute, event.type, event.teamId, event.playerId, event.description].join("|");
    if (notifiedEvents.has(signature)) return;
    const definitions = {
      goal: ["GOL!", event.description],
      substitution: ["SUBSTITUIÇÃO!", event.description],
      "free-kick": ["FALTA / TIRO LIVRE", event.description],
      corner: ["ESCANTEIO!", event.description],
      post: ["NA TRAVE!", event.description],
      "yellow-card": ["CARTÃO AMARELO", event.description],
      "red-card": ["CARTÃO VERMELHO", event.description],
      penalty: ["PÊNALTI!", event.description],
      "penalty-goal": ["PÊNALTI CONVERTIDO!", event.description],
      "penalty-missed": ["PÊNALTI DESPERDIÇADO", event.description]
    };
    const detail = definitions[event.type];
    if (!detail || !pitchAlert) return;
    notifiedEvents.add(signature);
    if (alertTimer) clearTimeout(alertTimer);
    pitchAlert.hidden = false;
    pitchAlert.dataset.eventType = event.type;
    if (alertTitle) alertTitle.textContent = detail[0];
    if (alertDetail) alertDetail.textContent = event.minute + "' • " + detail[1];
    alertTimer = setTimeout(() => { if (pitchAlert) pitchAlert.hidden = true; alertTimer = 0; }, 4200);
  }
  for (const button of speedButtons) button.addEventListener("click", () => setMatchSpeed(button.dataset.liveSpeed));
  function update(state) {
    if (clock) clock.textContent = state.status === "finished" ? "90' • FIM" : state.status === "halftime" ? "45' • INTERVALO" : state.minute + "'";
    if (score) score.textContent = (state.score?.home ?? 0) + " x " + (state.score?.away ?? 0);
    if (scoreEvents) {
      for (const side of ["home", "away"]) {
        const target = scoreEvents.querySelector('[data-live-score-events-side="' + side + '"]');
        if (!target) continue;
        const highlights = (state.matchHighlights ?? []).filter(item => state.teams.find(team => team.id === item.teamId)?.side === side);
        target.replaceChildren();
        const heading = document.createElement("small"); heading.textContent = side === "home" ? "MANDANTE" : "VISITANTE"; target.append(heading);
        if (!highlights.length) { const empty = document.createElement("span"); empty.className = "live-score-event-empty"; empty.textContent = "—"; target.append(empty); }
        for (const item of highlights) {
          const row = document.createElement("span"); row.className = "live-score-event";
          const marker = document.createElement("i"); marker.className = item.type === "goal" || item.type === "penalty-goal" ? "live-score-goal-marker" : item.type === "yellow-card" ? "live-score-yellow-marker" : "live-score-red-marker"; marker.setAttribute("aria-hidden", "true");
          const detail = document.createElement("span"); detail.textContent = (item.type === "goal" || item.type === "penalty-goal" ? "GOL" : item.type === "yellow-card" ? "AMARELO" : "VERMELHO") + " • " + (item.minute ?? 0) + "' • " + (item.playerName ?? "Jogador");
          row.append(marker, detail); target.append(row);
        }
      }
    }
    if (status) status.textContent = state.status === "finished" ? "FIM DE JOGO" : state.status === "halftime" ? "INTERVALO" : state.paused ? "PAUSADA" : "AO VIVO";
    if (finishButton) finishButton.hidden = state.status !== "finished";
    const currentTeam = state.teams.find(team => team.id === state.possession);
    if (possession) possession.textContent = "Posse: " + (currentTeam?.name ?? "—");
    if (pauseButton) {
      pauseButton.textContent = state.paused ? "RETOMAR" : "PAUSAR";
      pauseButton.disabled = state.status === "finished" || state.status === "halftime";
      pauseButton.hidden = state.status === "finished" || state.status === "halftime";
    }
    rebuildMarkers(state);
    const byId = new Map(state.teams.flatMap(team => team.players).map(player => [player.id, player]));
    for (const node of playerNodes) {
      const player = byId.get(node.getAttribute("data-live-player"));
      if (player) { node.setAttribute("cx", player.x.toFixed(1)); node.setAttribute("cy", player.y.toFixed(1)); }
    }
    for (const node of labelNodes) {
      const player = byId.get(node.getAttribute("data-live-label"));
      if (player) { node.setAttribute("x", player.x.toFixed(1)); node.setAttribute("y", (player.y + 4).toFixed(1)); }
    }
    if (ball) ball.setAttribute("transform", "translate(" + state.ball.x.toFixed(1) + " " + state.ball.y.toFixed(1) + ")");
    const managed = state.teams.find(team => team.id === managedTeamId);
    if (managed) {
      const list = root.querySelector(".live-stamina-list");
      if (list && staminaRows.map(row => row.getAttribute("data-live-stamina-row")).join("|") !== managed.players.map(player => player.id).join("|")) {
        list.innerHTML = managed.players.map(player => '<div class="live-stamina-row" data-live-stamina-row="' + esc(player.id) + '"><div class="live-stamina-player"><strong>' + esc(player.shirtNumber ?? "•") + '</strong><span>' + esc(player.name) + '</span><small>' + esc(player.position) + '</small></div><div class="live-stamina-meter"><span data-live-stamina-fill></span></div><b data-live-stamina-value></b></div>').join("");
        staminaRows.splice(0, staminaRows.length, ...list.querySelectorAll("[data-live-stamina-row]"));
      }
    }
    for (const row of staminaRows) {
      const id = row.getAttribute("data-live-stamina-row");
      const player = byId.get(id);
      if (!player) continue;
      const value = Math.round(player.stamina ?? 100);
      const fill = row.querySelector("[data-live-stamina-fill]");
      const label = row.querySelector("[data-live-stamina-value]");
      const level = value <= 55 ? "low" : value <= 75 ? "medium" : "high";
      if (fill) { fill.style.width = value + "%"; fill.dataset.level = level; }
      if (label) { label.textContent = value + "%"; label.dataset.level = level; }
    }
    if (managed && subModal && !subModal.hidden) renderRoster(state);
    if (formationSelect && managed) formationSelect.value = managed.formation;
    if (halftimeScore) halftimeScore.textContent = (state.score?.home ?? 0) + " x " + (state.score?.away ?? 0);
    for (const node of root.querySelectorAll("[data-live-stat]")) { const [side, key] = node.dataset.liveStat.split("."); node.textContent = String(state.stats?.[side]?.[key] ?? 0); }
    if (halftimeModal && state.status === "halftime" && halftimeModal.hidden && subModal?.hidden !== false && backHalftimeButton?.hidden !== false) showHalftimeMenu();
    if (halftimeModal && state.status === "playing" && !state.paused && subModal?.hidden !== false && backHalftimeButton?.hidden !== false) halftimeModal.hidden = true;
    for (const item of state.events) notifyImportantEvent(item);
    const latest = state.events.slice(-6);
    const eventKey = latest.map(item => item.minute + ":" + item.type + ":" + item.description).join("|");
    if (eventList && eventKey !== lastEventKey) {
      lastEventKey = eventKey;
      eventList.replaceChildren();
      for (const item of latest.slice().reverse()) {
        const li = document.createElement("li");
        const minute = document.createElement("strong");
        minute.textContent = item.minute + "'";
        li.append(minute, document.createTextNode(" " + item.description));
        eventList.append(li);
      }
    }
  }
  const TARGET_FRAME_INTERVAL_MS = 1000 / 30;
  function loop(now) {
    if (disposed) return;
    if (lastFrame && now - lastFrame < TARGET_FRAME_INTERVAL_MS) {
      frame = requestAnimationFrame(loop);
      return;
    }
    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.25) : 0;
    lastFrame = now;
    const state = engine.advance(delta * speedMultipliers[matchSpeed]);
    update(state);
    if (state.status === "playing") frame = requestAnimationFrame(loop);
    else frame = 0;
  }
  update(engine.getState());
  setMatchSpeed("normal");
  frame = requestAnimationFrame(loop);
  return {
    togglePause() {
      const state = engine.getState();
      if (state.status !== "playing") return;
      if (state.paused) { resumeMatch(); return; }
      update(engine.setPaused(true));
      showHalftimeMenu();
    },
    dispose() { disposed = true; tacticsPanel?.removeEventListener("change", onTacticsChange); subModal?.removeEventListener("click", onRosterSelection); subOpenButton?.removeEventListener("click", openSubstitutions); subCloseButton?.removeEventListener("click", closeSubstitutions); halftimeTacticsButton?.removeEventListener("click", openHalftimeTactics); halftimeSubsButton?.removeEventListener("click", openSubstitutions); halftimeStatsButton?.removeEventListener("click", openHalftimeStats); halftimeStatsBackButton?.removeEventListener("click", backToHalftimeMenu); halftimeRestartButton?.removeEventListener("click", restartMatch); secondHalfButton?.removeEventListener("click", beginSecondHalf); resumeButton?.removeEventListener("click", resumeMatch); backHalftimeButton?.removeEventListener("click", returnToHalftime); if (frame) cancelAnimationFrame(frame); unbindFinishButton(); }
  };
}
