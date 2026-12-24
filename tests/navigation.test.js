import test from "node:test";
import assert from "node:assert/strict";
import { navigationModule } from "../js/modules/navigation/module.js";

function createElement() {
  const listeners = {};
  const classes = new Set();
  return {
    innerHTML: "",
    textContent: "",
    disabled: false,
    dataset: {},
    listeners,
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
      toggle(name, force) {
        const enabled = force ?? !classes.has(name);
        if (enabled) classes.add(name);
        else classes.delete(name);
        return enabled;
      }
    },
    addEventListener(type, callback) { listeners[type] = callback; },
    querySelector(selector) {
      if (selector === "[data-nav-back]") return this.backButton;
      return null;
    },
    closest(selector) {
      if (selector === "[data-route]" && this.dataset.route) return this;
      if (selector === "[data-nav-home]" && this.isHome) return this;
      if (selector === "[data-nav-back]" && this.isBack) return this;
      return null;
    }
  };
}

function setup() {
  const root = createElement();
  const navigation = createElement();
  const currentLabel = createElement();
  navigation.backButton = createElement();
  globalThis.document = {
    querySelector(selector) {
      if (selector === "#app") return root;
      if (selector === ".app-navigation") return navigation;
      if (selector === "#navigation-current") return currentLabel;
      return null;
    }
  };
  const registry = { list: () => ["navigation", "career", "clubs"] };
  const diagnostics = [{ label: "Módulos registrados", passed: true }];
  let careerRenders = 0;
  let careerCreateRenders = 0;
  let careerSavedRenders = 0;
  let careerDashboardRenders = 0;
  let careerAreaRenders = 0;
  let clubsRenders = 0;
  navigationModule.init({
    registry,
    diagnostics,
    careerController: { render(view) { if (view === "active") careerRenders++; if (view === "dashboard") careerDashboardRenders++; if (view.startsWith("career-area-")) careerAreaRenders++; }, renderCreate() { careerCreateRenders++; }, renderSaved() { careerSavedRenders++; }, setNavigationHandler(handler) { this.navigationHandler = handler; } },
    clubsController: { render() { clubsRenders++; } }
  });
  return { root, navigation, currentLabel, getCareerRenders: () => careerRenders, getCareerCreateRenders: () => careerCreateRenders, getCareerSavedRenders: () => careerSavedRenders, getCareerDashboardRenders: () => careerDashboardRenders, getCareerAreaRenders: () => careerAreaRenders, getClubsRenders: () => clubsRenders };
}

test("abre no painel inicial com entrada para Modo Carreira e Sobre o jogo", () => {
  const app = setup();
  assert.match(app.root.innerHTML, /O futebol está nas suas mãos/);
  assert.match(app.root.innerHTML, /MODO CARREIRA/);
  assert.match(app.root.innerHTML, /SOBRE O JOGO/);
  assert.equal(app.currentLabel.textContent, "Painel inicial");
  assert.equal(app.navigation.backButton.disabled, true);
});

test("abre Sobre o jogo e permite voltar à tela anterior", () => {
  const app = setup();
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "about" } } : null } });
  assert.match(app.root.innerHTML, /Um novo caminho no futebol/);
  assert.equal(app.currentLabel.textContent, "Sobre o jogo");
  assert.equal(app.navigation.backButton.disabled, false);
  app.navigation.listeners.click({ target: { closest: selector => selector === "[data-nav-back]" ? {} : null } });
  assert.match(app.root.innerHTML, /O futebol está nas suas mãos/);
  assert.equal(app.navigation.backButton.disabled, true);
});

test("abre o menu do Modo Carreira e separa nova carreira de carregamento", () => {
  const app = setup();
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-menu" } } : null } });
  assert.match(app.root.innerHTML, /NOVA CARREIRA/);
  assert.match(app.root.innerHTML, /CARREGAR CARREIRA/);
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-new" } } : null } });
  assert.equal(app.getCareerCreateRenders(), 1);
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-load" } } : null } });
  assert.equal(app.getCareerSavedRenders(), 1);
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-dashboard" } } : null } });
  assert.equal(app.getCareerDashboardRenders(), 1);
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-area-market" } } : null } });
  assert.equal(app.getCareerAreaRenders(), 1);
});

test("encaminha para os módulos existentes de carreira e clubes", () => {
  const app = setup();
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "career-active" } } : null } });
  assert.equal(app.getCareerRenders(), 1);
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "clubs" } } : null } });
  assert.equal(app.getClubsRenders(), 1);
});

test("o botão Início limpa o histórico de navegação", () => {
  const app = setup();
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "about" } } : null } });
  app.navigation.listeners.click({ target: { closest: selector => selector === "[data-nav-home]" ? {} : null } });
  assert.match(app.root.innerHTML, /O futebol está nas suas mãos/);
  assert.equal(app.navigation.backButton.disabled, true);
});

test("página de competições apresenta as divisões nacionais e a Copa do Brasil com status transparente", () => {
  const app = setup();
  app.root.listeners.click({ target: { closest: selector => selector === "[data-route]" ? { dataset: { route: "competitions" } } : null } });
  assert.match(app.root.innerHTML, /BRASILEIRÃO SÉRIE A/);
  assert.match(app.root.innerHTML, /BRASILEIRÃO SÉRIE B/);
  assert.match(app.root.innerHTML, /BRASILEIRÃO SÉRIE C/);
  assert.match(app.root.innerHTML, /BRASILEIRÃO SÉRIE D/);
  assert.match(app.root.innerHTML, /COPA DO BRASIL/);
  assert.match(app.root.innerHTML, /EM DESENVOLVIMENTO/);
  assert.match(app.root.innerHTML, /PLANEJADO/);
});
