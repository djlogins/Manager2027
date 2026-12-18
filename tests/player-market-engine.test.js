import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";
import { flamengoRoster } from "../js/data/rosters/flamengo.js";
import { botafogoRoster } from "../js/data/rosters/botafogo.js";
import { fluminenseRoster } from "../js/data/rosters/fluminense.js";
import { americanoRoster } from "../js/data/rosters/americano.js";
import { banguRoster } from "../js/data/rosters/bangu.js";
import { voltaRedondaRoster } from "../js/data/rosters/volta-redonda.js";
import { novaIguacuRoster } from "../js/data/rosters/nova-iguacu.js";
import { madureiraRoster } from "../js/data/rosters/madureira.js";
import { boavistaRoster } from "../js/data/rosters/boavista.js";
import { portuguesaRjRoster } from "../js/data/rosters/portuguesa-rj.js";
import { sampaioCorreaRjRoster } from "../js/data/rosters/sampaio-correa-rj.js";
import { playerMarketEngine } from "../js/data/rosters/index.js";

const clubs = [vascoRoster,flamengoRoster,botafogoRoster,fluminenseRoster,americanoRoster,banguRoster,voltaRedondaRoster,novaIguacuRoster,madureiraRoster,boavistaRoster,portuguesaRjRoster,sampaioCorreaRjRoster];
const player = (id, extra={}) => ({id,name:id,age:24,position:"ATA",overall:70,potential:75,contractStatus:"confirmed",selectionStatus:"available",...extra});
const roster = (clubId, players) => ({clubId,asOf:"2026-12-18",sources:["Teste"],players});

test("vínculos já informados nos elencos são resolvidos depois que todos os clubes são carregados",()=>{
 const engine=createPlayerMarketEngine([
  roster("vasco",[
   player("transferido",{contractStatus:"departed",selectionStatus:"unavailable",destinationClubId:"flamengo"}),
   player("emprestado",{contractStatus:"loaned-out",selectionStatus:"unavailable",destinationClubId:"flamengo",loanEndDate:"2027-06-30"})
  ]),
  roster("flamengo",[])
 ]);
 assert.equal(engine.getSelectablePlayers("flamengo").length,2);
 assert.equal(engine.getClubRoster("vasco").length,1);
 assert.equal(engine.getClubRoster("vasco")[0].id,"emprestado");
 assert.equal(engine.getClubRoster("vasco")[0].selectable,false);
 assert.equal(engine.getPlayer("transferido").ownershipClubId,"flamengo");
});

test("empréstimo com o mesmo atleta nos dois elencos gera um único perfil e dois vínculos",()=>{
 const engine=createPlayerMarketEngine(clubs);
 assert.equal(engine.getValidationErrors().length,0);
 const walace=engine.getPlayer("vasco-walace-falcao");
 assert.equal(walace.ownershipClubId,"vasco");
 assert.equal(walace.currentClubId,"bangu");
 assert.equal(walace.overall,64);
 assert.equal(engine.getClubRoster("vasco").find(p=>p.id==="vasco-walace-falcao").selectable,false);
 assert.equal(engine.getClubRoster("bangu").find(p=>p.id==="vasco-walace-falcao").selectable,true);
 assert.equal(engine.getClubRoster("bangu").find(p=>p.id==="vasco-walace-falcao").shirtNumber,57);
 assert.equal(engine.getClubRoster("vasco").find(p=>p.id==="vasco-walace-falcao").shirtNumber,26);
});

