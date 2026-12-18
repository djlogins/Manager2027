import test from "node:test";
import assert from "node:assert/strict";
import { clubsModule } from "../js/modules/clubs/module.js";

function createRoot() {
  const listeners = {};
  return {
    innerHTML: "",
    listeners,
    addEventListener(type, callback) { listeners[type] = callback; }
  };
}

function click(root, action, value) {
  root.listeners.click({
    target: {
      closest(selector) {
        return selector === "[data-club-action]"
          ? { dataset: { clubAction: action, value } }
          : null;
      }
    }
  });
}

test("navega de continente a país, competição, clube e elenco", () => {
  const root = createRoot();
  const controller = clubsModule.init();
  const routes = [];
  controller.setNavigationHandler(route => routes.push(route));
  controller.render(root);

  assert.match(root.innerHTML, /África/);
  assert.match(root.innerHTML, /América do Sul/);

  click(root, "continent", "south-america");
  assert.equal(routes.at(-1), "clubs-country");
  controller.render(root, "clubs-country");
  assert.match(root.innerHTML, /Brasil/);

  click(root, "country", "brazil");
  assert.equal(routes.at(-1), "clubs-competitions");
  controller.render(root, "clubs-competitions");
  assert.match(root.innerHTML, /Carioca 2027/);
  assert.match(root.innerHTML, /Brasileirão/);

  click(root, "competition", "carioca-2027");
  assert.equal(routes.at(-1), "clubs-teams");
  controller.render(root, "clubs-teams");
  assert.match(root.innerHTML, /Vasco da Gama/);

  click(root, "club", "vasco");
  assert.equal(routes.at(-1), "clubs-roster");
  controller.render(root, "clubs-roster");
  assert.match(root.innerHTML, /ELENCO DO CLUBE/);
  assert.match(root.innerHTML, /GERAL/);
  assert.match(root.innerHTML, /POT\./);
});

test("competição planejada não exibe clubes fictícios", () => {
  const root = createRoot();
  const controller = clubsModule.init();
  controller.setNavigationHandler(() => {});
  controller.render(root);
  click(root, "continent", "south-america");
  controller.render(root, "clubs-country");
  click(root, "country", "brazil");
  controller.render(root, "clubs-competitions");
  click(root, "competition", "brasileirao-2027");
  controller.render(root, "clubs-teams");
  assert.match(root.innerHTML, /ainda não foram cadastrados/);
});
