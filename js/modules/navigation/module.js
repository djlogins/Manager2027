import { brazilianNationalCompetitions } from "../../data/brazilian-national-competitions.js";
const PAGE_TITLES = {
  home: "Painel inicial",
  about: "Sobre o jogo",
  career: "Modo Carreira",
  "career-menu": "Modo Carreira",
  "career-new": "Nova Carreira",
  "career-load": "Carregar Carreira",
  "career-active": "Minha Carreira",
  "career-dashboard": "Painel da Carreira",
  "career-match": "Preparação da Partida",
  "career-area-overview": "Visão geral",
  "career-area-squad": "Meu elenco",
  "career-area-squad-plantel": "Plantel",
  "career-area-squad-contracts": "Contratos do elenco",
  "career-area-squad-development": "Desenvolvimento do atleta",
  "career-area-squad-training": "Treinamento individual",
  "career-area-squad-medical": "Departamento médico",
  "career-area-squad-stats": "Estatísticas do elenco",
  "career-area-tactics": "Táticas e escalação",
  "career-area-training": "Treinamentos",
  "career-area-market": "Mercado",
  "career-area-finance": "Finanças",
  "career-area-calendar": "Calendário",
  "career-area-competitions": "Competições",
  "career-area-rankings": "Rankings oficiais",
  "career-area-staff": "Comissão técnica",
  "career-area-scouting": "Observação e olheiros",
  "career-area-youth": "Categorias de base",
  "career-area-club": "Clube",
  "career-area-board": "Carreira do Treinador",
  "career-area-inbox": "Central de mensagens",
  "career-area-inbox-archived": "Mensagens arquivadas",
  "career-area-settings": "Configurações",
  clubs: "Clubes e elencos",
  "clubs-country": "Seleção de país",
  "clubs-competitions": "Competições do país",
  "clubs-teams": "Clubes participantes",
  "clubs-roster": "Elenco do clube",
  competitions: "Competições",
  more: "Central do Manager"
};

