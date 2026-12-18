import { clubs } from "../../data/clubs.js";
import { getCountriesForContinent, getCountryById, getCompetitionsForCountry, footballContinents } from "../../data/football-geography.js";
import { playerMarketEngine } from "../../data/rosters/index.js";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const positionLabels = {
  GOL: "Goleiro", ZAG: "Zagueiro", LE: "Lateral-esquerdo", LD: "Lateral-direito",
  VOL: "Volante", MC: "Meio-campista", MEI: "Meia ofensivo", PE: "Ponta esquerda",
  PD: "Ponta direita", ATA: "Atacante", UNK: "Posição em conferência"
};
const positionOrder = ["GOL", "ZAG", "LE", "LD", "VOL", "MC", "MEI", "PE", "PD", "ATA", "UNK"];

export const clubsModule = {
  id: "clubs",
  name: "Clubes e elencos",
  version: "0.2.0",
  init() {
    let navigationHandler = null;
    let selectedContinent = null;
    let selectedCountry = null;
    let selectedCompetition = null;
    let selectedClub = null;
    let activeRoot = null;
    let rootListenerAttached = false;

    function navigate(route) {
      if (navigationHandler) navigationHandler(route);
      else render(activeRoot, route);
    }

    function pageHeader(eyebrow, title, description, breadcrumb = "") {
      return `<section class="welcome-card">
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h1>${escapeHtml(title)}</h1>
        <p class="intro">${escapeHtml(description)}</p>
        ${breadcrumb ? `<p class="clubs-breadcrumb">${escapeHtml(breadcrumb)}</p>` : ""}
      </section>`;
    }

    function choiceCard(action, id, name, description = "", status = "") {
      return `<button type="button" class="clubs-choice-card" data-club-action="${action}" data-value="${escapeHtml(id)}">
        <span class="clubs-choice-icon" aria-hidden="true">⚽</span>
        <span class="clubs-choice-copy"><strong>${escapeHtml(name)}</strong>${description ? `<small>${escapeHtml(description)}</small>` : ""}</span>
        <span class="clubs-choice-status">${escapeHtml(status || "ABRIR")} <span aria-hidden="true">›</span></span>
      </button>`;
    }

    function renderContinents(root) {
      root.innerHTML = pageHeader("CENTRAL DO FUTEBOL", "Clubes e elencos", "Escolha um continente para explorar países, competições, clubes e jogadores.")
        + `<section class="system-panel"><div class="section-heading"><h2>Selecione o continente</h2></div>
          <div class="clubs-choice-list">${footballContinents.map(item => choiceCard("continent", item.id, item.name, `${item.countries.length} países no catálogo`)).join("")}</div>
        </section>`;
    }

    function renderCountries(root) {
      const continent = footballContinents.find(item => item.id === selectedContinent);
      const countries = getCountriesForContinent(selectedContinent);
      root.innerHTML = pageHeader("SELEÇÃO DE PAÍS", continent?.name || "Continente", "Agora escolha o país para consultar as competições cadastradas.", continent?.name || "")
        + `<section class="system-panel"><div class="section-heading"><h2>Países</h2></div>
          <div class="clubs-choice-list">${countries.map(item => choiceCard("country", item.id, item.name, `${item.competitions.length} competição(ões) no catálogo`)).join("")}</div>
        </section>`;
    }

    function renderCompetitions(root) {
      const country = getCountryById(selectedCountry);
      const competitions = getCompetitionsForCountry(selectedCountry);
      root.innerHTML = pageHeader("COMPETIÇÕES DO PAÍS", country?.name || "País", "Selecione uma competição para consultar os clubes participantes.", `${footballContinents.find(item => item.id === selectedContinent)?.name || ""} / ${country?.name || ""}`)
        + `<section class="system-panel"><div class="section-heading"><h2>Competições disponíveis e planejadas</h2></div>
          ${competitions.length ? `<div class="clubs-choice-list">${competitions.map(item => choiceCard("competition", item.id, item.name, item.status === "available" ? "Cadastro ativo no Manager2027" : "Competição planejada; clubes ainda serão cadastrados", item.status === "available" ? "DISPONÍVEL" : "EM BREVE")).join("")}</div>` : '<p class="career-muted">Ainda não há competições cadastradas para este país. Elas serão adicionadas gradualmente.</p>'}
        </section>`;
    }

    function renderTeams(root) {
      const country = getCountryById(selectedCountry);
      const competition = getCompetitionsForCountry(selectedCountry).find(item => item.id === selectedCompetition);
      const teams = clubs.filter(club => club.competitionIds.includes(selectedCompetition)).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      const breadcrumb = [footballContinents.find(item => item.id === selectedContinent)?.name, country?.name, competition?.name].filter(Boolean).join(" / ");
      const availabilityNote = competition?.status === "planned"
        ? '<p class="career-muted">Esta competição está no planejamento do Manager2027. A lista de participantes será preenchida quando o cadastro dela for desenvolvido.</p>'
        : "";
      root.innerHTML = pageHeader("CLUBES PARTICIPANTES", competition?.name || "Competição", "Escolha um clube para abrir seu elenco individual.", breadcrumb)
        + `<section class="system-panel"><div class="section-heading"><h2>Clubes</h2></div>
          ${availabilityNote}
          ${teams.length ? `<div class="clubs-choice-list">${teams.map(club => {
            const roster = playerMarketEngine.getClubRoster(club.id);
            return choiceCard("club", club.id, club.name, roster.length ? `${roster.length} jogadores mapeados` : "Elenco em cadastramento", roster.length ? "VER ELENCO" : "EM BREVE");
          }).join("")}</div>` : '<p class="career-muted">Os clubes desta competição ainda não foram cadastrados no Manager2027.</p>'}
        </section>`;
    }

    function renderRoster(root) {
      const country = getCountryById(selectedCountry);
      const competition = getCompetitionsForCountry(selectedCountry).find(item => item.id === selectedCompetition);
      const roster = playerMarketEngine.getClubRoster(selectedClub?.id);
      const selectableIds = new Set(playerMarketEngine.getSelectablePlayers(selectedClub?.id).map(player => player.id));
      const ordered = [...roster].sort((a, b) => {
        const positionDifference = positionOrder.indexOf(a.position) - positionOrder.indexOf(b.position);
        return positionDifference || String(a.name).localeCompare(String(b.name), "pt-BR");
      });
      const breadcrumb = [footballContinents.find(item => item.id === selectedContinent)?.name, country?.name, competition?.name, selectedClub?.name].filter(Boolean).join(" / ");
      const players = ordered.map(player => {
        const available = selectableIds.has(player.id);
        return `<article class="clubs-player-row">
          <span class="clubs-player-shirt">${Number.isInteger(player.shirtNumber) ? player.shirtNumber : "—"}</span>
          <span class="clubs-player-main"><strong>${escapeHtml(player.name)}</strong><small>${escapeHtml(positionLabels[player.position] || "Posição em conferência")} • ${player.age ?? "Idade pendente"} anos • ${player.squadCategory === "sub20" ? "Sub-20" : player.squadCategory === "sub17" ? "Sub-17" : "Profissional"}</small><small class="clubs-player-status ${available ? "is-available" : "is-unavailable"}">${available ? "Disponível para escalação" : player.contractStatus === "departed" || player.contractStatus === "loaned-out" ? "Fora do elenco atual" : "Em avaliação"}</small></span>
          <span class="clubs-player-ratings"><strong>${Number.isInteger(player.overall) ? player.overall : "—"}</strong><small>GERAL</small></span>
          <span class="clubs-player-ratings"><strong>${Number.isInteger(player.potential) ? player.potential : "—"}</strong><small>POT.</small></span>
        </article>`;
      }).join("");
      root.innerHTML = pageHeader("ELENCO DO CLUBE", selectedClub?.name || "Clube", "Jogadores cadastrados individualmente no Manager2027.", breadcrumb)
        + `<section class="system-panel">
          <div class="clubs-roster-summary"><strong>${roster.length}</strong><span>jogadores no cadastro atual</span><strong>${selectableIds.size}</strong><span>disponíveis para escalação</span></div>
          ${roster.length ? `<div class="clubs-player-list"><div class="clubs-player-head"><span>CAMISA</span><span>JOGADOR / POSIÇÃO</span><span>GERAL</span><span>POT.</span></div>${players}</div>` : '<p class="career-muted">O elenco deste clube ainda não foi cadastrado. O espaço já está preparado para receber os jogadores.</p>'}
          <p class="career-muted">GERAL representa a capacidade atual do jogador. POT. é uma projeção de potencial, não a nota atual.</p>
        </section>`;
    }

    function render(root, route = "clubs") {
      if (!root) return;
      activeRoot = root;
      if (!rootListenerAttached) {
        root.addEventListener("click", handleClick);
        rootListenerAttached = true;
      }
      if (route === "clubs") {
        selectedContinent = null;
        selectedCountry = null;
        selectedCompetition = null;
        selectedClub = null;
        renderContinents(root);
      } else if (route === "clubs-country") {
        renderCountries(root);
      } else if (route === "clubs-competitions") {
        renderCompetitions(root);
      } else if (route === "clubs-teams") {
        renderTeams(root);
      } else if (route === "clubs-roster") {
        renderRoster(root);
      } else {
        renderContinents(root);
      }
    }

    function handleClick(event) {
      const button = event.target.closest("[data-club-action]");
      if (!button) return;
      const value = button.dataset.value;
      switch (button.dataset.clubAction) {
        case "continent":
          selectedContinent = value;
          navigate("clubs-country");
          break;
        case "country":
          selectedCountry = value;
          navigate("clubs-competitions");
          break;
        case "competition":
          selectedCompetition = value;
          navigate("clubs-teams");
          break;
        case "club":
          selectedClub = clubs.find(item => item.id === value) ?? null;
          if (selectedClub) navigate("clubs-roster");
          break;
        default:
          break;
      }
    }

    return Object.freeze({
      render,
      setNavigationHandler(handler) {
        navigationHandler = typeof handler === "function" ? handler : null;
      },
      handleClick
    });
  }
};
