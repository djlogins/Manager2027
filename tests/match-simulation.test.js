import test from "node:test";
import assert from "node:assert/strict";
import { simulateMatch, calculateTacticalEffects } from "../js/core/match-simulation.js";
import { createMatchEngine } from "../js/core/match-engine.js";
import { playerMarketEngine } from "../js/data/rosters/index.js";
import { createMatchPreparation } from "../js/core/match-preparation.js";
import { renderPostMatchScreen } from "../js/modules/career/post-match-view.js";
import { generatePlayerAttributes } from "../js/core/player-attributes.js";

const match = { id: "teste-1", home: "vasco", away: "flamengo", phase: "taça-guanabara" };

test("simulates a complete 90-minute match with a reproducible seed", () => {
  const first = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "seed-fixo" });
  const second = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "seed-fixo" });
  assert.equal(first.ok, true);
  assert.equal(first.simulation.duration, 90);
  assert.deepEqual(first, second);
  assert.ok(Number.isInteger(first.homeGoals) && first.homeGoals >= 0);
  assert.ok(Number.isInteger(first.awayGoals) && first.awayGoals >= 0);
  assert.ok(first.simulation.events.every(event => event.minute >= 1 && event.minute <= 90));
});

test("rejects invalid matches and team strengths", () => {
  assert.equal(simulateMatch({ match: null }).reason, "invalid-match");
  assert.equal(simulateMatch({ match, homeStrength: 0 }).reason, "invalid-team-strength");
  assert.equal(simulateMatch({ match, awayStrength: 101 }).reason, "invalid-team-strength");
});

test("records only valid event categories and non-negative statistics", () => {
  const result = simulateMatch({ match, seed: 123 });
  const categories = new Set(["falta","escanteio","gol","defesa","finalizacao","cartao-amarelo","cartao-vermelho"]);
  assert.ok(result.simulation.events.every(event => categories.has(event.type)));
  assert.ok(Object.values(result.simulation.stats).every(value => Number.isInteger(value) && value >= 0));
  assert.ok(result.homeYellowCards >= 0 && result.awayYellowCards >= 0);
});

test("stores the simulated score, event log and statistics as a match result", () => {
  const simulated = simulateMatch({ match, homeName: "Vasco", awayName: "Flamengo", seed: "persistencia" });
  const engine = createMatchEngine();
  const saved = engine.record(match, simulated);
  assert.equal(saved.ok, true);
  assert.equal(saved.result.homeGoals, simulated.homeGoals);
  assert.deepEqual(saved.result.simulation, simulated.simulation);
  assert.equal(engine.getResults()[0].simulation.duration, 90);
});


test("stores the roster-based team strengths used by the simulation", () => {
  const strengths = { home: { clubId: "vasco", strength: 76, playersUsed: 11, ratedPlayers: 9, estimatedPlayers: 2, source: "roster" }, away: { clubId: "flamengo", strength: 78, playersUsed: 11, ratedPlayers: 11, estimatedPlayers: 0, source: "roster" } };
  const result = simulateMatch({ match, homeStrength: 76, awayStrength: 78, teamStrengths: strengths, seed: "forcas" });
  assert.deepEqual(result.simulation.teamStrengths, strengths);
  assert.equal(result.simulation.version, "0.4.0");
});

test("aplica efeitos diferentes às formações e instruções táticas",()=>{
 const balanced=calculateTacticalEffects({formation:"4-4-2"}),attacking=calculateTacticalEffects({formation:"4-3-3",tactics:{mentality:"attacking",pressing:"high",tempo:"fast",defensiveLine:"high"}}),defensive=calculateTacticalEffects({formation:"4-1-4-1",tactics:{mentality:"defensive",pressing:"low",tempo:"slow",defensiveLine:"deep"}});
 assert.ok(attacking.attackMultiplier>balanced.attackMultiplier);assert.ok(attacking.defensiveVulnerability>balanced.defensiveVulnerability);assert.ok(defensive.attackMultiplier<balanced.attackMultiplier);assert.ok(defensive.defensiveVulnerability<balanced.defensiveVulnerability);assert.ok(attacking.eventRateMultiplier>defensive.eventRateMultiplier);
});
test("usa a preparação da equipe na simulação e registra seus efeitos",()=>{
 const preparation={formation:"4-2-3-1",tactics:{mentality:"attacking",pressing:"high",style:"counter",tempo:"fast",defensiveLine:"high"}},result=simulateMatch({match,homePreparation:preparation,seed:"efeito-tatico"});
 assert.equal(result.ok,true);assert.equal(result.simulation.tacticalImpact.home.formation,"4-2-3-1");assert.equal(result.simulation.tacticalImpact.home.tactics.mentality,"attacking");assert.notEqual(result.simulation.tacticalImpact.home.attackMultiplier,result.simulation.tacticalImpact.away.attackMultiplier);
});
test("mantém o resultado reproduzível com as mesmas táticas e semente",()=>{const options={match,homePreparation:{formation:"3-5-2",tactics:{pressing:"high",tempo:"fast"}},seed:"taticas-reproduziveis"};assert.deepEqual(simulateMatch(options),simulateMatch(options));});
test("atribui e salva um autor real para cada gol simulado",()=>{
 const homePlayers=[{id:"h9",name:"Atacante da casa",position:"ATA",overall:80,shirtNumber:9},{id:"h1",name:"Goleiro da casa",position:"GOL",overall:70,shirtNumber:1}];
 const awayPlayers=[{id:"a10",name:"Meia visitante",position:"MEI",overall:78,shirtNumber:10},{id:"a1",name:"Goleiro visitante",position:"GOL",overall:70,shirtNumber:1}];
 const result=simulateMatch({match,homeName:"Vasco",awayName:"Flamengo",homePlayers,awayPlayers,seed:"autores-dos-gols"});
 const goals=result.simulation.events.filter(event=>event.type==="gol");
 assert.equal(goals.length,result.homeGoals+result.awayGoals);
 assert.ok(goals.length>0,"a semente de teste deve produzir gols");
 assert.ok(goals.every(event=>event.playerId&&event.playerName&&event.description.includes(event.playerName)));
 const saved=createMatchEngine().record(match,result);
 assert.deepEqual(saved.result.simulation.events.filter(event=>event.type==="gol"),goals);
});