export const navigationModule = {
  id: "navigation",
  name: "Navegação principal",
  version: "0.5.0",
  init({ registry, diagnostics, careerController, clubsController }) {
    const root = document.querySelector("#app");
    const navigation = document.querySelector(".app-navigation");
    const currentLabel = document.querySelector("#navigation-current");
    if (!root) throw new Error("Área principal não encontrada.");

    let currentRoute = "home";
    const history = [];
    careerController?.setNavigationHandler?.(route => render(route, { push: true }));
    clubsController?.setNavigationHandler?.(route => render(route, { push: true }));

    const pages = {
      home: {
        eyebrow: "PAINEL DO MANAGER",
        title: "O futebol está nas suas mãos.",
        description: "Escolha por onde começar sua jornada no Manager2027.",
        cards: [
          ["MODO CARREIRA", "Crie seu treinador, escolha um clube e construa sua história.", "career-menu", "PRINCIPAL"],
          ["SOBRE O JOGO", "Conheça o projeto, sua proposta e o que estamos construindo.", "about", "INFORMAÇÕES"],
          ["CLUBES E ELENCOS", "Consulte os clubes e os jogadores cadastrados.", "clubs", "FUTEBOL"],
          ["COMPETIÇÕES", "Acompanhe os campeonatos e as temporadas do jogo.", "competitions", "TEMPORADAS"]
        ]
      },
      "career-menu": {
        eyebrow: "MODO CARREIRA",
        title: "Como deseja começar?",
        description: "Crie uma nova trajetória ou continue uma carreira que já está salva neste aparelho.",
        cards: [
          ["NOVA CARREIRA", "Configure seu treinador, escolha a competição e assuma um clube.", "career-new", "COMEÇAR"],
          ["CARREGAR CARREIRA", "Acesse seus cinco espaços de salvamento e continue de onde parou.", "career-load", "MEUS SAVES"]
        ]
      },
      about: {
        eyebrow: "MANAGER2027",
        title: "Um novo caminho no futebol.",
        description: "O Manager2027 é um projeto independente de jogo de gestão de futebol, desenvolvido para oferecer uma experiência mobile de treinador e administração de clubes.",
        cards: []
      },
      competitions: {
        eyebrow: "TEMPORADAS",
        title: "Competições.",
        description: "Campeonatos, tabelas, calendário e resultados.",
        cards: [
          ["CAMPEONATO CARIOCA", "Temporada estadual 2027, fases e classificação.", "competitions", "DISPONÍVEL"],
          ["PAULISTÃO A1", "Temporada estadual 2027, fases e classificação.", "competitions", "DISPONÍVEL"],
          ...brazilianNationalCompetitions.map(competition => [
            competition.shortName.toUpperCase(),
            competition.tier === "Cup"
              ? `${competition.participantCount} clubes • ${competition.phases} fases eliminatórias.`
              : `${competition.participantCount} clubes • ${competition.rounds ?? "formato em definição"} rodadas.`,
            "competitions",
            competition.status === "available" ? "DISPONÍVEL" : competition.status === "in-development" ? "EM DESENVOLVIMENTO" : "PLANEJADO"
          ])
        ]
      },
      more: {
        eyebrow: "SISTEMA",
        title: "Central do Manager.",
        description: "Informações técnicas e ferramentas gerais do aplicativo.",
        cards: [["CONFIGURAÇÕES", "As preferências do jogo serão adicionadas futuramente.", "more", "EM BREVE"]]
      }
    };

    function updateNavigation() {
      if (currentLabel) currentLabel.textContent = PAGE_TITLES[currentRoute] ?? "Manager2027";
      const backButton = navigation?.querySelector("[data-nav-back]");
      if (backButton) backButton.disabled = history.length === 0;
      navigation?.classList.toggle("is-home", currentRoute === "home");
    }

    function render(route, { push = false } = {}) {
      const nextRoute = PAGE_TITLES[route] ? route : "home";
      if (push && nextRoute !== currentRoute) history.push(currentRoute);
      currentRoute = nextRoute;

      if (currentRoute === "career-new" && careerController) {
        careerController.renderCreate();
      } else if (currentRoute === "career-load" && careerController) {
        careerController.renderSaved();
      } else if (currentRoute === "career-active" && careerController) {
        careerController.render("active");
      } else if (currentRoute === "career-dashboard" && careerController) {
        careerController.render("dashboard");
      } else if (currentRoute === "career-match" && careerController) {
        careerController.render("career-match");
      } else if (currentRoute.startsWith("career-area-") && careerController) {
        careerController.render(currentRoute);
      } else if (currentRoute.startsWith("clubs") && clubsController) {
        clubsController.render(root, currentRoute);
      } else {
        const page = pages[currentRoute] ?? pages.home;
        const cards = page.cards.map(([title, description, target, status]) => `
          <button type="button" class="feature-card feature-card-button" data-route="${target}">
            <span class="feature-card-top"><span class="feature-symbol" aria-hidden="true">⚽</span><span class="feature-status">${status}</span></span>
            <strong>${title}</strong><span>${description}</span>
          </button>`).join("");
        const diagnosticsPanel = currentRoute === "more" ? `
          <section class="system-panel"><div class="section-heading"><span class="eyebrow">CONFERÊNCIA</span><h2>Diagnóstico do sistema</h2></div>
          <ul class="diagnostics">${diagnostics.map(item => `<li><strong class="${item.passed ? "ok" : "fail"}">${item.passed ? "✓" : "!"}</strong><span>${item.label}</span></li>`).join("")}</ul>
          <p class="system-note">Módulos conectados: ${registry.list().join(", ")}</p></section>` : "";
        const aboutNote = currentRoute === "about" ? `
          <section class="system-panel about-panel">
            <h2>O que queremos construir</h2>
            <p>Um jogo em que você possa assumir o comando de um clube, montar seu elenco, negociar jogadores, administrar as finanças, disputar campeonatos e acompanhar a evolução da sua equipe.</p>
            <p>O desenvolvimento acontece por etapas. Novas funções são adicionadas e testadas sem perder o que já foi construído.</p>
          </section>` : "";
        root.innerHTML = `
          <section class="welcome-card">
            <p class="eyebrow">${page.eyebrow}</p>
            <h1>${page.title}</h1>
            <p class="intro">${page.description}</p>
            ${currentRoute === "home" ? '<div class="status-row"><span class="status-dot"></span><span>Manager2027 • Projeto em desenvolvimento</span></div>' : ""}
          </section>
          ${cards ? `<section class="feature-grid" aria-label="Áreas do aplicativo">${cards}</section>` : ""}
          ${aboutNote}
          ${diagnosticsPanel}`;
      }
      updateNavigation();
    }

    root.addEventListener("click", event => {
      const button = event.target.closest("[data-route]");
      if (button) render(button.dataset.route, { push: true });
    });

    navigation?.addEventListener("click", event => {
      if (event.target.closest("[data-nav-home]")) {
        history.length = 0;
        render("home");
        return;
      }
      if (event.target.closest("[data-nav-back]") && history.length) {
        const previousRoute = history.pop();
        render(previousRoute);
      }
    });

    render("home");
  }
};
