import { createRegistry } from "./registry.js";
import { createEventBus } from "./events.js";
import { createGameState } from "./game-state.js";
import { runDiagnostics } from "./diagnostics.js";
import { systemHealthModule } from "../modules/system-health/module.js";

const registry = createRegistry();
const events = createEventBus();
const gameState = createGameState();
const context = Object.freeze({ registry, events, gameState });
registry.register(systemHealthModule.id, systemHealthModule);

events.on("system:module-ready", ({ name }) => {
  const status = document.querySelector("#boot-status");
  if (status) status.textContent = `${name} conectado. Fundação operacional.`;
});

for (const id of registry.list()) {
  const module = registry.get(id);
  if (typeof module.init === "function") module.init(context);
}

const diagnostics = runDiagnostics({ registry, events });
const diagnosticsList = document.querySelector("#diagnostics");
diagnosticsList.innerHTML = "";
for (const check of diagnostics) {
  const item = document.createElement("li");
  const mark = document.createElement("strong");
  mark.className = check.passed ? "ok" : "";
  mark.textContent = check.passed ? "✓" : "!";
  item.append(mark, document.createTextNode(check.label));
  diagnosticsList.append(item);
}
const moduleList = document.querySelector("#module-list");
moduleList.innerHTML = "";
for (const id of registry.list()) {
  const chip = document.createElement("span");
  chip.className = "module-chip";
  chip.textContent = id;
  moduleList.append(chip);
}
gameState.setStatus(diagnostics.every(item => item.passed) ? "ready" : "degraded");
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}