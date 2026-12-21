import { createRegistry } from "./registry.js";
import { createEventBus } from "./events.js";
import { createGameState } from "./game-state.js";
import { runDiagnostics } from "./diagnostics.js";
import { systemHealthModule } from "../modules/system-health/module.js";
import { navigationModule } from "../modules/navigation/module.js";
import { careerModule } from "../modules/career/module.js";
import { clubsModule } from "../modules/clubs/module.js";
const APP_VERSION = "0.50.0";
const registry=createRegistry(),events=createEventBus(),gameState=createGameState();
const context=Object.freeze({registry,events,gameState});
registry.register(systemHealthModule.id,systemHealthModule);
registry.register(navigationModule.id,navigationModule);
registry.register(careerModule.id,careerModule);
registry.register(clubsModule.id,clubsModule);
function showStartupError(error) {
  console.error("Manager2027 startup error:", error);
  const root = document.querySelector("#app");
  if (!root) return;
  const message = error instanceof Error ? error.message : String(error);
  const details = error instanceof Error ? error.stack ?? message : message;
  root.innerHTML = "";
  const panel = document.createElement("section");
  panel.className = "welcome-card";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "FALHA NA INICIALIZAÇÃO";
  const heading = document.createElement("h1");
  heading.textContent = "O Manager2027 não conseguiu iniciar.";
  const description = document.createElement("p");
  description.className = "intro";
  description.textContent = message;
  const disclosure = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Detalhes técnicos para diagnóstico";
  const pre = document.createElement("pre");
  pre.style.whiteSpace = "pre-wrap";
  pre.style.overflowWrap = "anywhere";
  pre.textContent = details;
  disclosure.append(summary, pre);
  panel.append(eyebrow, heading, description, disclosure);
  root.append(panel);
  document.documentElement.dataset.systemStatus = "error";
}

window.addEventListener("error", event => {
  if (event.error) showStartupError(event.error);
});
window.addEventListener("unhandledrejection", event => showStartupError(event.reason));

events.on("system:module-ready",({name})=>{document.title="Manager 2027";const version=document.querySelector("#app-version");if(version)version.textContent=APP_VERSION;document.documentElement.dataset.systemStatus=name?"ready":"starting";});
try {
  for(const id of registry.list()){const module=registry.get(id);if(id===navigationModule.id||id===careerModule.id)continue;if(typeof module.init==="function")module.init(context);}
  const diagnostics=runDiagnostics({registry,events});
  const careerController=careerModule.init({gameState});
  const clubsController=clubsModule.init(context);
  navigationModule.init({registry,diagnostics,careerController,clubsController});
  gameState.setStatus(diagnostics.every(item=>item.passed)?"ready":"degraded");
} catch (error) {
  showStartupError(error);
}
if("serviceWorker"in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js",{updateViaCache:"none"}).then(registration=>registration.update()).catch(error=>console.warn("Service worker registration failed:",error)));}
