import test from "node:test";
import assert from "node:assert/strict";
import { createLiveMatch, LIVE_MATCH_FIELD } from "../js/core/match-live-engine.js";
import { generatePlayerAttributes } from "../js/core/player-attributes.js";

const positions = ["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD"];
function squad(prefix, overall = 70) {
  return positions.map((position, index) => ({ id: prefix + "-" + index, name: prefix + " Jogador " + index, position, overall: overall + (index % 5), shirtNumber: index + 1 }));
}
function createFixture() {
  return createLiveMatch({ match: { id: "fixture-1" }, homeTeam: { id: "home", name: "Mandante", players: squad("h", 72) }, awayTeam: { id: "away", name: "Visitante", players: squad("a", 68) }, seed: 42 });
}
function finishMatch(engine) { engine.advance(45); engine.startSecondHalf(); return engine.advance(45); }
test("cria partida com 22 jogadores autônomos e bola em campo", () => {
  const state = createFixture().getState();
  assert.equal(state.status, "playing");
  assert.equal(state.teams.reduce((sum, team) => sum + team.players.length, 0), 22);
  assert.ok(state.ball.x >= 0 && state.ball.x <= LIVE_MATCH_FIELD.width);
  assert.ok(state.ball.y >= 0 && state.ball.y <= LIVE_MATCH_FIELD.height);
  assert.equal(state.events[0].type, "kickoff");
});
test("respeita a escalação e formação preparadas", () => {
  const players = squad("h");
  const engine = createLiveMatch({ match: { id: "fixture-2" }, homeTeam: { id: "home", players }, awayTeam: { id: "away", players: squad("a") }, homePreparation: { formation: "3-5-2", playerIds: players.map(player => player.id) } });
  assert.equal(engine.getState().teams[0].formation, "3-5-2");
});
test("preserva exatamente os 11 titulares escolhidos pelo treinador, mesmo fora das posições naturais", () => {
  const players = squad("h");
  const chosenIds = players.map(player => player.id);
  [chosenIds[1], chosenIds[5]] = [chosenIds[5], chosenIds[1]];
  [chosenIds[8], chosenIds[10]] = [chosenIds[10], chosenIds[8]];
  const preparation = {
    formation: "4-3-3",
    playerIds: chosenIds,
    tactics: { mentality: "attacking", pressing: "high", style: "direct", tempo: "fast", defensiveLine: "high" },
    confirmedAt: "2026-12-20T12:00:00.000Z"
  };
  const engine = createLiveMatch({
    match: { id: "saved-lineup-test" },
    homeTeam: { id: "home", players: [...players, { id: "h-reserve", name: "Reserva", position: "ATA", overall: 65 }] },
    awayTeam: { id: "away", players: squad("a") },
    homePreparation: preparation
  });
  const home = engine.getState().teams[0];
  assert.deepEqual(home.players.map(player => player.id), chosenIds);
  assert.equal(home.formation, "4-3-3");
  assert.deepEqual(home.tactics, preparation.tactics);
  assert.deepEqual(home.bench.map(player => player.id), ["h-reserve"]);
});
test("movimenta jogadores e mantém a posse vinculada a um jogador", () => {
  const engine = createFixture(), before = engine.getState(), after = engine.advance(25);
  assert.notDeepEqual(after.teams[0].players.map(player => [player.x, player.y]), before.teams[0].players.map(player => [player.x, player.y]));
  assert.ok(after.events.some(event => event.type === "pass"));
  assert.ok(after.teams.flatMap(team => team.players).some(player => player.id === after.ball.ownerId));
});
test("relógio avança até 90 minutos e encerra a partida", () => {
  const engine = createFixture();
  engine.advance(45);
  assert.equal(engine.getState().minute, 45);
  assert.equal(engine.getState().status, "halftime");
  assert.equal(engine.getState().paused, true);
  engine.startSecondHalf();
  const finished = engine.advance(45);
  assert.equal(finished.minute, 90);
  assert.equal(finished.status, "finished");
  assert.equal(finished.events.at(-1).type, "full-time");
});
test("pausa impede avanço e pode ser removida", () => {
  const engine = createFixture();
  engine.setPaused(true);
  assert.equal(engine.advance(10).minute, 0);
  engine.setPaused(false);
  assert.equal(engine.advance(2).minute, 2);
});
test("rejeita equipes sem elenco suficiente e partida inválida", () => {
  assert.throws(() => createLiveMatch({ match: { id: "x" }, homeTeam: { id: "a", players: [] }, awayTeam: { id: "b", players: squad("b") } }));
  assert.throws(() => createLiveMatch({ match: { id: "x" }, homeTeam: { id: "a", players: squad("a") }, awayTeam: { id: "a", players: squad("b") } }));
});

