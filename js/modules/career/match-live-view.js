import { LIVE_MATCH_FIELD } from "../../core/match-live-engine.js";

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
  const tacticsPanel = managedTeam ? '<section class="live-tactics-panel"><div><p class="eyebrow">COMANDO DO TREINADOR</p><h3>Instruções táticas</h3><p>Altere o comportamento da sua equipe durante a partida. Pressão alta aumenta o desgaste; posse aproxima os apoios; jogo direto acelera as transições.</p></div><div class="live-tactics-grid">' + Object.entries(tacticOptions).map(([key, options]) => '<label>' + tacticLabels[key] + '<select data-live-tactic="' + key + '">' + options.map(([value,label]) => '<option value="' + value + '"' + ((managedTeam.tactics?.[key] ?? (key === "pressing" ? "medium" : key === "tempo" ? "normal" : "balanced")) === value ? " selected" : "") + '>' + label + '</option>').join("") + '</select></label>').join("") + '</div><small data-live-tactics-feedback>As instruções são aplicadas imediatamente.</small></section>' : "";
  const players = state.teams.flatMap(team => team.players);
  const markers = players.map(player => {
    const color = player.side === "home" ? "live-player-home" : "live-player-away";
    return '<g class="live-player-marker"><circle class="' + color + '" data-live-player="' + esc(player.id) + '" cx="' + player.x + '" cy="' + player.y + '" r="17"><title>' + esc(player.name) + '</title></circle><text class="live-player-number" data-live-label="' + esc(player.id) + '" x="' + player.x + '" y="' + (player.y + 4) + '">' + esc(player.shirtNumber ?? "•") + '</text></g>';
  }).join("");
  const date = match.date ? new Date(match.date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long" }) : "Data a confirmar";
  return '<section class="live-match-screen" data-live-match-screen>' +
    '<header class="match-screen-heading"><div><p class="eyebrow">MANAGER2027 • JOGO AO VIVO</p><h2>' + esc(competitionName ?? "Partida") + '</h2><p>' + esc(date) + ' • ' + esc(match.round ? "Rodada " + match.round : match.phase ?? "Confronto") + '</p></div><span class="live-match-status" data-live-status>AO VIVO</span></header>' +
    '<div class="live-match-scoreboard"><div><strong>' + esc(homeClub?.name ?? state.teams[0].name) + '</strong><small>MANDANTE</small></div><b data-live-score>0 x 0</b><div><strong>' + esc(awayClub?.name ?? state.teams[1].name) + '</strong><small>VISITANTE</small></div></div>' +
    '<div class="live-match-clock"><span>RELÓGIO DA PARTIDA</span><strong data-live-clock>0\'</strong><small data-live-possession>Posse: ' + esc(state.teams[0].name) + '</small></div>' +
    '<div class="live-pitch-wrap"><svg class="live-pitch" viewBox="0 0 ' + LIVE_MATCH_FIELD.width + ' ' + LIVE_MATCH_FIELD.height + '" role="img" aria-label="Campo de futebol com os 22 jogadores em movimento">' +
    '<rect x="12" y="12" width="976" height="616" rx="8" class="live-pitch-grass"/><path class="live-pitch-lines" d="M12 12H988V628H12Z M12 210H150V430H12 M12 255H70V385H12 M988 210H850V430H988 M988 255H930V385H988"/><circle class="live-pitch-lines" cx="500" cy="320" r="92"/><circle class="live-pitch-center" cx="500" cy="320" r="5"/>' +
    markers + '<g class="live-ball" data-live-ball transform="translate(' + state.ball.x + ' ' + state.ball.y + ')" aria-label="Bola"><circle class="live-ball-base" r="8.5"/><path class="live-ball-mark" d="M0 -4.2L4 -1.3L2.5 3.5H-2.5L-4 -1.3Z M0 -4.2L0 -7 M4 -1.3L7 -2 M2.5 3.5L4.5 6 M-2.5 3.5L-4.5 6 M-4 -1.3L-7 -2"/></g></svg></div>' +
    '<div class="live-match-legend"><span><i class="live-legend-home"></i>' + esc(homeClub?.name ?? state.teams[0].name) + '</span><span><i class="live-legend-away"></i>' + esc(awayClub?.name ?? state.teams[1].name) + '</span></div>' +
    tacticsPanel +
    staminaPanel +
    '<div class="live-match-controls"><button type="button" class="primary-button" data-live-match-pause>PAUSAR</button><button type="button" class="secondary-button" data-live-match-exit>VOLTAR À PREPARAÇÃO</button></div>' +
    '<section class="live-match-events"><p class="eyebrow">ACONTECIMENTOS DA PARTIDA</p><ol data-live-events><li>A partida começou.</li></ol></section>' +
    '<p class="live-match-footnote">Partida ao vivo: jogadores autônomos, circulação da bola, finalizações, defesas, gols e comandos táticos do treinador. O registro oficial do resultado será integrado à carreira em uma próxima etapa.</p>' +
    '</section>';
}

