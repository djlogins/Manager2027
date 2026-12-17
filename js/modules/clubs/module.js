import { clubs } from "../../data/clubs.js";
import { vascoRoster } from "../../data/rosters/vasco.js";
import { createRosterEngine } from "../../core/roster-engine.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const rosterEngine = createRosterEngine([vascoRoster]);

export const clubsModule = {
  id: "clubs",
  name: "Clubes e elencos",
  version: "0.1.0",
  init() {
    function render(root) {
      if (!root) return;
      const carioca = clubs.filter(club => club.competitionIds.includes("carioca-2027"));
      const paulista = clubs.filter(club => club.competitionIds.includes("paulista-a1-2027"));
      const summary = rosterEngine.getSquadSummary("vasco");
      const candidates = rosterEngine.getCandidates("vasco");
      const roster = rosterEngine.getRoster("vasco");
      const departures = roster.players.filter(player => player.contractStatus === "departed");
      const confirmed = roster.players.filter(player => player.contractStatus === "confirmed" && player.selectionStatus === "available");
      const pendingArrivals = roster.players.filter(player => player.selectionStatus === "pending-arrival");
      const loaned = roster.players.filter(player => player.contractStatus === "loaned-out");
      const clubList = (items) => items.map(club => {
        const hasRoster = club.id === "vasco";
        return `<article class="saved-career"><div><strong>${escapeHtml(club.name)}</strong><p>${hasRoster ? "Levantamento inicial do elenco" : "Levantamento do elenco pendente"}</p></div><span class="career-muted">${hasRoster ? "50 nomes mapeados" : "Em breve"}</span></article>`;
      }).join("");
      const candidateList = candidates.map(player =>
        `<li><span>${escapeHtml(player.name)}</span><small> • ${player.selectionStatus === "pending-arrival" ? "Chegada pendente; ainda não disponível para escalação" : "Situação no elenco de 2027 em apuração"}</small></li>`
      ).join("");
      root.innerHTML = `
        <section class="welcome-card">
          <p class="eyebrow">CLUBES • TEMPORADA 2027</p>
          <h1>Clubes e elencos</h1>
          <p class="intro">Estamos montando os elencos clube por clube. A escalação considera a disponibilidade no elenco; a situação no BID é apenas informativa e não bloqueia o jogador.</p>
          <div class="status-row"><span class="status-dot"></span><span>Base de dados em construção • Atualização de referência: 17/12/2026</span></div>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Vasco da Gama • base preliminar</h2></div>
          <p><strong>${summary.selectableCount} jogadores disponíveis para escalação</strong>; <strong>${confirmed.length} permanências identificadas</strong> no levantamento de mercado; <strong>${summary.candidateCount} nomes em apuração</strong>; <strong>${departures.length} saídas noticiadas</strong> e <strong>${loaned.length} empréstimo(s)</strong>.</p>
          <p class="career-muted">A base inicial da CBF continha 46 nomes. Foram acrescentados três nomes ligados ao planejamento de 2027 e um empréstimo. Chegadas pendentes (ainda não disponíveis para escalação): ${pendingArrivals.map(player => escapeHtml(player.name)).join(", ") || "Nenhuma"}. A conferência do BID é exibida separadamente e não bloqueia atletas que já integram o elenco ou têm permanência provável.</p>
          <details class="match-entry"><summary>Ver permanências e saídas já classificadas</summary>
            <p><strong>Permanências:</strong> ${confirmed.map(player => escapeHtml(player.name)).join(", ") || "Nenhuma"}</p>
            <p><strong>Saídas:</strong> ${departures.map(player => escapeHtml(player.name)).join(", ") || "Nenhuma"}</p>
            <p><strong>Empréstimos:</strong> ${loaned.map(player => escapeHtml(player.name)).join(", ") || "Nenhum"}</p>
          </details>
          <p class="career-muted">Isso não comprova que todos continuam no clube ou estão registrados para 2027. Vínculo com o clube e situação no BID serão conferidos separadamente. Nenhum candidato está liberado para escalação nesta versão.</p>
          <p class="career-muted">Referência do mercado: ge e Lance, atualizada em 17/12/2026. Contratação encaminhada, pré-contrato e negociação permanecem como candidatos; só serão promovidos a permanência confirmada quando houver evidência suficiente. A liberação para jogar continua dependendo da conferência do registro.</p>
          <details class="match-entry"><summary>Ver os ${candidates.length} nomes em conferência</summary><ol class="roster-candidate-list">${candidateList}</ol></details>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Campeonato Carioca 2027</h2></div>
          <div class="saved-career-list">${clubList(carioca)}</div>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Paulistão A1 2027</h2></div>
          <div class="saved-career-list">${clubList(paulista)}</div>
        </section>
        <p class="career-muted">Fonte da lista inicial: página oficial da CBF de atletas da Série A 2026. Ela serve como ponto de partida, não como confirmação de vínculo atual. Os demais clubes serão pesquisados e cadastrados por etapas.</p>
      `;
    }
    return Object.freeze({ render });
  }
};