test("IA produz ações de jogo coerentes e mantém a bola dentro do campo", () => {
  const engine = createFixture();
  const state = finishMatch(engine);
  const allowed = new Set(["kickoff", "pass", "turnover", "dribble", "tackle", "foul", "shot", "goal", "save", "miss", "goal-kick", "throw-in", "free-kick", "corner", "penalty", "penalty-goal", "penalty-missed", "yellow-card", "red-card", "substitution", "substitution-window", "halftime", "second-half", "full-time"]);
  assert.ok(state.events.length > 10);
  assert.ok(state.events.every(event => allowed.has(event.type)));
  assert.ok(state.ball.x >= 0 && state.ball.x <= LIVE_MATCH_FIELD.width);
  assert.ok(state.ball.y >= 0 && state.ball.y <= LIVE_MATCH_FIELD.height);
});

test("movimentação ocupa corredores laterais e ajusta o bloco sem posse", () => {
  const players = squad("h");
  const engine = createLiveMatch({
    match: { id: "shape-test" },
    homeTeam: { id: "home", players },
    awayTeam: { id: "away", players: squad("a") },
    homePreparation: { formation: "4-3-3", playerIds: players.map(player => player.id) },
    seed: 2027
  });
  const initial = engine.getState();
  const moving = engine.advance(8);
  const all = moving.teams.flatMap(team => team.players);
  assert.ok(all.some(player => Math.abs(player.targetY - player.baseY) > 20));
  assert.ok(all.some(player => Math.abs(player.targetX - player.baseX) > 25));
  assert.ok(moving.ball.x >= 35 && moving.ball.x <= LIVE_MATCH_FIELD.width - 35);
  assert.ok(moving.ball.y >= 42 && moving.ball.y <= LIVE_MATCH_FIELD.height - 42);
  assert.equal(initial.teams.length, 2);
});

test("goleiros permanecem protegendo a área e não interceptam passes", () => {
  const engine = createFixture();
  const before = engine.getState();
  const keeperIds = before.teams.map(team => team.players.find(player => player.role === "GOL").id);
  const after = finishMatch(engine);
  for (const team of after.teams) {
    const keeper = team.players.find(player => player.role === "GOL");
    assert.ok(Math.abs(keeper.x - keeper.baseX) < 35, "goleiro não deve avançar como jogador de linha");
    assert.ok(Math.abs(keeper.y - LIVE_MATCH_FIELD.height / 2) < 40, "goleiro deve proteger o centro da meta");
  }
  const interceptions = after.events.filter(event => event.type === "turnover");
  assert.ok(interceptions.every(event => !keeperIds.includes(event.playerId)), "goleiro não deve interceptar passes no campo");
  assert.ok(after.events.filter(event => event.type === "tackle").every(event => !keeperIds.includes(event.playerId)), "goleiro não deve desarmar como jogador de linha");
});

test("bola percorre visualmente o trajeto entre quem passa e quem recebe", () => {
  const engine = createFixture();
  const initial = engine.getState();
  const during = engine.advance(3.7);
  assert.ok(during.ball.flight, "passe deve criar uma trajetória em andamento");
  assert.notDeepEqual([during.ball.x, during.ball.y], [initial.ball.x, initial.ball.y]);
  const moving = engine.advance(0.2);
  assert.notDeepEqual([moving.ball.x, moving.ball.y], [during.ball.x, during.ball.y], "bola deve continuar avançando durante o passe");
  assert.ok(moving.ball.flight.progress > during.ball.flight.progress);
});
test("bola acompanha o jogador após concluir o passe", () => {
  const engine = createFixture();
  engine.advance(3.5);
  const arrived = engine.advance(1.2);
  const carrier = arrived.teams.flatMap(team => team.players).find(player => player.id === arrived.ball.ownerId);
  assert.equal(arrived.ball.flight, null);
  assert.ok(Math.abs(arrived.ball.x - carrier.x) < 0.001);
  assert.ok(Math.abs(arrived.ball.y - carrier.y) < 0.001);
});