test("integra a autoria dos gols com elencos reais do Carioca até o relatório pós-jogo",()=>{
 const homeId="boavista",awayId="nova-iguacu";
 const homePlayers=playerMarketEngine.getSelectablePlayers(homeId);
 const awayPlayers=playerMarketEngine.getSelectablePlayers(awayId);
 assert.ok(homePlayers.length>=11,"Boavista precisa fornecer atletas reais selecionáveis");
 assert.ok(awayPlayers.length>=11,"Nova Iguaçu precisa fornecer atletas reais selecionáveis");
 const homePreparation=createMatchPreparation({players:homePlayers});
 const awayPreparation=createMatchPreparation({players:awayPlayers});
 const realMatch={id:"integracao-autores-carioca",home:homeId,away:awayId,phase:"taça-guanabara"};
 let simulated=null;
 for(let seed=1;seed<=200;seed++){
  const candidate=simulateMatch({match:realMatch,homeName:"Boavista",awayName:"Nova Iguaçu",homePlayers,awayPlayers,homePreparation,awayPreparation,seed:"elencos-reais-"+seed});
  if(candidate.ok&&candidate.homeGoals+candidate.awayGoals>0){simulated=candidate;break;}
 }
 assert.ok(simulated,"a bateria determinística precisa encontrar uma partida com gol");
 const goals=simulated.simulation.events.filter(event=>event.type==="gol");
 assert.equal(goals.length,simulated.homeGoals+simulated.awayGoals);
 assert.ok(goals.every(event=>event.playerId&&event.playerName&&event.description.includes(event.playerName)),"todo gol deve ter autor identificado");
 const engine=createMatchEngine();
 const saved=engine.record(realMatch,simulated);
 assert.equal(saved.ok,true);
 const persisted=engine.getResults()[0].simulation.events.filter(event=>event.type==="gol");
 assert.deepEqual(persisted,goals);
 const html=renderPostMatchScreen({step:0,match:realMatch,result:saved.result,career:{clubId:homeId},competition:{name:"Campeonato Carioca"},clubName:"Boavista",getClubName:id=>id===homeId?"Boavista":"Nova Iguaçu"});
 for(const goal of goals) assert.ok(html.includes(goal.playerName), "o relatório deve exibir o autor "+goal.playerName);
});


test("identifica, persiste e exibe os jogadores que recebem cartões em partidas com elencos reais",()=>{
 const homeId="boavista",awayId="nova-iguacu";
 const homePlayers=playerMarketEngine.getSelectablePlayers(homeId),awayPlayers=playerMarketEngine.getSelectablePlayers(awayId);
 const homePreparation=createMatchPreparation({players:homePlayers}),awayPreparation=createMatchPreparation({players:awayPlayers});
 const realMatch={id:"integracao-cartoes-carioca",home:homeId,away:awayId,phase:"taça-guanabara"};
 let simulated=null;
 for(let seed=1;seed<=300;seed++){
  const candidate=simulateMatch({match:realMatch,homeName:"Boavista",awayName:"Nova Iguaçu",homePlayers,awayPlayers,homePreparation,awayPreparation,seed:"cartoes-elencos-reais-"+seed});
  if(candidate.simulation.events.some(event=>["cartao-amarelo","cartao-vermelho"].includes(event.type))){simulated=candidate;break;}
 }
 assert.ok(simulated,"a bateria determinística precisa encontrar ao menos um cartão");
 const cards=simulated.simulation.events.filter(event=>["cartao-amarelo","cartao-vermelho"].includes(event.type));
 assert.ok(cards.every(event=>event.playerId&&event.playerName&&event.description.includes(event.playerName)),"todo cartão deve identificar o atleta do elenco");
 const saved=createMatchEngine().record(realMatch,simulated);
 assert.equal(saved.ok,true);
 const persisted=saved.result.simulation.events.filter(event=>["cartao-amarelo","cartao-vermelho"].includes(event.type));
 assert.deepEqual(persisted,cards,"a autoria dos cartões deve permanecer salva no resultado");
 const html=renderPostMatchScreen({step:0,match:realMatch,result:saved.result,career:{clubId:homeId},competition:{name:"Campeonato Carioca"},clubName:"Boavista",getClubName:id=>id===homeId?"Boavista":"Nova Iguaçu"});
 for(const card of cards){
  assert.ok(html.includes(card.playerName),"o relatório deve exibir "+card.playerName);
  assert.ok(html.includes(card.type==="cartao-amarelo"?"Advertido:":"Expulso:"),"o relatório deve identificar o tipo de advertência");
 }
});


