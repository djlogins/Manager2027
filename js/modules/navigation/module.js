export const navigationModule = {
  id: "navigation",
  name: "Navegação principal",
  version: "0.4.0",
  init({ registry, diagnostics, careerController, clubsController }) {
    const root = document.querySelector("#app");
    if (!root) throw new Error("Área principal não encontrada.");
    let currentRoute = "home";
    const pages = {
      home: { eyebrow:"PAINEL DO MANAGER", title:"Sua próxima história começa aqui.", description:"Prepare-se para construir seu caminho no futebol. A estrutura do jogo está sendo montada etapa por etapa.", cards:[["NOVA CARREIRA","Crie e acompanhe sua trajetória no futebol.","DISPONÍVEL"],["MINHA EQUIPE","Clubes e elencos estão em construção.","EM DESENVOLVIMENTO"],["COMPETIÇÕES","Campeonatos e temporadas conectados ao modo carreira.","DISPONÍVEL"]] },
      career: { eyebrow:"MODO CARREIRA", title:"Construa sua trajetória.", description:"Aqui ficará o centro da sua carreira.", cards:[] },
      clubs: { eyebrow:"FUTEBOL", title:"Clubes e elenco.", description:"Elencos oficiais em conferência progressiva.", cards:[] },
      competitions: { eyebrow:"TEMPORADAS", title:"Competições.", description:"Campeonatos, tabelas, calendário e resultados.", cards:[["CAMPEONATOS","Carioca 2027 e Paulistão A1 2027.","DISPONÍVEL"],["CALENDÁRIO","Calendário próprio do Manager2027.","DISPONÍVEL"]] },
      more: { eyebrow:"SISTEMA", title:"Central do Manager.", description:"Informações técnicas e ferramentas gerais do aplicativo.", cards:[["CONFIGURAÇÕES","As preferências do jogo serão adicionadas futuramente.","EM BREVE"]] }
    };
    function render(route) {
      currentRoute = pages[route] ? route : "home";
      if (currentRoute === "career" && careerController) careerController.render();
      else if (currentRoute === "clubs" && clubsController) clubsController.render(root);
      else {
        const page = pages[currentRoute];
        const cards = page.cards.map(([title, description, status]) => `
          <article class="feature-card"><div class="feature-card-top"><span class="feature-symbol">⚽</span><span class="feature-status">${status}</span></div><h3>${title}</h3><p>${description}</p></article>`).join("");
        const diagnosticsPanel = currentRoute === "more" ? `
          <section class="system-panel"><div class="section-heading"><span class="eyebrow">CONFERÊNCIA</span><h2>Diagnóstico do sistema</h2></div>
          <ul class="diagnostics">${diagnostics.map(item => `<li><strong class="${item.passed ? "ok" : "fail"}">${item.passed ? "✓" : "!"}</strong><span>${item.label}</span></li>`).join("")}</ul>
          <p class="system-note">Módulos conectados: ${registry.list().join(", ")}</p></section>` : "";
        root.innerHTML = `<section class="welcome-card"><p class="eyebrow">${page.eyebrow}</p><h1>${page.title}</h1><p class="intro">${page.description}</p><div class="status-row"><span class="status-dot"></span><span>Manager2027 • Fundação operacional</span></div></section><section class="feature-grid" aria-label="Áreas do aplicativo">${cards}</section>${diagnosticsPanel}`;
      }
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