test("placar registra gols e corresponde aos eventos de gol", () => {
  let found = null;
  for (let seed = 1; seed <= 80 && !found; seed++) {
    const engine = createLiveMatch({
      match: { id: "goal-test-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h", 88) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a", 55) },
      seed
    });
    const state = finishMatch(engine);
    if (state.events.some(event => event.type === "goal")) found = state;
  }
  assert.ok(found, "ao menos uma partida determinística de teste deve registrar gol");
  const goals = found.events.filter(event => event.type === "goal" || event.type === "penalty-goal");
  assert.equal(found.score.home, found.stats.home.goals);
  assert.equal(found.score.away, found.stats.away.goals);
  assert.ok(goals.every(event => event.type === "penalty-goal" ? event.description.includes("Pênalti convertido") : event.description.includes("GOOOOL!")));
});

test("partidas com elencos equilibrados produzem finalizações e gols em uma amostra de jogos", () => {
  let totalShots = 0, totalGoals = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const engine = createLiveMatch({
      match: { id: "balanced-goals-" + seed },
      homeTeam: { id: "home", players: squad("h" + seed, 72) },
      awayTeam: { id: "away", players: squad("a" + seed, 70) },
      seed
    });
    const state = finishMatch(engine);
    totalShots += state.events.filter(event => event.type === "shot").length;
    totalGoals += state.score.home + state.score.away;
  }
  assert.ok(totalShots >= 20, "a amostra deve gerar oportunidades de finalização");
  assert.ok(totalGoals >= 3, "a amostra deve produzir gols sem tornar todos os chutes em gols");
});


test("comandos táticos do treinador são aplicados somente à equipe escolhida", () => {
  const engine = createFixture();
  const before = engine.getState();
  const updated = engine.setTactics("home", { mentality: "attacking", pressing: "high", style: "direct", tempo: "fast" });
  const home = updated.teams.find(team => team.id === "home");
  const away = updated.teams.find(team => team.id === "away");
  assert.equal(home.tactics.mentality, "attacking");
  assert.equal(home.tactics.pressing, "high");
  assert.equal(home.tactics.style, "direct");
  assert.equal(home.tactics.tempo, "fast");
  assert.deepEqual(away.tactics, before.teams.find(team => team.id === "away").tactics);
  assert.ok(updated.events.some(event => event.type === "tactic" && event.teamId === "home"));
});

test("comando tático rejeita equipe inexistente e ignora valores não permitidos", () => {
  const engine = createFixture();
  assert.throws(() => engine.setTactics("unknown", { mentality: "attacking" }));
  const state = engine.setTactics("home", { mentality: "impossivel", pressing: "high" });
  const home = state.teams.find(team => team.id === "home");
  assert.equal(home.tactics.mentality, "balanced");
  assert.equal(home.tactics.pressing, "high");
});

test("mentalidade ofensiva adianta o bloco em relação à defensiva", () => {
  const players = squad("shape");
  const attacking = createLiveMatch({ match: { id: "mentality-attacking" }, homeTeam: { id: "home", players }, awayTeam: { id: "away", players: squad("opp") }, seed: 91 });
  const defensive = createLiveMatch({ match: { id: "mentality-defensive" }, homeTeam: { id: "home", players }, awayTeam: { id: "away", players: squad("opp") }, seed: 91 });
  attacking.setTactics("home", { mentality: "attacking" });
  defensive.setTactics("home", { mentality: "defensive" });
  const attackState = attacking.advance(8), defendState = defensive.advance(8);
  const mean = state => state.teams[0].players.filter(p => p.role !== "GOL").reduce((sum,p)=>sum+p.targetX,0)/10;
  assert.ok(mean(attackState) > mean(defendState) + 45, "mentalidade ofensiva deve adiantar o posicionamento coletivo");
});

test("cada uma das quatro dimensões táticas altera o desgaste físico", () => {
  const players = squad("tactical-load");
  const run = (id, changes) => {
    const engine = createLiveMatch({
      match: { id },
      homeTeam: { id: "home", players },
      awayTeam: { id: "away", players: squad("opponent") },
      seed: 321
    });
    engine.setTactics("home", changes);
    return finishMatch(engine).teams[0].players.reduce((sum, player) => sum + player.stamina, 0) / 11;
  };
  assert.ok(run("mentality-high", { mentality: "attacking" }) < run("mentality-low", { mentality: "defensive" }), "mentalidade ofensiva deve exigir mais energia que a defensiva");
  assert.ok(run("pressing-high", { pressing: "high" }) < run("pressing-low", { pressing: "low" }), "pressão alta deve exigir mais energia que a baixa");
  assert.ok(run("style-direct", { style: "direct" }) < run("style-possession", { style: "possession" }), "jogo direto deve exigir mais energia que posse");
  assert.ok(run("tempo-fast", { tempo: "fast" }) < run("tempo-slow", { tempo: "slow" }), "ritmo rápido deve exigir mais energia que o lento");
});

