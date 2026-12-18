// Catálogo central dos 12 elencos profissionais do Carioca 2027.
import { createRosterEngine } from "../../core/roster-engine.js";
import { createPlayerMarketEngine } from "../../core/player-market-engine.js";
import { clubs } from "../clubs.js";
import { vascoRoster } from "./vasco.js";
import { flamengoRoster } from "./flamengo.js";
import { botafogoRoster } from "./botafogo.js";
import { fluminenseRoster } from "./fluminense.js";
import { americanoRoster } from "./americano.js";
import { banguRoster } from "./bangu.js";
import { voltaRedondaRoster } from "./volta-redonda.js";
import { novaIguacuRoster } from "./nova-iguacu.js";
import { madureiraRoster } from "./madureira.js";
import { boavistaRoster } from "./boavista.js";
import { portuguesaRjRoster } from "./portuguesa-rj.js";
import { sampaioCorreaRjRoster } from "./sampaio-correa-rj.js";

export const rosterEngine = createRosterEngine([
  vascoRoster, flamengoRoster, botafogoRoster, fluminenseRoster,
  americanoRoster, banguRoster, voltaRedondaRoster, novaIguacuRoster,
  madureiraRoster, boavistaRoster, portuguesaRjRoster, sampaioCorreaRjRoster
]);

// O cadastro global compartilha os mesmos perfis dos elencos, sem alterar a tela atual.
export const playerMarketEngine = createPlayerMarketEngine([
  vascoRoster, flamengoRoster, botafogoRoster, fluminenseRoster,
  americanoRoster, banguRoster, voltaRedondaRoster, novaIguacuRoster,
  madureiraRoster, boavistaRoster, portuguesaRjRoster, sampaioCorreaRjRoster
]);

// Reconhece todos os clubes já presentes no jogo, mesmo antes de seus elencos serem cadastrados.
for (const club of clubs) playerMarketEngine.registerClub(club.id);