test("atributos individuais de finalização e goleiro influenciam a simulação de 90 minutos", () => {
  const keeper = { id: "keeper", name: "Goleiro", position: "GOL", overall: 70 };
  const generatedKeeper = generatePlayerAttributes(keeper);
  keeper.attributes = generatedKeeper.attributes;
  let lowGoals = 0, highGoals = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const makeStriker = (id, finishing) => {
      const player = { id, name: id, position: "ATA", overall: 70 };
      const generated = generatePlayerAttributes(player);
      player.attributes = { ...generated.attributes, finishing, attackingPosition: finishing, shotPower: finishing, longShots: finishing };
      return player;
    };
    const low = simulateMatch({ match: { ...match, id: "low-" + seed }, homePlayers: [makeStriker("low", 35)], awayPlayers: [keeper], seed: "attributes-" + seed });
    const high = simulateMatch({ match: { ...match, id: "high-" + seed }, homePlayers: [makeStriker("high", 95)], awayPlayers: [keeper], seed: "attributes-" + seed });
    lowGoals += low.homeGoals;
    highGoals += high.homeGoals;
  }
  assert.ok(highGoals > lowGoals, "melhor finalização deve aumentar os gols na amostra");
});


test("simulação normal distribui gols com maior participação de atacantes e meias", () => {
 const positions = ["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD"];
 const makeSquad = prefix => positions.map((position,index)=>({id:prefix+"-"+index,name:prefix+" jogador "+index,position,overall:70,shirtNumber:index+1}));
 const goalsByRole = { attack: 0, midfield: 0, defence: 0, goalkeeper: 0 };
 for (let seed=1; seed<=320; seed++) {
  const result=simulateMatch({
   match:{id:"position-goal-balance-"+seed,home:"home",away:"away"},
   homePlayers:makeSquad("h"+seed),
   awayPlayers:makeSquad("a"+seed),
   seed:"position-balance-"+seed
  });
  for (const event of result.simulation.events.filter(item=>item.type==="gol")) {
   const position=[...makeSquad("h"+seed),...makeSquad("a"+seed)].find(player=>player.id===event.playerId)?.position;
   if (["ATA","PE","PD"].includes(position)) goalsByRole.attack++;
   else if (["VOL","MC","MEI"].includes(position)) goalsByRole.midfield++;
   else if (["ZAG","LE","LD"].includes(position)) goalsByRole.defence++;
   else if (position==="GOL") goalsByRole.goalkeeper++;
  }
 }
 assert.ok(goalsByRole.attack > goalsByRole.defence, "atacantes devem concentrar mais gols que defensores");
 assert.ok(goalsByRole.midfield > goalsByRole.defence, "meias devem participar mais dos gols que defensores");
 assert.ok(goalsByRole.goalkeeper <= 1, "goleiros não devem aparecer como autores habituais de gols");
});
test("simulação rápida registra 90 minutos apenas para os 11 titulares de cada equipe",()=>{
 const positions=["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD","ATA"];
 const homePlayers=positions.map((position,index)=>({id:"home-"+index,name:"Casa "+index,position,overall:70,shirtNumber:index+1}));
 const awayPlayers=positions.map((position,index)=>({id:"away-"+index,name:"Fora "+index,position,overall:70,shirtNumber:index+1}));
 const homePreparation=createMatchPreparation({players:homePlayers}),awayPreparation=createMatchPreparation({players:awayPlayers});
 const result=simulateMatch({match,homePlayers,awayPlayers,homePreparation,awayPreparation,seed:"minutos-simulacao-rapida"});
 const ratings=result.simulation.playerRatings;
 assert.equal(ratings.length,22);
 assert.ok(ratings.every(player=>player.minutesPlayed===90));
 assert.equal(ratings.filter(player=>player.teamId===match.home).length,11);
 assert.equal(ratings.filter(player=>player.teamId===match.away).length,11);
 assert.ok(!ratings.some(player=>player.id==="home-11"||player.id==="away-11"),"reservas não utilizados não devem receber minutos");
 assert.ok(ratings.every(player=>Number.isFinite(player.rating)&&player.rating>=0&&player.rating<=10),"todos os titulares devem receber nota válida");
 assert.ok(ratings.every(player=>player.rating>0),"nenhuma nota deve ficar zerada por ausência do campo rating");
});
