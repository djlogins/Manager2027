export const navigationModule = {
  id: "navigation",
  name: "Navegação principal",
  version: "0.3.0",
  init({ registry, diagnostics, careerController }) {
    const root = document.querySelector("#app");
    if (!root) throw new Error("Área principal não encontrada.");
    let currentRoute = "home";

    const pages = {
      home: {
        eyebrow: "PAINEL DO MANAGER",
        title: "Sua próxima história começa aqui.",
        description: "Prepare-se para construir seu caminho no futebol. A estrutura do jogo está sendo montada etapa por etapa.",
        cards: [
          ["NOVA CARREIRA", "O modo carreira será desenvolvido nas próximas etapas.", "EM BREVE"],
          ["MINHA EQUIPE", "Clubes, elenco e comissão técnica terão seus próprios espaços.", "EM BREVE"],
          ["COMPETIÇÕES", "Campeonatos e temporadas serão conectados ao modo carreira.", "EM BREVE"]
        ]
      },
      career: {
        eyebrow: "MODO CARREIRA",
        title: "Construa sua trajetória.",
        description: "Aqui ficará o centro da sua carreira: começar uma nova jornada, continuar um save e acompanhar sua evolução.",
        cards: [["NOVA CARREIRA", "A criação de carreira ainda não está disponível.", "EM DESENVOLVIMENTO"], ["CONTINUAR", "Ainda não há carreiras salvas.", "INDISPONÍVEL"]]
      },
      clubs: {
        eyebrow: "FUTEBOL",
        title: "Clubes e elenco.",
        description: "Este espaço receberá os clubes, jogadores, comissão técnica e informações das equipes.",
        cards: [["CLUBES", "Cadastro e seleção de clubes serão adicionados em uma etapa própria.", "EM BREVE"], ["ELENCO", "Jogadores, posições e atributos ainda serão implementados.", "EM BREVE"]]
      },
      competitions: {
        eyebrow: "TEMPORADAS",
        title: "Competições.",
        description: "Campeonatos, tabelas, calendário e resultados serão organizados aqui.",
        cards: [["CAMPEONATOS", "Estrutura das competições em planejamento.", "EM BREVE"], ["CALENDÁRIO", "As datas e rodadas serão conectadas ao motor de temporadas.", "EM BREVE"]]
      },
      more: {
        eyebrow: "SISTEMA",
        title: "Central do Manager.",
        description: "Informações técnicas e ferramentas gerais do aplicativo.",
        cards: [["CONFIGURAÇÕES", "As preferências do jogo serão adicionadas futuramente.", "EM BREVE"]]
      }
    };

    function render(route) {
      currentRoute = pages[route] ? route : "home";
      if (currentRoute === "career" && careerController) {
        careerController.render();
        return;
      }
      const page = pages[currentRoute];
      const cards = page.cards.map(([title, description, status]) => `
        <article class="feature-card">
          <div class="feature-card-top"><span class="feature-symbol">⚽</span><span class="feature-status">${status}</span></div>
          <h3>${title}</h3>
          <p>${description}</p>
        </article>`).join("");

      const diagnosticsPanel = currentRoute === "more" ? `
        <section class="system-panel">
          <div class="section-heading"><span class="eyebrow">CONFERÊNCIA</span><h2>Diagnóstico do sistema</h2></div>
          <ul class="diagnostics">${diagnostics.map(item => `<li><strong class="${item.passed ? "ok" : "fail"}">${item.passed ? "✓" : "!"}</strong><span>${item.label}</span></li>`).join("")}</ul>
          <p class="system-note">Módulos conectados: ${registry.list().join(", ")}</p>
        </section>` : "";

      root.innerHTML = `
        <section class="welcome-card">
          <p class="eyebrow">${page.eyebrow}</p>
          <h1>${page.title}</h1>
          <p class="intro">${page.description}</p>
          <div class="status-row"><span class="status-dot"></span><span>Manager2027 • Fundação operacional</span></div>
        </section>
        <section class="feature-grid" aria-label="Áreas do aplicativo">${cards}</section>
        ${diagnosticsPanel}`;

      document.querySelectorAll("[data-route]").forEach(button => {
        const active = button.dataset.route === currentRoute;
        button.classList.toggle("active", active);
        button.setAttribute("aria-current", active ? "page" : "false");
      });
    }

    document.querySelector(".bottom-nav")?.addEventListener("click", event => {
      const button = event.target.closest("[data-route]");
      if (button) render(button.dataset.route);
    });

    render("home");
  }
};
