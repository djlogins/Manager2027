import test from "node:test";
import { CONMEBOL_RANKING_2027_OFFICIAL, CBF_RANKING_2027_OFFICIAL } from "../js/data/conmebol-2027.js";
import { getClubById } from "../js/data/clubs.js";
import assert from "node:assert/strict";
import {
  calculateCbfLeaguePoints,
  calculateCbfCupPoints,
  calculateCbfRankingPoints,
  calculateConmebolCompetitionPoints,
  calculateConmebolCompetitionSeasonRecords,
  calculateConmebolSeasonPoints,
  applyConmebolYearDepreciation,
  createCareerRankingsState,
  recordCareerRankingSeason,
  getCareerCbfPoints,
  getCareerConmebolPoints,
  getCareerConmebolBreakdown
} from "../js/core/club-rankings-engine.js";

test("pontuação CBF usa os valores oficiais confirmados para os quatro primeiros", () => {
  assert.equal(calculateCbfLeaguePoints({ division: "A", position: 1, participantCount: 20 }), 800);
  assert.equal(calculateCbfLeaguePoints({ division: "B", position: 2, participantCount: 20 }), 320);
  assert.equal(calculateCbfLeaguePoints({ division: "C", position: 3, participantCount: 20 }), 150);
  assert.equal(calculateCbfLeaguePoints({ division: "D", position: 4, participantCount: 64 }), 70);
  assert.equal(calculateCbfLeaguePoints({ division: "A", position: 5, participantCount: 20 }), 552);
  assert.equal(calculateCbfLeaguePoints({ division: "A", position: 24, participantCount: 24 }), 408);
  assert.equal(calculateCbfLeaguePoints({ division: "A", position: 1, participantCount: 0 }), 0);
});

test("Copa do Brasil usa a tabela oficial de fases", () => {
  assert.equal(calculateCbfCupPoints("champion"), 600);
  assert.equal(calculateCbfCupPoints("runnerUp"), 480);
  assert.equal(calculateCbfCupPoints("round1"), 10);
  assert.equal(calculateCbfCupPoints("phase-1"), 10);
  assert.equal(calculateCbfCupPoints("phase-2"), 25);
  assert.equal(calculateCbfCupPoints("phase-3"), 50);
  assert.equal(calculateCbfCupPoints("phase-4"), 100);
  assert.equal(calculateCbfCupPoints("phase-5"), 200);
  assert.equal(calculateCbfCupPoints("phase-6"), 300);
  assert.equal(calculateCbfCupPoints("phase-7"), 400);
  assert.equal(calculateCbfCupPoints("phase-8"), 450);
  assert.equal(calculateCbfCupPoints("unknown"), 0);
});

test("ranking CBF aplica pesos 5, 4, 3, 2 e 1 às cinco temporadas", () => {
  const rows = [2027, 2026, 2025, 2024, 2023, 2022].map(year => ({ year, points: 10 }));
  assert.equal(calculateCbfRankingPoints(rows, 2027), 150);
});

test("ranking CONMEBOL soma desempenho e aplica depreciação anual", () => {
  assert.equal(calculateConmebolCompetitionPoints({ competition: "libertadores", achievement: "champion", wins: 2, draws: 1, groupParticipation: true }), 1300);
  assert.equal(calculateConmebolCompetitionPoints({ competition: "sudamericana", achievement: "runnerUp", wins: 1 }), 348);
  assert.equal(calculateConmebolSeasonPoints({ libertadores: 1000, sudamericana: 0, domesticLeagueChampion: true, seasonYear: 2027 }), 1050);
  assert.equal(applyConmebolYearDepreciation(100, 2027, 2027), 100);
  assert.equal(applyConmebolYearDepreciation(100, 2027, 2028), 90);
  assert.equal(applyConmebolYearDepreciation(100, 2027, 2037), 0);
});