test("combinação de alta intensidade gera desgaste maior que combinação conservadora", () => {
  const players = squad("combined-load");
  const run = (id, tactics) => {
    const engine = createLiveMatch({
      match: { id },
      homeTeam: { id: "home", players },
      awayTeam: { id: "away", players: squad("opponent") },
      seed: 811
    });
    engine.setTactics("home", tactics);
    return finishMatch(engine).teams[0].players.reduce((sum, player) => sum + player.stamina, 0) / 11;
  };
  const intense = run("all-intense", { mentality: "attacking", pressing: "high", style: "direct", tempo: "fast" });
  const conservative = run("all-conservative", { mentality: "defensive", pressing: "low", style: "possession", tempo: "slow" });
  assert.ok(intense < conservative - 8, "combinação intensa deve produzir desgaste claramente maior");
});

test("goleiros acumulam menos desgaste que jogadores de linha", () => {
  const state = finishMatch(createFixture());
  for (const team of state.teams) {
    const keeper = team.players.find(player => player.role === "GOL");
    const outfield = team.players.filter(player => player.role !== "GOL");
    const averageOutfield = outfield.reduce((sum, player) => sum + player.stamina, 0) / outfield.length;
    assert.ok(keeper.stamina > averageOutfield + 2, "goleiro deve preservar mais energia que jogadores de linha");
  }
});

test("mudança tática no intervalo só altera o desgaste acumulado dali em diante", () => {
  const players = squad("halftime");
  const create = id => createLiveMatch({
    match: { id },
    homeTeam: { id: "home", players },
    awayTeam: { id: "away", players: squad("opponent") },
    seed: 902
  });
  const switched = create("switched");
  const constant = create("constant");
  const intense = { mentality: "attacking", pressing: "high", style: "direct", tempo: "fast" };
  switched.setTactics("home", intense);
  constant.setTactics("home", intense);
  switched.advance(45);
  switched.setTactics("home", { mentality: "defensive", pressing: "low", style: "possession", tempo: "slow" });
  switched.startSecondHalf();
  switched.advance(45);
  finishMatch(constant);
  const switchedAverage = switched.getState().teams[0].players.reduce((sum, player) => sum + player.stamina, 0) / 11;
  const constantAverage = constant.getState().teams[0].players.reduce((sum, player) => sum + player.stamina, 0) / 11;
  assert.ok(switchedAverage > constantAverage + 3, "reduzir intensidade no intervalo deve poupar energia no segundo tempo");
});

test("energia individual diminui ao longo da partida e permanece entre 35 e 100", () => {
  const engine = createFixture();
  const initial = engine.getState();
  const after = finishMatch(engine);
  const beforePlayers = new Map(initial.teams.flatMap(team => team.players).map(player => [player.id, player.stamina]));
  const afterPlayers = after.teams.flatMap(team => team.players);
  assert.ok(afterPlayers.some(player => player.stamina < beforePlayers.get(player.id)), "ao menos parte dos atletas deve acumular desgaste");
  assert.ok(afterPlayers.every(player => player.stamina >= 35 && player.stamina <= 100), "energia deve permanecer dentro dos limites");
});


test("reserva mantém 100% no banco e entra sem penalidade artificial de energia", () => {
  const players = squad("bench");
  const engine = createLiveMatch({
    match: { id: "bench-stamina" },
    homeTeam: { id: "home", players: [...players, { id: "h-reserve", name: "Reserva", position: "ATA", overall: 70 }] },
    awayTeam: { id: "away", players: squad("away") }
  });
  const before = engine.getState().teams[0];
  assert.equal(before.bench[0].stamina, 100);
  engine.queueSubstitution("home", "bench-9", "h-reserve");
  engine.registerStoppage("goal-kick");
  const after = engine.getState().teams[0];
  assert.equal(after.players.find(player => player.id === "h-reserve").stamina, 100);
  assert.equal(after.bench.length, 0);
});

