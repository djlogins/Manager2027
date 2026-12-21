import { clubs } from "../../data/clubs.js";
import { getCountriesForContinent, getCountryById, getCompetitionsForCountry, footballContinents } from "../../data/football-geography.js";
import { playerMarketEngine } from "../../data/rosters/index.js";
import { renderClubCrest } from "../../ui/club-crest.js";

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

    function choiceCard(action, id, name, description = "", status = "", crestClubId = null) {
      return `<button type="button" class="clubs-choice-card" data-club-action="${action}" data-value="${escapeHtml(id)}">
        <span class="clubs-choice-icon">${crestClubId ? renderClubCrest(crestClubId, { className: "club-crest club-crest-list" }) : "⚽"}</span>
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
            return choiceCard("club", club.id, club.name, roster.length ? `${roster.length} jogadores mapeados` : "Elenco em cadastramento", roster.length ? "VER ELENCO" : "EM BREVE", club.id);
          }).join("")}</div>` : '<p class="career-muted">Os clubes desta competição ainda não foram cadastrados no Manager2027.</p>'}
        </section>`;
    }


    const attributeLabels = { pace:"Velocidade",shooting:"Finalização",passing:"Passe",dribbling:"Drible",defending:"Defesa",physical:"Físico",diving:"Defesas",handling:"Manejo",kicking:"Reposição",reflexes:"Reflexos",speed:"Agilidade",positioning:"Posicionamento" };
    const contractLabels = { confirmed:"Contrato confirmado",candidate:"Situação em avaliação",youth:"Jogador da base",departed:"Fora do clube","loaned-out":"Emprestado",free:"Sem contrato" };
    function portraitCoordinates(key) {
      const value=String(key||"player");
      let hash=2166136261;
      for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
      const index=(hash>>>0)%16,column=index%4,row=Math.floor(index/4);
      return {index,x:column*100/3,y:row*100/3};
    }
    function initials(name) { return String(name || "Jogador").trim().split(/\\s+/).slice(0,2).map(part=>part[0]||"").join("").toUpperCase(); }
    function renderAttributeGroup(title, entries) {
      if (!entries.length) return "";
      return `<section class="player-profile-attribute-group"><h4>${escapeHtml(title)}</h4><div>${entries.map(([label,value])=>`<span><small>${escapeHtml(label)}</small><strong>${value}</strong></span>`).join("")}</div></section>`;
    }
    function renderPlayerProfile(player) {
      if (!player) return "";
      const position=positionLabels[player.position]||"Posição em conferência";
      const attrs=player.attributes&&typeof player.attributes==="object"?player.attributes:{};
      const goalkeeper=player.position==="GOL";
      const groups=goalkeeper?[["Goleiro",["diving","handling","kicking","reflexes","speed","positioning"]]]:[["Ataque e criação",["shooting","passing","dribbling"]],["Defesa e físico",["defending","physical","pace"]]];
      const attributeHtml=groups.map(([title,keys])=>renderAttributeGroup(title,keys.filter(k=>Number.isInteger(attrs[k])).map(k=>[attributeLabels[k],attrs[k]]))).join("");
      const extra=[["Nacionalidade",player.nationality||player.country],["Nascimento",player.birthDate],["Altura",Number.isFinite(player.heightCm)?player.heightCm+" cm":null],["Peso",Number.isFinite(player.weightKg)?player.weightKg+" kg":null],["Pé dominante",player.preferredFoot]].filter(([,v])=>v!=null&&v!=="");
      const history=Array.isArray(player.history)?player.history:[];
      const historyHtml=history.length?`<section class="player-profile-section"><h3>Histórico de movimentações</h3><ul>${history.map(item=>`<li>${escapeHtml(item.type||"Movimentação")}${item.effectiveDate?" • "+escapeHtml(item.effectiveDate):""}</li>`).join("")}</ul></section>`:"";
      const stats=player.seasonStats&&typeof player.seasonStats==="object"?player.seasonStats:null;
      const statFields=[["Jogos","appearances"],["Gols","goals"],["Assistências","assists"],["Amarelos","yellowCards"],["Vermelhos","redCards"]];
      const statsHtml=stats?`<section class="player-profile-section"><h3>Estatísticas da temporada</h3><div class="player-profile-stats">${statFields.filter(([,k])=>Number.isFinite(stats[k])).map(([label,k])=>`<span><strong>${stats[k]}</strong><small>${label}</small></span>`).join("")}</div></section>`:"";
      return `<div class="player-profile-backdrop" data-player-modal-backdrop><section class="player-profile-modal" role="dialog" aria-modal="true" aria-labelledby="player-profile-name" tabindex="-1">
        <button type="button" class="player-profile-close" data-player-modal-close aria-label="Fechar ficha">×</button>
        <header class="player-profile-header"><div class="player-profile-avatar" data-portrait-key="${escapeHtml(player.portraitKey||player.id)}" data-portrait-index="${portraitCoordinates(player.portraitKey||player.id).index}" style="--portrait-x:${portraitCoordinates(player.portraitKey||player.id).x}%;--portrait-y:${portraitCoordinates(player.portraitKey||player.id).y}%" role="img" aria-label="Retrato ilustrado de ${escapeHtml(player.name)}"><span>${escapeHtml(initials(player.name))}</span></div><div><p class="eyebrow">FICHA DO JOGADOR</p><h2 id="player-profile-name">${escapeHtml(player.name)}</h2><p>${escapeHtml(position)} • ${player.age??"Idade pendente"} anos</p><small>${escapeHtml(selectedClub?.name||"Clube não identificado")}</small></div></header>
        <div class="player-profile-ratings"><span><strong>${Number.isInteger(player.overall)?player.overall:"—"}</strong><small>GERAL</small></span><span><strong>${Number.isInteger(player.potential)?player.potential:"—"}</strong><small>POTENCIAL</small></span><span><strong>${Number.isInteger(player.shirtNumber)?player.shirtNumber:"—"}</strong><small>CAMISA</small></span></div>
        <p class="player-profile-status">${escapeHtml(contractLabels[player.contractStatus]||"Vínculo em conferência")}</p>
        <section class="player-profile-section"><h3>Informações</h3><div class="player-profile-details"><span><small>Nome completo</small><strong>${escapeHtml(player.fullName||player.name)}</strong></span><span><small>Posição</small><strong>${escapeHtml(position)}</strong></span>${extra.map(([label,value])=>`<span><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong></span>`).join("")}</div></section>
        ${attributeHtml?`<section class="player-profile-section"><h3>Atributos</h3>${attributeHtml}</section>`:'<p class="career-muted">Atributos detalhados ainda não cadastrados para este jogador.</p>'}
        ${statsHtml}${historyHtml}<p class="player-profile-note">Campos não cadastrados não são inventados. Este espaço está preparado para receber sprites ou fotos individuais.</p>
      </section></div>`;
    }
    function closePlayerProfile() { const modal=activeRoot?.querySelector?.(".player-profile-backdrop"); if(modal) modal.remove(); }
    function handleProfileKeydown(event) { if(event.key==="Escape") closePlayerProfile(); }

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
        return `<button type="button" class="clubs-player-row" data-player-id="${escapeHtml(player.id)}" aria-haspopup="dialog" aria-label="Abrir ficha de ${escapeHtml(player.name)}">
          <span class="clubs-player-shirt">${Number.isInteger(player.shirtNumber) ? player.shirtNumber : "—"}</span>
          <span class="clubs-player-main"><strong>${escapeHtml(player.name)}</strong><small>${escapeHtml(positionLabels[player.position] || "Posição em conferência")} • ${player.age ?? "Idade pendente"} anos • ${player.squadCategory === "sub20" ? "Sub-20" : player.squadCategory === "sub17" ? "Sub-17" : "Profissional"}</small><small class="clubs-player-status ${available ? "is-available" : "is-unavailable"}">${available ? "Disponível para escalação" : player.contractStatus === "departed" || player.contractStatus === "loaned-out" ? "Fora do elenco atual" : "Em avaliação"}</small></span>
          <span class="clubs-player-ratings"><strong>${Number.isInteger(player.overall) ? player.overall : "—"}</strong><small>GERAL</small></span>
          <span class="clubs-player-ratings"><strong>${Number.isInteger(player.potential) ? player.potential : "—"}</strong><small>POT.</small></span>
        </button>`;
      }).join("");
      root.innerHTML = pageHeader("ELENCO DO CLUBE", selectedClub?.name || "Clube", "Jogadores cadastrados individualmente no Manager2027.", breadcrumb)
        + `<section class="system-panel">
          <div class="clubs-roster-summary"><strong>${roster.length}</strong><span>jogadores no cadastro atual</span><strong>${selectableIds.size}</strong><span>disponíveis para escalação</span></div>
          ${roster.length ? `<div class="clubs-player-list"><div class="clubs-player-head"><span>CAMISA</span><span>JOGADOR / POSIÇÃO</span><span>GERAL</span><span>POT.</span></div>${players}</div>` : '<p class="career-muted">O elenco deste clube ainda não foi cadastrado. O espaço já está preparado para receber os jogadores.</p>'}
          <p class="career-muted">Toque em um jogador para abrir sua ficha individual. GERAL representa a capacidade atual; POT. é uma projeção de potencial.</p>
        </section>`;
    }

    function render(root, route = "clubs") {
      if (!root) return;
      activeRoot = root;
      if (!rootListenerAttached) {
        root.addEventListener("click", handleClick);
        root.addEventListener("keydown", handleProfileKeydown);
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
      if (event.target.closest("[data-player-modal-close]") || event.target.classList?.contains("player-profile-backdrop")) { closePlayerProfile(); return; }
      const playerRow=event.target.closest("[data-player-id]");
      if(playerRow) {
        const player=playerMarketEngine.getClubRoster(selectedClub?.id).find(item=>item.id===playerRow.dataset.playerId);
        if(player) { closePlayerProfile(); activeRoot.insertAdjacentHTML("beforeend",renderPlayerProfile(player)); activeRoot.querySelector(".player-profile-modal")?.focus(); }
        return;
      }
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
