import { createRegistry } from "./registry.js";
import { createEventBus } from "./events.js";
import { createGameState } from "./game-state.js";
import { runDiagnostics } from "./diagnostics.js";
import { systemHealthModule } from "../modules/system-health/module.js";
import { navigationModule } from "../modules/navigation/module.js";
import { careerModule } from "../modules/career/module.js";
import { clubsModule } from "../modules/clubs/module.js";
const APP_VERSION = "0.11.0";
const registry=createRegistry(),events=createEventBus(),gameState=createGameState();
const context=Object.freeze({registry,events,gameState});
registry.register(systemHealthModule.id,systemHealthModule);
registry.register(navigationModule.id,navigationModule);
registry.register(careerModule.id,careerModule);
registry.register(clubsModule.id,clubsModule);
events.on("system:module-ready",({name})=>{document.title="Manager 2027";const version=document.querySelector("#app-version");if(version)version.textContent=APP_VERSION;document.documentElement.dataset.systemStatus=name?"ready":"starting";});
for(const id of registry.list()){const module=registry.get(id);if(id===navigationModule.id||id===careerModule.id)continue;if(typeof module.init==="function")module.init(context);}
const diagnostics=runDiagnostics({registry,events});
const careerController=careerModule.init({gameState});
const clubsController=clubsModule.init(context);
navigationModule.init({registry,diagnostics,careerController,clubsController});
gameState.setStatus(diagnostics.every(item=>item.passed)?"ready":"degraded");
if("serviceWorker"in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));}