test("intervalo pausa aos 45, preserva estatísticas e permite reiniciar a partida", () => {
  const engine = createFixture();
  const halftime = engine.advance(90);
  assert.equal(halftime.minute, 45);
  assert.equal(halftime.status, "halftime");
  assert.equal(halftime.paused, true);
  assert.ok(halftime.events.some(event => event.type === "halftime"));
  assert.ok(halftime.stats.home.shots >= 0);
  engine.startSecondHalf();
  const finished = engine.advance(45);
  assert.equal(finished.status, "finished");
  assert.equal(finished.minute, 90);
  const restarted = engine.restart();
  assert.equal(restarted.minute, 0);
  assert.equal(restarted.status, "playing");
  assert.equal(restarted.score.home, 0);
  assert.equal(restarted.score.away, 0);
  assert.equal(restarted.teams[0].substitutionsUsed, 0);
  assert.equal(restarted.stats.home.shots, 0);
});

test("permite trocar a formação durante o intervalo sem perder energia ou substituições", () => {
  const engine = createFixture();
  engine.advance(45);
  const before = engine.getState().teams[0].players.map(player => player.stamina);
  const changed = engine.setFormation("home", "3-5-2");
  assert.equal(changed.teams[0].formation, "3-5-2");
  assert.deepEqual(changed.teams[0].players.map(player => player.stamina), before);
  assert.equal(changed.teams[0].players.length, 11);
  assert.throws(() => engine.setFormation("home", "2-2-2"));
});

test("dois titulares podem trocar de posição sem consumir substituição", () => {
  const engine = createFixture();
  const before = engine.getState().teams[0];
  const first = before.players[1], second = before.players[2];
  const updated = engine.swapPlayers("home", first.id, second.id);
  const team = updated.teams[0];
  assert.equal(team.players[1].position, second.position);
  assert.equal(team.players[2].position, first.position);
  assert.equal(team.substitutionsUsed, 0);
});

test("partida pausada não avança relógio nem eventos e retoma do mesmo instante", () => {
  const engine = createFixture();
  engine.advance(12);
  const before = engine.getState();
  engine.setPaused(true);
  engine.advance(8);
  const paused = engine.getState();
  assert.equal(paused.elapsedSeconds, before.elapsedSeconds);
  assert.equal(paused.events.length, before.events.length);
  engine.setPaused(false);
  engine.advance(1);
  assert.ok(engine.getState().elapsedSeconds > before.elapsedSeconds);
});

test("finalização pode registrar bola na trave como acontecimento real", () => {
  let found = false;
  for (let seed = 1; seed <= 120 && !found; seed++) {
    const engine = createLiveMatch({
      match: { id: "post-event-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h", 90) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a", 50) },
      seed
    });
    const state = finishMatch(engine);
    found = state.events.some(event => event.type === "post");
  }
  assert.ok(found, "a amostra determinística deve registrar ao menos uma bola na trave");
});

test("substituições em jogo aguardam paralisação oficial e várias trocas consomem uma oportunidade",()=>{
 const players=[...squad("h"),{id:"h-r1",name:"Reserva 1",position:"ATA"},{id:"h-r2",name:"Reserva 2",position:"MEI"}];
 const engine=createLiveMatch({match:{id:"queued-subs"},homeTeam:{id:"home",players},awayTeam:{id:"away",players:squad("a")}});
 const before=engine.getState().teams[0];engine.queueSubstitution("home",before.players[9].id,"h-r1");engine.queueSubstitution("home",before.players[8].id,"h-r2");
 assert.equal(engine.getState().teams[0].substitutionsUsed,0);assert.equal(engine.getState().teams[0].substitutionWindowsUsed,0);
 engine.setPaused(true);engine.advance(10);assert.equal(engine.getState().teams[0].substitutionsUsed,0,"pausa manual não efetiva substituições");
 engine.registerStoppage("throw-in");const applied=engine.getState().teams[0];
 assert.equal(applied.substitutionsUsed,2);assert.equal(applied.substitutionWindowsUsed,1);assert.equal(applied.pendingSubstitutions.length,0);
});
test("limita três oportunidades por equipe e mantém contadores independentes",()=>{
 const home=[...squad("h"),...Array.from({length:5},(_,i)=>({id:"hr-"+i,name:"Reserva "+i,position:"ATA"}))];
 const away=[...squad("a"),...Array.from({length:5},(_,i)=>({id:"ar-"+i,name:"Reserva A "+i,position:"ATA"}))];
 const engine=createLiveMatch({match:{id:"sub-limits"},homeTeam:{id:"home",players:home},awayTeam:{id:"away",players:away}});
 for(let i=0;i<3;i++){const team=engine.getState().teams[0];engine.queueSubstitution("home",team.players[10-i].id,"hr-"+i);engine.registerStoppage("free-kick");}
 assert.equal(engine.getState().teams[0].substitutionWindowsUsed,3);
 assert.throws(()=>engine.queueSubstitution("home",engine.getState().teams[0].players[0].id,"hr-3"),/três oportunidades/);
 const awayState=engine.getState().teams[1];engine.queueSubstitution("away",awayState.players[10].id,"ar-0");engine.registerStoppage("corner");
 assert.equal(engine.getState().teams[1].substitutionWindowsUsed,1);assert.equal(engine.getState().teams[0].substitutionsUsed,3);
});
test("substituições pendentes no intervalo são imediatas e não consomem oportunidade; reinício zera tudo",()=>{
 const players=[...squad("h"),{id:"h-reserve",name:"Reserva",position:"ATA"}];
 const engine=createLiveMatch({match:{id:"halftime-sub"},homeTeam:{id:"home",players},awayTeam:{id:"away",players:squad("a")}});
 engine.advance(44.9);
 const team=engine.getState().teams[0];engine.queueSubstitution("home",team.players[10].id,"h-reserve");engine.advance(0.1);
 const changed=engine.getState().teams[0];assert.equal(changed.substitutionsUsed,1);assert.equal(changed.substitutionWindowsUsed,0);
 const reset=engine.restart().teams[0];assert.equal(reset.substitutionsUsed,0);assert.equal(reset.substitutionWindowsUsed,0);assert.equal(reset.pendingSubstitutions.length,0);
});


