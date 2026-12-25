import test from "node:test";
import assert from "node:assert/strict";
import { navigationModule } from "../js/modules/navigation/module.js";

function element() {
  const listeners = {};
  const classes = new Set();
  return {
    listeners,
    innerHTML: "",
    textContent: "",
    disabled: false,
    addEventListener(type, callback) { listeners[type] = callback; },
    querySelector(selector) { return selector === "[data-nav-back]" ? this.backButton : null; },
    classList: { toggle(name, force) { if (force) classes.add(name); else classes.delete(name); } }
  };
}

test("as telas internas de Clubes e Elencos usam o voltar global", () => {
  const root = element();
  const navigation = element();
  const label = element();
  navigation.backButton = element();
  globalThis.document = {
    querySelector(selector) {
      if (selector === "#app") return root;
      if (selector === ".app-navigation") return navigation;
      if (selector === "#navigation-current") return label;
      return null;
    }
  };
  const rendered = [];
  let navigateClubs;
  navigationModule.init({
    registry: { list: () => ["navigation", "clubs"] },
    diagnostics: [],
    clubsController: {
      render(_root, route) { rendered.push(route); },
      setNavigationHandler(handler) { navigateClubs = handler; }
    }
  });

  navigateClubs("clubs");
  navigateClubs("clubs-country");
  assert.equal(label.textContent, "Seleção de país");
  assert.equal(rendered.at(-1), "clubs-country");
  assert.equal(navigation.backButton.disabled, false);

  navigation.listeners.click({ target: { closest: selector => selector === "[data-nav-back]" ? {} : null } });
  assert.equal(label.textContent, "Clubes e elencos");
  assert.equal(rendered.at(-1), "clubs");
});
