import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { allocateNationalPlaces } from "../js/core/national-qualification.js";

function record(engine, match, score = {}) {
  const payload = { homeGoals: 1, awayGoals: 0, ...score };
  const result = engine.recordMatchResult(match.id, payload);
  assert.equal(result.ok, true, `Falha ao registrar ${match.id}: ${result.reason}`);
}

function completeSeason(engine, competitionId) {
  for (let step = 0; step < 10; step++) {
    const recorded = new Set(engine.getResults().map(item => item.matchId));
    const pending = engine.getAvailableMatches().filter(match => !recorded.has(match.id));
    if (!pending.length) return engine.getProgress();

    for (const match of pending) {
      if (competitionId === "paulista-a1-2027" && match.phase === "final") {
        if (match.leg === 2) record(engine, match, { homeGoals: 1, awayGoals: 1, homePenalties: 5, awayPenalties: 4 });
        else record(engine, match, { homeGoals: 1, awayGoals: 1 });
      } else if ((match.phase === "semifinal" || match.phase === "taca-rio") && match.leg === 1) {
        record(engine, match, { homeGoals: 2, awayGoals: 0 });
      } else if ((match.phase === "semifinal" || match.phase === "taca-rio") && match.leg === 2) {
        record(engine, match, { homeGoals: 0, awayGoals: 1 });
      } else {
        record(engine, match);
      }
    }
  }
  throw new Error("A temporada não terminou dentro do limite de etapas.");
}

test("Carioca: partidas cruzadas alimentam as duas classificações", () => {
  const engine = createSeasonEngine("carioca-2027");
  const firstPhase = engine.getAvailableMatches().filter(match => match.phase === "taça-guanabara");
  assert.equal(firstPhase.length, 36);
  for (const match of firstPhase) record(engine, match);

  const groupA = engine.getStandings("A");
  const groupB = engine.getStandings("B");
  assert.equal(groupA.length, 6);
  assert.equal(groupB.length, 6);
  assert.ok(groupA.every(row => row.played === 6));
  assert.ok(groupB.every(row => row.played === 6));
  const totalPoints = [...groupA, ...groupB].reduce((sum, row) => sum + row.points, 0);
  assert.equal(totalPoints, 108);
});

test("Carioca: completa Grupo X, mata-matas, finais e classificação geral", () => {
  const engine = createSeasonEngine("carioca-2027");
  const progress = completeSeason(engine, "carioca-2027");
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 12);
  assert.equal(new Set(progress.finalRanking).size, 12);
  assert.equal(progress.groupXClubs.length, 4);
  assert.equal(progress.groupXStandings.length, 4);
  assert.ok(progress.relegated);
  assert.ok(progress.champion);
  assert.ok(progress.tacaRioChampion);
});

test("Paulistão: aguarda definição oficial do formato da final sem inventar ida e volta", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  const progress = completeSeason(engine, "paulista-a1-2027");
  assert.equal(progress.competitionComplete, false);
  assert.equal(progress.finalRanking, null);
  assert.equal(progress.champion, null);
  assert.equal(progress.phases.find(phase => phase.id === "final").matches.length, 0);
  assert.match(progress.phases.find(phase => phase.id === "final").note, /definição oficial/);
  assert.equal(progress.relegated.length, 2);
});

test("Resultados posteriores impedem alteração retroativa da primeira fase", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  completeSeason(engine, "paulista-a1-2027");
  const first = engine.getFixtures()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 0, awayGoals: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "dependent-results-exist");
});