test("cadastro global deduplica transferências entre elencos e reconhece os clubes já incluídos",()=>{
 const engine=playerMarketEngine;
 assert.equal(engine.getValidationErrors().length,0);
 assert.equal(engine.getPlayer("madureira-robson-tosta").destinationClubId,"amazonas");
 assert.deepEqual(engine.getPlayer("madureira-robson-tosta").sourceRosterClubs.sort(),["madureira","portuguesa-rj"]);
 assert.equal(engine.getTransferHistory("madureira-robson-tosta")[0].fromClubId,"portuguesa-rj");
 assert.deepEqual(engine.getPlayer("boavista-matheus-iacovelli").sourceRosterClubs.sort(),["boavista","portuguesa-rj","sampaio-correa-rj"]);
 assert.equal(engine.getPlayer("boavista-matheus-iacovelli").currentClubId,"boavista");
 assert.equal(engine.getPlayer("bangu-bruno-mota").currentClubId,"bangu");
 assert.equal(engine.getPlayer("botafogo-cristian-medina").selectionStatus,"available");
 assert.equal(engine.getPlayer("sampaio-correa-rj-alexander-lecaros").destinationClubId,"deportivo-moquegua");
 assert.equal(engine.getPlayer("sampaio-correa-rj-marcello-sa-fernandes").destinationClubId,"sao-cristovao");
 assert.ok(engine.listClubIds().includes("sao-paulo"));
 assert.equal(engine.hasRoster("vasco"),true);
 assert.equal(engine.hasRoster("sao-paulo"),false);
 assert.ok(engine.getSelectablePlayers("sao-paulo").some(player=>player.id==="fluminense-alisson"));
 assert.ok(engine.getSelectablePlayers("primavera").some(player=>player.id==="boavista-bruno-vitor-ribeiro"));
 assert.ok(engine.getSelectablePlayers("primavera").some(player=>player.id==="boavista-guilherme-lacerda"));
 assert.ok(engine.getSelectablePlayers("portuguesa-rj").some(player=>player.id==="botafogo-adriano-foguete"));
 assert.ok(engine.getClubRoster("vasco").some(player=>player.id==="vasco-walace-falcao"&&!player.selectable));
 assert.ok(engine.getClubRoster("portuguesa-rj").some(player=>player.id==="botafogo-adriano-foguete"&&player.selectable));
 assert.ok(engine.getClubRoster("madureira").some(player=>player.id==="portuguesa-rj-wallace-camilo"&&player.selectable));
 assert.equal(engine.getClubRoster("madureira").some(player=>player.id==="madureira-robson-tosta"),false);
 assert.ok(engine.getClubRoster("bangu").some(player=>player.id==="vasco-walace-falcao"&&player.selectable));
});

test("saídas sem novo clube, retornos a clubes externos e retorno do atleta ao Vasco são distintos",()=>{
 const engine=createPlayerMarketEngine(clubs);
 assert.equal(engine.getPlayer("vasco-tche-tche").marketStatus,"free-agent");
 assert.equal(engine.getPlayer("vasco-rojas").ownershipClubId,"monterrey");
 assert.equal(engine.getPlayer("vasco-rojas").marketStatus,"awaiting-club-inclusion");
 assert.equal(engine.getPlayer("vasco-cuesta").ownershipClubId,"galatasaray");
 assert.equal(engine.getPlayer("vasco-benjamin-garre").currentClubId,"vasco");
 assert.equal(engine.getPlayer("flamengo-dyogo").marketStatus,"free-agent");
 assert.equal(engine.getPlayer("flamengo-gusttavo").destinationClubId,"estoril");
});

test("centraliza os 12 elencos sem duplicar identidades",()=>{
 const engine=createPlayerMarketEngine(clubs);
 assert.equal(engine.getValidationErrors().length,0);
 const all=engine.getAllPlayers();
 assert.equal(all.length,clubs.reduce((sum,item)=>sum+item.players.length,0)-5);
 assert.equal(new Set(all.map(item=>item.id)).size,all.length);
});

test("saída confirmada deixa o elenco de origem e aguarda destino em Sem Clube",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1",{contractStatus:"departed",selectionStatus:"unavailable"})])]);
 assert.equal(engine.getClubRoster("vasco").length,0);
 assert.equal(engine.getSemClubePlayers()[0].id,"p1");
 assert.equal(engine.getPlayersAwaitingDestination()[0].marketStatus,"awaiting-destination");
});