test("substituição só vira acontecimento da partida quando é efetivada", () => {
  const players = [...squad("h"), { id: "h-event-reserve", name: "Reserva do evento", position: "ATA" }];
  const engine = createLiveMatch({ match: { id: "substitution-event" }, homeTeam: { id: "home", name: "Mandante", players }, awayTeam: { id: "away", name: "Visitante", players: squad("a") } });
  const starter = engine.getState().teams[0].players[10];
  engine.queueSubstitution("home", starter.id, "h-event-reserve");
  assert.equal(engine.getState().events.some(event => event.type === "substitution"), false, "pedido pendente não deve anunciar entrada em campo");
  engine.registerStoppage("throw-in");
  const events = engine.getState().events.filter(event => event.type === "substitution");
  assert.equal(events.length, 1);
  assert.match(events[0].description, /substitui/);
  assert.match(events[0].description, /Reserva do evento/);
});


test("motor gera laterais, faltas com tiro livre, escanteios e pênaltis a partir das jogadas", () => {
  const found = new Set();
  for (let seed = 1; seed <= 900 && found.size < 4; seed++) {
    const engine = createLiveMatch({
      match: { id: "restarts-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h", 76) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a", 70) },
      seed
    });
    for (let half = 0; half < 2; half++) {
      if (half === 1) engine.startSecondHalf();
      for (let step = 0; step < 9; step++) {
        const state = engine.advance(5);
        for (const event of state.events) if (["throw-in", "free-kick", "corner", "penalty"].includes(event.type)) found.add(event.type);
      }
      if (found.size === 4) break;
      if (half === 0 && engine.getState().status !== "halftime") throw new Error("intervalo não alcançado no teste de reposições");
    }
  }
  for (const type of ["throw-in", "free-kick", "corner", "penalty"]) assert.ok(found.has(type), "o motor deve gerar a reposição " + type + " em jogadas simuladas");
});

test("gol de pênalti atualiza placar e estatísticas de gols", () => {
  let converted = null;
  for (let seed = 1; seed <= 900 && !converted; seed++) {
    const engine = createLiveMatch({
      match: { id: "penalty-score-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h", 90) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a", 50) },
      seed
    });
    for (let half = 0; half < 2 && !converted; half++) {
      if (half === 1) engine.startSecondHalf();
      for (let step = 0; step < 9 && !converted; step++) {
        const state = engine.advance(5);
        if (state.events.some(event => event.type === "penalty-goal")) converted = state;
      }
    }
  }
  assert.ok(converted, "a amostra determinística deve conter ao menos um pênalti convertido");
  assert.ok(converted.score.home + converted.score.away > 0);
  assert.ok(converted.stats.home.goals + converted.stats.away.goals > 0);
});

