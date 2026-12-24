import { generatePlayerAttributes } from "../../core/player-attributes.js";

const INTENSITY_LABELS = Object.freeze({ intense:"Intenso", moderate:"Moderado", light:"Leve", rest:"Descanso" });
const FOCUS_LABELS = Object.freeze({
  balanced: "Equilibrado", pace: "Ritmo", shooting: "Finalização", passing: "Passe",
  dribbling: "Drible", defending: "Defesa", physical: "Físico", goalkeeper: "Goleiro"
});
const COLLECTIVE_LABELS = Object.freeze({
  balanced:"Equilibrado", attack:"Ofensivo", defense:"Defensivo", possession:"Posse de bola", physical:"Físico"
});
const STAFF_LABELS = Object.freeze({ basic:"Básica", standard:"Intermediária", advanced:"Avançada" });
const POSITIONS = Object.freeze({
  GOL:"Goleiro", ZAG:"Zagueiro", LE:"Lateral-esquerdo", LD:"Lateral-direito",
  VOL:"Volante", MC:"Meia central", MEI:"Meia ofensivo", PE:"Ponta esquerda",
  PD:"Ponta direita", ATA:"Atacante", UNK:"Posição em avaliação"
});
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const numeric = value => Number.isFinite(Number(value)) ? Number(value) : null;

function optionsFor(player) {
  return player.position === "GOL"
    ? ["balanced","goalkeeper"]
    : ["balanced","pace","shooting","passing","dribbling","defending","physical"];
}