test("dados e evolução dos rankings ficam isolados por carreira", () => {
  const base = { cbf: [{ clubId: "clube-a", points: 100 }], conmebol: [{ clubId: "clube-a", total: 500 }] };
  const careerOne = createCareerRankingsState(base);
  const careerTwo = createCareerRankingsState(base);
  const result = recordCareerRankingSeason(careerOne, {
    year: 2027,
    cbfRecords: [{ clubId: "clube-a", points: 10 }],
    conmebolRecords: [{ clubId: "clube-a", points: 50 }]
  });
  assert.equal(result.ok, true);
  assert.equal(getCareerCbfPoints(result.state, "clube-a", 2027), 150);
  assert.equal(getCareerConmebolPoints(result.state, "clube-a", 2027), 550);
  assert.equal(getCareerCbfPoints(careerTwo, "clube-a", 2027), 100);
  assert.equal(getCareerConmebolPoints(careerTwo, "clube-a", 2027), 500);
  assert.equal(recordCareerRankingSeason(careerTwo, { year: 2026 }).reason, "invalid-season");
});


test("fotografia CONMEBOL 2027 preserva os valores oficiais dos clubes brasileiros mapeados", () => {
  const palmeiras = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "palmeiras");
  const vasco = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "vasco");
  const river = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "river-plate");
  const liga = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "liga-de-quito");
  const bangu = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "bangu");
  const boca = CONMEBOL_RANKING_2027_OFFICIAL.find(row => row.clubId === "boca-juniors");
  assert.deepEqual(palmeiras, { clubId: "palmeiras", position: 1, historic: 1181.6, performance: 9623, total: 10804.6 });
  assert.deepEqual(vasco, { clubId: "vasco", position: 44, historic: 457.6, performance: 1210.8, total: 1668.4 });
  assert.deepEqual(boca, { clubId: "boca-juniors", position: 3, historic: 2875.2, performance: 5199.1, total: 8074.3 });
  assert.deepEqual(river, { clubId: "river-plate", position: 4, historic: 2666.8, performance: 5359, total: 8025.8 });
  assert.deepEqual(liga, { clubId: "liga-de-quito", position: 9, historic: 942.4, performance: 4504.6, total: 5447 });
  assert.deepEqual(bangu, { clubId: "bangu", position: 261, historic: 8, performance: 0, total: 8 });
  assert.ok(CONMEBOL_RANKING_2027_OFFICIAL.every(row =>
    Math.abs(row.historic + row.performance - row.total) < 0.000001
  ));
});


test("fotografia CBF 2027 preserva posições e pontos oficiais dos clubes mapeados", () => {
  const flamengo = CBF_RANKING_2027_OFFICIAL.find(row => row.clubId === "flamengo");
  const vasco = CBF_RANKING_2027_OFFICIAL.find(row => row.clubId === "vasco");
  const palmeiras = CBF_RANKING_2027_OFFICIAL.find(row => row.clubId === "palmeiras");
  const corinthians = CBF_RANKING_2027_OFFICIAL.find(row => row.clubId === "corinthians");
  const atletico = CBF_RANKING_2027_OFFICIAL.find(row => row.clubId === "atletico-mg");
  assert.deepEqual(flamengo, { clubId: "flamengo", position: 1, points: 15832 });
  assert.deepEqual(palmeiras, { clubId: "palmeiras", position: 2, points: 15480 });
  assert.deepEqual(corinthians, { clubId: "corinthians", position: 3, points: 14206 });
  assert.deepEqual(atletico, { clubId: "atletico-mg", position: 4, points: 13690 });
  assert.deepEqual(vasco, { clubId: "vasco", position: 5, points: 12950 });
});