test("transferência para clube incluído move o jogador e preserva sua nota",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[])]);
 engine.registerTransfer("p1","flamengo",{date:"2026-12-18"});
 assert.equal(engine.getClubRoster("vasco").length,0);
 assert.equal(engine.getSelectablePlayers("flamengo")[0].overall,70);
 assert.equal(engine.getPlayer("p1").ownershipClubId,"flamengo");
});

test("transferência para clube ainda não incluído mantém jogador em Sem Clube com destino",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")])]);
 engine.registerTransfer("p1","gremio",{date:"2026-12-18"});
 const pending=engine.getSemClubePlayers()[0];
 assert.equal(pending.id,"p1");
 assert.equal(pending.destinationClubId,"gremio");
 assert.equal(pending.marketStatus,"awaiting-club-inclusion");
});

test("empréstimo mantém jogador no elenco proprietário indisponível e o libera no destino",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[])]);
 engine.registerLoan("p1","flamengo",{date:"2026-12-18",loanEndDate:"2027-12-31"});
 const origin=engine.getClubRoster("vasco")[0];
 const destination=engine.getClubRoster("flamengo")[0];
 assert.equal(origin.rosterRole,"owner");
 assert.equal(origin.selectable,false);
 assert.equal(destination.rosterRole,"current");
 assert.equal(destination.selectable,true);
 assert.equal(origin.selectionStatus,"unavailable");
 assert.equal(destination.selectionStatus,"available");
 assert.equal(engine.getSelectablePlayers("vasco").length,0);
 assert.equal(engine.getSelectablePlayers("flamengo")[0].id,"p1");
});

test("clube incluído posteriormente recebe automaticamente transferidos e emprestados pendentes",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[
  player("permanent",{contractStatus:"departed",selectionStatus:"unavailable",destinationClubId:"gremio"}),
  player("loan",{contractStatus:"loaned-out",selectionStatus:"unavailable",destinationClubId:"estoril",loanEndDate:"2027-06-30"})
 ])]);
 assert.equal(engine.getSemClubePlayers().length,2);
 assert.deepEqual(engine.registerClub("gremio").resolvedPlayers,["permanent"]);
 assert.deepEqual(engine.registerClub("estoril").resolvedPlayers,["loan"]);
 assert.equal(engine.getSelectablePlayers("gremio")[0].id,"permanent");
 assert.equal(engine.getSelectablePlayers("estoril")[0].id,"loan");
 assert.equal(engine.getClubRoster("vasco").find(p=>p.id==="loan").selectable,false);
});

test("retorno a clube estrangeiro fica em Sem Clube sem virar agente livre",()=>{
 const engine=createPlayerMarketEngine(clubs);
 const rojas=engine.getPlayer("vasco-rojas");
 assert.equal(rojas.movementType,"loan-return");
 assert.equal(rojas.ownershipClubId,"monterrey");
 assert.equal(rojas.marketStatus,"awaiting-club-inclusion");
 assert.ok(engine.getSemClubePlayers().some(player=>player.id==="vasco-rojas"));
 assert.deepEqual(engine.registerClub("monterrey").resolvedPlayers,["vasco-rojas"]);
 assert.equal(engine.getSelectablePlayers("monterrey")[0].id,"vasco-rojas");
});

test("histórico registra transferência, empréstimo e retorno",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[])]);
 engine.registerLoan("p1","flamengo",{date:"2026-12-18",loanEndDate:"2027-12-31"});
 engine.endLoan("p1",{date:"2027-12-31"});
 const history=engine.getTransferHistory("p1");
 assert.deepEqual(history.map(item=>item.type),["loan","loan-return"]);
 assert.equal(history[0].toClubId,"flamengo");
 assert.equal(history[1].toClubId,"vasco");
});

test("empréstimo para clube ainda não incluído preserva o dono e aguarda o destino em Sem Clube",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")])]);
 engine.registerLoan("p1","estoril",{date:"2026-12-18",loanEndDate:"2027-06-30"});
 assert.equal(engine.getClubRoster("vasco")[0].selectable,false);
 assert.equal(engine.getSemClubePlayers()[0].destinationClubId,"estoril");
 assert.equal(engine.getPlayersAwaitingDestination()[0].movementType,"loan");
});