export function renderCareerTrainingPanel({ career, engine, getClubName = id => id } = {}) {
  if (!career || !engine) return "";
  const roster = engine.getClubRoster(career.clubId)
    .filter(player => player?.id && player.currentClubId === career.clubId && player.rosterRole !== "owner")
    .sort((a,b) => String(a.name).localeCompare(String(b.name),"pt-BR"));
  const focused = roster.filter(player => (player.developmentFocus ?? "balanced") !== "balanced").length;
  const atPotential = roster.filter(player => {
    const overall = numeric(player.overall), potential = numeric(player.potential);
    return overall !== null && potential !== null && overall >= potential;
  }).length;
  const development = career.playerDevelopment ?? {};
  const collectivePlan = Object.hasOwn(COLLECTIVE_LABELS,development.collectivePlan) ? development.collectivePlan : "balanced";
  const staffLevel = Object.hasOwn(STAFF_LABELS,development.staffLevel) ? development.staffLevel : "standard";
  const last = development.lastSummary;
  const summary = last
    ? `Último processamento: ${last.weeksProcessed ?? 0} semana(s) • ${last.attributeGains ?? 0} aumento(s) de atributo.`
    : "O desenvolvimento semanal começa a ser processado quando você avança o calendário.";
  const rows = roster.map(player => {
    const options = optionsFor(player);
    const focus = options.includes(player.developmentFocus) ? player.developmentFocus : "balanced";
    const overall = numeric(player.overall);
    const potential = numeric(player.potential);
    const generated = generatePlayerAttributes(player);
    const currentOverall = overall ?? (generated.ok ? generated.overall : null);
    const gap = currentOverall !== null && potential !== null ? Math.max(0,potential-currentOverall) : null;
    const status = gap === null ? "Potencial não informado" : gap === 0 ? "Potencial atual atingido" : `Pode evoluir até ${gap} ponto(s) de geral`;
    const condition = Number.isFinite(Number(player.physicalCondition)) ? Math.max(0,Math.min(100,Number(player.physicalCondition))) : 100;
    const intensity = Object.hasOwn(INTENSITY_LABELS,player.trainingIntensity) ? player.trainingIntensity : "moderate";
    return `<article class="training-player-row">
      <div class="training-player-main">
        <div class="training-player-identity"><strong>${esc(player.name || player.fullName || "Jogador")}</strong><small>${esc(POSITIONS[player.position] || "Posição em avaliação")}${Number.isInteger(player.age) ? ` • ${player.age} anos` : ""}</small></div>
        <div class="training-player-ratings"><span><b>${currentOverall ?? "—"}</b><small>GER</small></span><span><b>${potential ?? "—"}</b><small>POT</small></span></div>
      </div>
      <div class="training-player-control">
        <label for="training-focus-${esc(player.id)}">Foco individual</label>
        <select id="training-focus-${esc(player.id)}" data-player-development-focus="${esc(player.id)}">${options.map(key=>`<option value="${key}"${key===focus?" selected":""}>${FOCUS_LABELS[key]}</option>`).join("")}</select>
      </div>
      <div class="training-player-control"><label for="training-intensity-${esc(player.id)}">Intensidade</label><select id="training-intensity-${esc(player.id)}" data-player-training-intensity="${esc(player.id)}">${Object.entries(INTENSITY_LABELS).map(([key,label])=>`<option value="${key}"${key===intensity?" selected":""}>${label}</option>`).join("")}</select></div>
      <div class="training-condition"><div><span>Condição física</span><strong>${Math.round(condition)}%</strong></div><div class="training-condition-track"><span style="width:${condition}%"></span></div></div>
      <small class="training-player-status">${esc(status)}</small>
    </article>`;
  }).join("");
  return `<section class="career-training-panel" aria-label="Centro de treinamento">
    <section class="training-intro-card"><p class="eyebrow">CENTRO DE TREINAMENTO • ${esc(getClubName(career.clubId))}</p><h3>Desenvolvimento da equipe</h3><p>Organize o trabalho coletivo e a qualidade da comissão técnica. Essas escolhas influenciam a evolução semanal, junto com o foco e a intensidade de cada jogador.</p><p class="training-processing-note">${esc(summary)}</p></section>
    <section class="training-team-plan">
      <div class="training-section-heading"><h4>Comissão técnica</h4><small>Influência no desenvolvimento</small></div>
      <label for="training-staff-level">Qualidade da comissão</label>
      <select id="training-staff-level" data-coaching-staff-level>${Object.entries(STAFF_LABELS).map(([key,label])=>`<option value="${key}"${key===staffLevel?" selected":""}>${label}</option>`).join("")}</select>
      <p>Uma comissão mais preparada melhora o aproveitamento dos treinos. Nesta primeira versão, o nível representa a qualidade técnica geral; salários e contratações de profissionais poderão ser aprofundados depois.</p>
    </section>
    <section class="training-team-plan">
      <div class="training-section-heading"><h4>Treinamento coletivo</h4><small>Plano para todo o elenco</small></div>
      <label for="training-collective-plan">Estilo de treinamento</label>
      <select id="training-collective-plan" data-collective-training-plan>${Object.entries(COLLECTIVE_LABELS).map(([key,label])=>`<option value="${key}"${key===collectivePlan?" selected":""}>${label}</option>`).join("")}</select>
      <p>O plano coletivo trabalha atributos relacionados ao estilo escolhido. Goleiros recebem exercícios adequados à posição. O treino coletivo complementa — não substitui — os planos individuais.</p>
    </section>
    <div class="training-summary-grid"><article><strong>${roster.length}</strong><small>ATLETAS NO ELENCO</small></article><article><strong>${focused}</strong><small>COM FOCO ESPECÍFICO</small></article><article><strong>${atPotential}</strong><small>NO POTENCIAL ATUAL</small></article></div>
    <div class="training-list-heading"><h4>Planos individuais</h4><small>${roster.length} atleta(s)</small></div>
    <div class="training-player-list">${rows || '<p class="career-muted">Nenhum atleta disponível para treinamento neste elenco.</p>'}</div>
    <p class="training-disclaimer">A condição física é independente do overall e dos atributos permanentes. Os minutos disputados reduzem a condição ao fim da partida; a recuperação e a carga de treino são processadas ao avançar o calendário. Dados valem somente para esta carreira.</p>
  </section>`;
}