test("Pênaltis não podem ser lançados na primeira fase", () => {
  const engine = createSeasonEngine("paulista-a1-2027");
  const first = engine.getFixtures()[0];
  const result = engine.recordMatchResult(first.id, { homeGoals: 1, awayGoals: 1, homePenalties: 4, awayPenalties: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "penalties-not-allowed");
});


test("Paulistão usa as datas-base oficiais publicadas pela FPF", () => {
  const engine=createSeasonEngine("paulista-a1-2027");
  const expected=["2027-01-10","2027-01-13","2027-01-17","2027-01-20","2027-01-24","2027-01-31","2027-02-06","2027-02-14"];
  for(let round=1;round<=8;round++){
    const matches=engine.getFixtures().filter(match=>match.round===round);
    assert.equal(matches.length,8);
    assert.ok(matches.every(match=>match.date===expected[round-1]&&match.dateSource==="official-base"));
  }
});

test("Carioca destina Copa do Brasil 2028 aos quatro primeiros e ao campeão da Taça Rio 2027", () => {
  const ranking=["campeao","vice","terceiro","quarto","quinto","sexto"];
  const places=allocateNationalPlaces({competitionId:"carioca-2027",finalRanking:ranking,tacaRioChampion:"taca-rio"});
  assert.deepEqual(places.places.copaDoBrasil2028.clubs,["campeao","vice","terceiro","quarto","taca-rio"]);
  assert.equal(places.places.copaDoBrasil2028.status,"determined");
  assert.equal(places.places.brasileiraoSerieD2028.required,2);
});

test("Carioca não duplica vaga da Copa do Brasil se o campeão da Taça Rio já estiver entre os quatro primeiros", () => {
  const places=allocateNationalPlaces({competitionId:"carioca-2027",finalRanking:["campeao","vice","terceiro","quarto"],tacaRioChampion:"terceiro"});
  assert.deepEqual(places.places.copaDoBrasil2028.clubs,["campeao","vice","terceiro","quarto"]);
});


test("gera calendário da temporada seguinte com datas e identificadores próprios", () => {
  const first2027 = createSeasonEngine("paulista-a1-2027");
  const first2028 = createSeasonEngine("paulista-a1-2027", [], { seasonYear: 2028 });
  assert.equal(first2027.getFixtures()[0].date, "2027-01-10");
  assert.equal(first2028.getFixtures()[0].date, "2028-01-10");
  assert.notEqual(first2027.getFixtures()[0].id, first2028.getFixtures()[0].id);
  const match = first2028.getAvailableMatches()[0];
  record(first2028, match);
  assert.equal(first2028.getStandings("geral").reduce((sum, row) => sum + row.played, 0), 2);
});
test("fases geradas do Carioca usam o ano correto e não colidem com temporadas anteriores", () => {
  const engine = createSeasonEngine("carioca-2027", [], { seasonYear: 2028 });
  const progress = completeSeason(engine, "carioca-2027");
  assert.equal(progress.competitionComplete, true);
  assert.ok(engine.getAvailableMatches().every(match => match.id.includes("2028")));
});


test("Amapazão: importa os 28 jogos da tabela oficial em sete rodadas", () => {
  const engine = createSeasonEngine("amapaense-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 28);
  for (let round=1; round<=7; round++) {
    const matches=fixtures.filter(match=>match.round===round);
    assert.equal(matches.length,4);
    assert.ok(matches.every(match=>match.dateSource==="official-base"));
  }
  assert.equal(fixtures[0].date,"2027-01-23");
  assert.equal(fixtures[27].date,"2027-03-08");
});

test("Amapazão: define quatro semifinalistas, respeita vantagem dos dois primeiros e conclui a final", () => {
  const engine=createSeasonEngine("amapaense-2027");
  const first=engine.getAvailableMatches().filter(match=>match.phase==="first");
  for(const match of first) record(engine,match,{homeGoals:1,awayGoals:0});
  const progress=engine.getProgress();
  assert.equal(progress.qualified.length,4);
  const semis=engine.getAvailableMatches().filter(match=>match.phase==="semifinal");
  assert.equal(semis.length,4);
  assert.deepEqual(semis.map(match=>match.date).sort(),["2027-03-13","2027-03-15","2027-03-18","2027-03-20"]);
  for(const match of semis) record(engine,match,{homeGoals:1,awayGoals:0});
  const final=engine.getAvailableMatches().find(match=>match.phase==="final");
  assert.ok(final);
  assert.equal(final.date,"2027-03-27");
  record(engine,final,{homeGoals:2,awayGoals:0});
  const completed=engine.getProgress();
  assert.equal(completed.competitionComplete,true);
  assert.equal(completed.finalRanking.length,8);
  assert.equal(completed.relegated.length,2);
  assert.ok(completed.champion);
  const places=engine.getNationalPlaces();
  assert.deepEqual(places.places.brasileiraoSerieD2028.clubs,completed.finalRanking.slice(0,2));
  assert.deepEqual(places.places.copaDoBrasil2028.clubs,completed.finalRanking.slice(0,3));
  assert.deepEqual(places.places.copaNorte2028.clubs,[completed.finalRanking[0]]);
});


test("Bolívia 2027: Liga tem 16 clubes, 30 rodadas e vagas continentais", () => {
  const engine = createSeasonEngine("division-profesional-bolivia-2027");
  const fixtures = engine.getFixtures();
  assert.equal(fixtures.length, 240);
  assert.equal(new Set(fixtures.map(match => match.round)).size, 30);
  assert.equal(engine.getStandings().length, 16);
  assert.equal(engine.getProgress().competitionComplete, false);
  for (const match of fixtures) record(engine, match);
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.equal(progress.finalRanking.length, 16);
  const places = engine.getNationalPlaces().places;
  assert.equal(places.copaLibertadores2028.clubs.length, 2);
  assert.equal(places.copaSulAmericana2028.clubs.length, 4);
});

test("Bolívia 2027: Copa División Profesional tem grupos e mata-mata progressivo", () => {
  const engine = createSeasonEngine("copa-division-profesional-bolivia-2027");
  assert.equal(engine.getFixtures().length, 128);
  assert.equal(engine.getGroups().length, 2);
  assert.equal(engine.getStandings("A").length, 8);
  for (const match of engine.getFixtures()) record(engine, match);
  let pending = engine.getAvailableMatches().filter(match => match.phase === "quartas");
  assert.equal(pending.length, 4);
  for (const match of pending) record(engine, match);
  pending = engine.getAvailableMatches().filter(match => match.phase === "semifinal");
  assert.equal(pending.length, 2);
  for (const match of pending) record(engine, match);
  const final = engine.getAvailableMatches().find(match => match.phase === "final");
  assert.ok(final);
  record(engine, final);
  const progress = engine.getProgress();
  assert.equal(progress.competitionComplete, true);
  assert.ok(progress.champion);
  assert.ok(progress.runnerUp);
  assert.equal(progress.finalRanking.length, 2);
  assert.deepEqual(engine.getNationalPlaces().places.copaLibertadores2028.clubs, [progress.champion, progress.runnerUp]);
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.required, 2);
});

test("Libertadores e Sul-Americana usam motores continentais próprios", () => {
  const libertadores = createSeasonEngine("libertadores-2027");
  const sulAmericana = createSeasonEngine("sul-americana-2027");
  assert.equal(libertadores.getFixtures().length, 6);
  assert.equal(sulAmericana.getFixtures().length, 32);
  assert.equal(libertadores.getProgress().competitionComplete, false);
  assert.equal(sulAmericana.getProgress().competitionComplete, false);
});
