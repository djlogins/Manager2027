import test from "node:test";
import assert from "node:assert/strict";
import { simulateMatch, calculateTacticalEffects } from "../js/core/match-simulation.js";
import { createMatchEngine } from "../js/core/match-engine.js";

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
  assert.equal(result.simulation.version, "0.3.0");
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