test("fim do empréstimo devolve o jogador ao clube proprietário",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[])]);
 engine.registerLoan("p1","flamengo",{date:"2026-12-18",loanEndDate:"2027-12-31"});
 engine.endLoan("p1",{date:"2027-12-31"});
 assert.equal(engine.getClubRoster("flamengo").length,0);
 assert.equal(engine.getSelectablePlayers("vasco")[0].id,"p1");
 assert.equal(engine.getPlayer("p1").marketStatus,"at-club");
});

test("jogador liberado entra na lista de agentes livres",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")])]);
 engine.releasePlayer("p1",{date:"2026-12-18"});
 assert.equal(engine.getClubRoster("vasco").length,0);
 assert.equal(engine.getSemClubePlayers()[0].marketStatus,"free-agent");
});

test("incluir o clube não confirma uma chegada que ainda está pendente",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[
  player("incoming",{selectionStatus:"pending-arrival"})
 ])]);
 const result=engine.registerClub("vasco-futuro");
 assert.deepEqual(result.resolvedPlayers,[]);
 assert.equal(engine.getPendingArrivals("vasco")[0].id,"incoming");
 assert.equal(engine.getSelectablePlayers("vasco-futuro").length,0);
});

test("chegada ainda pendente não aparece como jogador atual nem selecionável",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1",{selectionStatus:"pending-arrival"})])]);
 assert.equal(engine.getClubRoster("vasco").length,0);
 assert.equal(engine.getSelectablePlayers("vasco").length,0);
 assert.equal(engine.getPendingArrivals("vasco")[0].id,"p1");
});

test("rejeita empréstimo sem proprietário e datas inválidas",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1",{contractStatus:"departed",selectionStatus:"unavailable"})])]);
 assert.throws(()=>engine.registerLoan("p1","flamengo",{date:"2026-12-18",loanEndDate:"2027-12-31"}),/proprietário/);
 assert.throws(()=>engine.registerTransfer("p1","flamengo",{date:"2026-02-31"}),/Data/);
});

test("cópias devolvidas não alteram o cadastro global",()=>{
 const engine=createPlayerMarketEngine([roster("vasco",[player("p1")])]);
 const copy=engine.getPlayer("p1"); copy.attributes={pace:1}; copy.name="Alterado";
 assert.equal(engine.getPlayer("p1").name,"p1");
 assert.equal(engine.getPlayer("p1").attributes,undefined);
});


test("exporta e restaura uma fotografia isolada do mundo da carreira",()=>{
 const base=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[player("p2")])]);
 const careerSnapshot=base.exportState();
 const careerWorld=createPlayerMarketEngine([],careerSnapshot);
 careerWorld.registerTransfer("p1","flamengo",{date:"2027-02-01"});
 const savedCareerState=careerWorld.exportState();
 const reopenedCareer=createPlayerMarketEngine([],savedCareerState);
 assert.equal(reopenedCareer.getSelectablePlayers("flamengo").some(item=>item.id==="p1"),true);
 assert.equal(reopenedCareer.getSelectablePlayers("vasco").some(item=>item.id==="p1"),false);
 assert.equal(base.getSelectablePlayers("vasco").some(item=>item.id==="p1"),true);
 assert.equal(base.getSelectablePlayers("flamengo").some(item=>item.id==="p1"),false);
});

test("carreiras diferentes podem manter mercados independentes",()=>{
 const base=createPlayerMarketEngine([roster("vasco",[player("p1")]),roster("flamengo",[])]);
 const first=createPlayerMarketEngine([],base.exportState());
 const second=createPlayerMarketEngine([],base.exportState());
 first.registerLoan("p1","flamengo",{date:"2027-02-01",loanEndDate:"2027-12-31"});
 assert.equal(first.getSelectablePlayers("flamengo").some(item=>item.id==="p1"),true);
 assert.equal(second.getSelectablePlayers("vasco").some(item=>item.id==="p1"),true);
 assert.equal(second.getSelectablePlayers("flamengo").some(item=>item.id==="p1"),false);
});