test("paralisações geradas pela partida efetivam substituições pendentes e contam uma janela", () => {
  let verified = false;
  for (let seed = 1; seed <= 120; seed++) {
    const players = [...squad("h"), { id: "h-restart-sub", name: "Reserva de teste", position: "ATA" }];
    const engine = createLiveMatch({
      match: { id: "auto-stoppage-sub-" + seed },
      homeTeam: { id: "home", name: "Mandante", players },
      awayTeam: { id: "away", name: "Visitante", players: squad("a") },
      seed
    });
    const starter = engine.getState().teams[0].players[10];
    engine.queueSubstitution("home", starter.id, "h-restart-sub");
    const state = engine.advance(45);
    if (state.teams[0].substitutionWindowsUsed > 0) {
      assert.equal(state.teams[0].substitutionsUsed, 1);
      assert.equal(state.teams[0].pendingSubstitutions.length, 0);
      verified = true;
      break;
    }
  }
  assert.ok(verified, "uma paralisação real gerada pelo motor deve efetivar a troca pendente");
});


test("tiros de meta posicionam a bola junto à meta e deixam a reposição com o goleiro", () => {
  let found = false;
  for (let seed = 1; seed <= 80 && !found; seed++) {
    const engine = createLiveMatch({
      match: { id: "goal-kick-position-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h" + seed, 82) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a" + seed, 65) },
      seed
    });
    for (let step = 0; step < 360 && !found; step++) {
      const state = engine.advance(0.25);
      const event = state.events.at(-1);
      if (event?.type !== "goal-kick") continue;
      const team = state.teams.find(item => item.id === event.teamId);
      const keeper = team.players.find(player => player.role === "GOL");
      const ownGoalX = team.direction > 0 ? 42 : LIVE_MATCH_FIELD.width - 42;
      assert.equal(state.ball.ownerId, keeper.id);
      assert.ok(Math.abs(state.ball.x - ownGoalX) < 100, "bola deve permanecer na região da meta durante a reposição");
      assert.ok(Math.abs(state.ball.y - LIVE_MATCH_FIELD.height / 2) < 90, "tiro de meta deve começar centralizado");
      found = true;
    }
  }
  assert.ok(found, "a amostra determinística deve produzir ao menos um tiro de meta");
});

test("após gol em jogada, a saída adversária começa no meio-campo", () => {
  let found = false;
  for (let seed = 1; seed <= 80 && !found; seed++) {
    const engine = createLiveMatch({
      match: { id: "kickoff-position-" + seed },
      homeTeam: { id: "home", name: "Mandante", players: squad("h" + seed, 88) },
      awayTeam: { id: "away", name: "Visitante", players: squad("a" + seed, 55) },
      seed
    });
    for (let step = 0; step < 360 && !found; step++) {
      const state = engine.advance(0.25);
      const last = state.events.at(-1);
      const previous = state.events.at(-2);
      if (last?.type !== "kickoff" || previous?.type !== "goal") continue;
      assert.ok(Math.hypot(state.ball.x - LIVE_MATCH_FIELD.width / 2, state.ball.y - LIVE_MATCH_FIELD.height / 2) < 180,
        "a bola deve permanecer próxima ao círculo central após o gol");
      found = true;
    }
  }
  assert.ok(found, "a amostra determinística deve produzir ao menos um gol em jogada");
});


test("faltas podem gerar cartão amarelo e atualizam as estatísticas disciplinares", () => {
  let verified = false;
  for (let seed = 1; seed <= 90 && !verified; seed++) {
    const engine = createLiveMatch({ match: { id: "yellow-card-" + seed }, homeTeam: { id: "home", name: "Mandante", players: squad("h" + seed) }, awayTeam: { id: "away", name: "Visitante", players: squad("a" + seed) }, seed });
    const state = finishMatch(engine);
    const card = state.events.find(event => event.type === "yellow-card");
    if (!card) continue;
    const team = state.teams.find(item => item.id === card.teamId);
    const player = team.players.find(item => item.id === card.playerId) ?? team.sentOff.find(item => item.id === card.playerId);
    assert.ok(player.yellowCards >= 1);
    assert.ok(state.stats[team.side].yellowCards >= 1);
    verified = true;
  }
  assert.ok(verified, "a amostra determinística deve gerar ao menos uma advertência");
});