test("Libertadores calcula participação, resultados, fase eliminatória e eliminação preliminar", () => {
  const records = calculateConmebolCompetitionSeasonRecords({
    competition: "libertadores",
    progress: {
      competitionComplete: true, champion: "champion", runnerUp: "runner",
      phases: [
        { id: "fase-1", state: "completed", matches: [{ home: "prelim-loser", away: "prelim-winner", homeGoals: 0, awayGoals: 1 }] },
        { id: "fase-2", state: "completed", matches: [{ home: "prelim-winner", away: "phase2-loser", homeGoals: 2, awayGoals: 0 }] },
        { id: "fase-3", state: "completed", matches: [{ home: "prelim-winner", away: "phase3-loser", homeGoals: 1, awayGoals: 0 }] },
        { id: "grupos", state: "completed", matches: [
          { home: "champion", away: "group-opponent", homeGoals: 2, awayGoals: 0 },
          { home: "runner", away: "group-opponent-2", homeGoals: 1, awayGoals: 1 },
          { home: "r16-loser", away: "group-opponent-3", homeGoals: 0, awayGoals: 0 }
        ] },
        { id: "oitavas", state: "completed", matches: [{ home: "champion", away: "r16-loser", homeGoals: 1, awayGoals: 0 }] },
        { id: "quartas", state: "completed", matches: [{ home: "champion", away: "quarter-opponent", homeGoals: 2, awayGoals: 1 }] },
        { id: "semifinal", state: "completed", matches: [{ home: "champion", away: "semi-opponent", homeGoals: 1, awayGoals: 0 }] },
        { id: "final", state: "completed", matches: [{ home: "champion", away: "runner", homeGoals: 1, awayGoals: 0 }] }
      ]
    }
  });
  const points = Object.fromEntries(records.map(row => [row.clubId, row.points]));
  assert.equal(points.champion, 1500);
  assert.equal(points.runner, 640);
  assert.equal(points["r16-loser"], 240);
  assert.equal(points["prelim-loser"], 25);
  assert.equal(points["phase2-loser"], 25);
  assert.equal(points["phase3-loser"], 25);
});

test("Sul-Americana concede bônus de playoff/R16 sem contar vitórias na fase preliminar", () => {
  const records = calculateConmebolCompetitionSeasonRecords({
    competition: "sudamericana",
    progress: {
      competitionComplete: false,
      phases: [
        { id: "grupos", state: "completed", matches: [{ home: "group-club", away: "group-rival", homeGoals: 2, awayGoals: 0 }] },
        { id: "playoff", state: "completed", matches: [{ home: "playoff-loser", away: "playoff-winner", homeGoals: 0, awayGoals: 1 }] },
        { id: "oitavas", state: "in-progress", matches: [{ home: "playoff-winner", away: "other-club", homeGoals: null, awayGoals: null }] }
      ]
    }
  });
  const points = Object.fromEntries(records.map(row => [row.clubId, row.points]));
  assert.equal(points["group-club"], 108);
  assert.equal(points["playoff-loser"], 60);
});


test("bases oficiais usam identificadores únicos existentes no catálogo do jogo", () => {
  for (const rows of [CBF_RANKING_2027_OFFICIAL, CONMEBOL_RANKING_2027_OFFICIAL]) {
    assert.equal(new Set(rows.map(row => row.clubId)).size, rows.length);
    assert.ok(rows.every(row => Number.isInteger(row.position) && row.position > 0));
    assert.ok(rows.every(row => getClubById(row.clubId)));
  }
});


test("ranking CONMEBOL mantém histórico e soma os novos resultados no desempenho", () => {
  const state = createCareerRankingsState({
    conmebol: [{ clubId: "club-a", historic: 120, performance: 300, total: 420 }]
  });
  const recorded = recordCareerRankingSeason(state, {
    year: 2027, conmebolRecords: [{ clubId: "club-a", points: 80, source: "libertadores-2027" }]
  });
  assert.equal(recorded.ok, true);
  assert.deepEqual(getCareerConmebolBreakdown(recorded.state, "club-a", 2027), {
    historic: 120, performance: 380, total: 500
  });
  assert.equal(getCareerConmebolPoints(recorded.state, "club-a", 2027), 500);
});
