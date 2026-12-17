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
      const clubList = (items) => items.map(club => {
        const hasRoster = club.id === "vasco";
        return `<article class="saved-career"><div><strong>${escapeHtml(club.name)}</strong><p>${hasRoster ? "Lista inicial de candidatos" : "Levantamento do elenco pendente"}</p></div><span class="career-muted">${hasRoster ? "46 candidatos" : "Em breve"}</span></article>`;
      }).join("");
      const candidateList = candidates.map(player =>
        `<li><span>${escapeHtml(player.name)}</span><small> • Vínculo e registro ainda não confirmados</small></li>`
      ).join("");
      root.innerHTML = `
        <section class="welcome-card">
          <p class="eyebrow">CLUBES • TEMPORADA 2027</p>
          <h1>Clubes e elencos</h1>
          <p class="intro">Estamos montando os elencos clube por clube. Uma coisa é estar no elenco; outra é ter o registro confirmado para disputar a competição.</p>
          <div class="status-row"><span class="status-dot"></span><span>Base de dados em construção • Atualização de referência: 17/12/2026</span></div>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Vasco da Gama • base preliminar</h2></div>
          <p><strong>${summary.candidateCount} candidatos</strong> identificados na página oficial de atletas da CBF da Série A 2026 com clube atual Vasco.</p>
          <p class="career-muted">Isso não comprova que todos continuam no clube ou estão registrados para 2027. Vínculo com o clube e situação no BID serão conferidos separadamente. Nenhum candidato está liberado para escalação nesta versão.</p>
          <p class="career-muted">As movimentações de mercado noticiadas até 16/12/2026 também estão sendo cruzadas. Negociação, saída provável e contratação encaminhada não serão tratadas como confirmação definitiva sem evidência adequada.</p>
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