test("expulsão retira o atleta do campo sem contabilizar substituição", () => {
  let verified = false;
  for (let seed = 1; seed <= 160 && !verified; seed++) {
    const engine = createLiveMatch({ match: { id: "red-card-" + seed }, homeTeam: { id: "home", name: "Mandante", players: squad("h" + seed) }, awayTeam: { id: "away", name: "Visitante", players: squad("a" + seed) }, seed });
    const state = finishMatch(engine);
    const card = state.events.find(event => event.type === "red-card");
    if (!card) continue;
    const team = state.teams.find(item => item.id === card.teamId);
    assert.equal(team.players.some(player => player.id === card.playerId), false);
    assert.ok(team.sentOff.some(player => player.id === card.playerId));
    assert.equal(team.players.length, 10);
    assert.equal(team.substitutionsUsed, 0);
    assert.equal(state.stats[team.side].redCards, 1);
    verified = true;
  }
  assert.ok(verified, "a amostra determinística deve produzir uma expulsão");
});


function ratedSquad(prefix, finishing, keeperReflexes = 60) {
  return positions.map((position, index) => {
    const player = { id: prefix + "-" + index, name: prefix + " Jogador " + index, position, overall: 70, shirtNumber: index + 1 };
    const generated = generatePlayerAttributes(player);
    if (generated.ok) {
      const attributes = { ...generated.attributes };
      if (position === "ATA") Object.assign(attributes, { finishing, attackingPosition: finishing, shotPower: finishing, longShots: finishing });
      if (position === "GOL") Object.assign(attributes, { reflexes: keeperReflexes, diving: keeperReflexes, positioning: keeperReflexes, handling: keeperReflexes });
      player.attributes = attributes;
    }
    return player;
  });
}

test("atributos de finalização e goleiro alteram as chances no motor ao vivo", () => {
  let lowAttackGoals = 0, highAttackGoals = 0, lowKeeperConceded = 0, highKeeperConceded = 0;
  for (let seed = 1; seed <= 36; seed++) {
    const opponent = ratedSquad("op" + seed, 60, 60);
    const low = createLiveMatch({ match: { id: "attr-low-" + seed }, homeTeam: { id: "home", players: ratedSquad("low" + seed, 35, 60) }, awayTeam: { id: "away", players: opponent }, seed });
    const high = createLiveMatch({ match: { id: "attr-high-" + seed }, homeTeam: { id: "home", players: ratedSquad("high" + seed, 95, 60) }, awayTeam: { id: "away", players: opponent }, seed });
    const lowState = finishMatch(low), highState = finishMatch(high);
    lowAttackGoals += lowState.score.home;
    highAttackGoals += highState.score.home;

    const weakKeeper = createLiveMatch({ match: { id: "keeper-low-" + seed }, homeTeam: { id: "home", players: ratedSquad("att" + seed, 85, 60) }, awayTeam: { id: "away", players: ratedSquad("weak" + seed, 60, 35) }, seed });
    const strongKeeper = createLiveMatch({ match: { id: "keeper-high-" + seed }, homeTeam: { id: "home", players: ratedSquad("att" + seed, 85, 60) }, awayTeam: { id: "away", players: ratedSquad("strong" + seed, 60, 95) }, seed });
    lowKeeperConceded += finishMatch(weakKeeper).score.home;
    highKeeperConceded += finishMatch(strongKeeper).score.home;
  }
  assert.ok(highAttackGoals > lowAttackGoals, "atacantes com finalização superior devem marcar mais na amostra");
  assert.ok(highKeeperConceded < lowKeeperConceded, "goleiros com atributos superiores devem sofrer menos gols na amostra");
});


test("atacantes e meias finalizam mais que defensores no motor ao vivo", () => {
  const totals = { attack: 0, midfield: 0, defence: 0 };
  for (let seed = 1; seed <= 48; seed++) {
    const engine = createLiveMatch({
      match: { id: "position-shot-balance-" + seed },
      homeTeam: { id: "home", players: squad("h" + seed, 70) },
      awayTeam: { id: "away", players: squad("a" + seed, 70) },
      seed
    });
    const state = finishMatch(engine);
    for (const player of state.teams.flatMap(team => team.players)) {
      const position = String(player.position).toUpperCase();
      const shots = player.performance?.stats?.shots ?? 0;
      if (["ATA", "PE", "PD"].includes(position)) totals.attack += shots;
      else if (["VOL", "MC", "MEI"].includes(position)) totals.midfield += shots;
      else if (["ZAG", "LE", "LD"].includes(position)) totals.defence += shots;
    }
  }
  assert.ok(totals.attack > totals.defence, "atacantes devem finalizar mais que defensores na amostra");
  assert.ok(totals.midfield > totals.defence, "meias devem finalizar mais que defensores na amostra");
});