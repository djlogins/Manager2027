const CACHE_PREFIX = "manager2027-shell-";
const CACHE_NAME = `${CACHE_PREFIX}v88`;
const APP_SHELL = [
  "./","./index.html","./css/global.css","./js/core/app.js","./js/core/registry.js",
  "./js/core/events.js","./js/core/game-state.js","./js/core/diagnostics.js",
  "./js/modules/system-health/module.js","./js/modules/navigation/module.js","./js/modules/career/module.js","./js/modules/clubs/module.js",
  "./js/core/career-storage.js","./js/core/career-time.js","./js/core/career-selection.js","./js/core/match-engine.js","./js/core/match-simulation.js","./js/core/match-lineup.js","./js/core/match-preparation.js","./js/core/match-availability.js","./js/core/match-live-engine.js","./js/core/match-live-result.js","./js/modules/career/match-view.js","./js/modules/career/match-live-view.js","./js/core/season-engine.js","./js/core/calendar-engine.js","./js/core/competition-progress.js","./js/core/national-qualification.js","./js/core/roster-engine.js","./js/core/player-attributes.js",
  "./js/data/clubs.js","./js/data/football-geography.js","./js/data/rosters/vasco.js","./js/data/rosters/flamengo.js","./js/data/rosters/botafogo.js","./js/data/rosters/fluminense.js","./js/data/rosters/americano.js","./js/data/rosters/bangu.js","./js/data/rosters/volta-redonda.js","./js/data/rosters/nova-iguacu.js","./js/data/rosters/madureira.js","./js/data/rosters/boavista.js","./js/data/rosters/portuguesa-rj.js","./js/data/rosters/sampaio-correa-rj.js","./js/data/competitions.js","./js/data/competition-rules.js","./js/data/fixtures-2027.js",
  "./manifest.webmanifest","./icons/manager2027.svg","./assets/player-portraits.svg"
];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));self.skipWaiting();});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))));self.clients.claim();});
self.addEventListener("fetch",event=>{if(event.request.method!=="GET")return;const requestUrl=new URL(event.request.url);const scopeUrl=new URL(self.registration.scope);if(requestUrl.origin!==scopeUrl.origin||!requestUrl.pathname.startsWith(scopeUrl.pathname))return;event.respondWith(caches.open(CACHE_NAME).then(async cache=>{try{const response=await fetch(new Request(event.request,{cache:"no-store"}));if(response.ok)await cache.put(event.request,response.clone());return response;}catch(error){const cached=await cache.match(event.request);if(cached)return cached;throw error;}}));});