export function mountLiveMatchView(root, engine, managedTeamId) {
  const pitch = root.querySelector(".live-pitch");
  if (!pitch) return { togglePause() {}, dispose() {} };
  const clock = root.querySelector("[data-live-clock]");
  const score = root.querySelector("[data-live-score]");
  const status = root.querySelector("[data-live-status]");
  const possession = root.querySelector("[data-live-possession]");
  const pauseButton = root.querySelector("[data-live-match-pause]");
  const eventList = root.querySelector("[data-live-events]");
  const playerNodes = [...pitch.querySelectorAll("[data-live-player]")];
  const labelNodes = [...pitch.querySelectorAll("[data-live-label]")];
  const ball = pitch.querySelector("[data-live-ball]");
  let frame = 0, lastFrame = 0, lastEventKey = "";
  let disposed = false;
  const tacticsPanel = root.querySelector(".live-tactics-panel");
  const tacticsFeedback = root.querySelector("[data-live-tactics-feedback]");
  const staminaRows = [...root.querySelectorAll("[data-live-stamina-row]")];
  function onTacticsChange(event) {
    const select = event.target.closest?.("[data-live-tactic]");
    if (!select || !managedTeamId) return;
    const controls = [...tacticsPanel.querySelectorAll("[data-live-tactic]")];
    const tactics = Object.fromEntries(controls.map(control => [control.dataset.liveTactic, control.value]));
    engine.setTactics(managedTeamId, tactics);
    if (tacticsFeedback) tacticsFeedback.textContent = "Instruções atualizadas e aplicadas em campo.";
    update(engine.getState());
  }
  tacticsPanel?.addEventListener("change", onTacticsChange);

  function update(state) {
    if (clock) clock.textContent = state.status === "finished" ? "90' • FIM" : state.minute + "'";
    if (score) score.textContent = (state.score?.home ?? 0) + " x " + (state.score?.away ?? 0);
    if (status) status.textContent = state.status === "finished" ? "FIM DE JOGO" : state.paused ? "PAUSADA" : "AO VIVO";
    const currentTeam = state.teams.find(team => team.id === state.possession);
    if (possession) possession.textContent = "Posse: " + (currentTeam?.name ?? "—");
    if (pauseButton) {
      pauseButton.textContent = state.paused ? "RETOMAR" : "PAUSAR";
      pauseButton.disabled = state.status === "finished";
      pauseButton.hidden = state.status === "finished";
    }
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
  function loop(now) {
    if (disposed) return;
    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.25) : 0;
    lastFrame = now;
    const state = engine.advance(delta);
    update(state);
    if (state.status === "playing") frame = requestAnimationFrame(loop);
    else frame = 0;
  }
  update(engine.getState());
  frame = requestAnimationFrame(loop);
  return {
    togglePause() { const state = engine.getState(); update(engine.setPaused(!state.paused)); },
    dispose() { disposed = true; tacticsPanel?.removeEventListener("change", onTacticsChange); if (frame) cancelAnimationFrame(frame); }
  };
}
