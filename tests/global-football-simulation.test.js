import test from "node:test";
import assert from "node:assert/strict";
import { simulateGlobalFootball } from "../js/core/global-football-simulation.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { createCareerRankingsState, getCareerCbfPoints, getCareerConmebolPoints } from "../js/core/club-rankings-engine.js";

const neutralSquads = () => [];
const neutralStrength = () => 70;

test("simula os confrontos de outros clubes no dia e salva os resultados por carreira", () => {
  const career = {
    id: "career-global-1",
    clubId: "vasco",
    competitionId: "carioca-2027",
    matchResults: []
  };
  const firstPaulistaMatch = createSeasonEngine("paulista-a1-2027").getAvailableMatches()[0];
  const result = simulateGlobalFootball(career, {
    fromDate: firstPaulistaMatch.date,
    toDate: firstPaulistaMatch.date,
    competitionIds: ["paulista-a1-2027"],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });

  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, 8);
  assert.equal(result.career.globalFootballState.version, 2);
  assert.equal(result.career.globalFootballState.competitions["paulista-a1-2027"].results.length, 8);
  assert.ok(Object.keys(result.career.globalFootballState.fixtureSchedule ?? {}).length > 0);
  assert.ok(result.career.globalFootballState.competitions["paulista-a1-2027"].results.every(item => item.source === "global-ai"));
  assert.equal(result.career.matchResults.length, 0);
});

test("preserva a partida do treinador e inclui seu resultado manual na classificação global", () => {
  const engine = createSeasonEngine("carioca-2027");
  const firstDate = engine.getAvailableMatches()[0].date;
  const dayMatches = engine.getAvailableMatches().filter(match => match.date === firstDate);
  const managerMatch = dayMatches.find(match => match.home === "vasco" || match.away === "vasco");
  assert.ok(managerMatch, "a rodada inicial deve conter a partida do Vasco");
  const managerResult = {
    matchId: managerMatch.id,
    homeGoals: 2,
    awayGoals: 1,
    homeYellowCards: 1,
    awayYellowCards: 0,
    homeRedCards: 0,
    awayRedCards: 0
  };
  const career = {
    id: "career-global-manager",
    clubId: "vasco",
    competitionId: "carioca-2027",
    matchResults: [managerResult]
  };
  const result = simulateGlobalFootball(career, {
    fromDate: firstDate,
    toDate: firstDate,
    competitionIds: ["carioca-2027"],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });

  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, dayMatches.length - 1);
  const saved = result.career.globalFootballState.competitions["carioca-2027"].results;
  assert.equal(saved.length, dayMatches.length);
  assert.equal(saved.find(item => item.matchId === managerMatch.id).homeGoals, 2);
  assert.equal(saved.find(item => item.matchId === managerMatch.id).source, "career-result");
  assert.equal(result.career.matchResults.find(item => item.matchId === managerMatch.id).homeGoals, 2);
  assert.ok(!result.summary.results.some(item => item.matchId === managerMatch.id));
});

test("não duplica partidas quando o mesmo intervalo é processado novamente", () => {
  const career = {
    id: "career-global-idempotent",
    clubId: "vasco",
    competitionId: "carioca-2027",
    matchResults: []
  };
  const date = createSeasonEngine("paulista-a1-2027").getAvailableMatches()[0].date;
  const first = simulateGlobalFootball(career, {
    fromDate: date,
    toDate: date,
    competitionIds: ["paulista-a1-2027"],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  const second = simulateGlobalFootball(first.career, {
    fromDate: date,
    toDate: date,
    competitionIds: ["paulista-a1-2027"],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });

  assert.equal(first.summary.simulatedMatches, 8);
  assert.equal(second.summary.simulatedMatches, 0);
  assert.equal(second.career.globalFootballState.competitions["paulista-a1-2027"].results.length, 8);
});

function completeRegionalResults(competitionId, savedResults = []) {
  const engine = createSeasonEngine(competitionId, savedResults);
  for (const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  for (const match of engine.getAvailableMatches().filter(item => item.phase === "quarterfinal")) {
    assert.equal(engine.recordMatchResult(match.id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  }
  const final = engine.getAvailableMatches().filter(item => item.phase === "regional-final");
  assert.equal(final.length, 2);
  assert.equal(engine.recordMatchResult(final[0].id, { homeGoals: 1, awayGoals: 0 }).ok, true);
  assert.equal(engine.recordMatchResult(final[1].id, { homeGoals: 0, awayGoals: 1 }).ok, true);
  return engine.getResults().filter(item => item.matchId.startsWith(competitionId));
}

test("simulação global conecta os campeões regionais e disputa a final da Copa Verde", () => {
  const north = completeRegionalResults("copa-norte-2027");
  const center = completeRegionalResults("copa-centro-oeste-2027", north);
  const career = {
    id: "career-global-copa-verde", clubId: "vasco", competitionId: "carioca-2027", matchResults: [],
    globalFootballState: { version: 2, competitions: {
      "copa-norte-2027": { results: north },
      "copa-centro-oeste-2027": { results: center }
    } }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-06-03", toDate: "2027-06-13", competitionIds: ["copa-verde-2027"],
    getPlayers: neutralSquads, getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, 2);
  assert.equal(result.career.globalFootballState.competitions["copa-verde-2027"].results.length, 2);
  assert.equal(result.career.globalFootballState.seasons["2027"].competitions["copa-verde-2027"].competitionComplete, true);
});

test("rejeita intervalo de datas inválido sem alterar a carreira", () => {
  const career = { id: "career-global-invalid", clubId: "vasco", competitionId: "carioca-2027" };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-02-30",
    toDate: "2027-02-31",
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid-global-simulation-context");
  assert.equal(career.globalFootballState, undefined);
});


test("clube do treinador passa a ser simulado pela IA depois da demissão", () => {
  const engine = createSeasonEngine("carioca-2027");
  const firstDate = engine.getAvailableMatches()[0].date;
  const dayMatches = engine.getAvailableMatches().filter(match => match.date === firstDate);
  const career = {
    id: "career-global-dismissed",
    clubId: "vasco",
    competitionId: "carioca-2027",
    matchResults: [],
    managerJourney: { dismissed: true }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: firstDate,
    toDate: firstDate,
    competitionIds: ["carioca-2027"],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, dayMatches.length);
  assert.ok(result.summary.results.some(item => item.home === "vasco" || item.away === "vasco"));
});



test("não falha quando motor de liga retorna grupos nulos durante avanço global", () => {
  const competitionId = "belgium-jupiler-pro-league-2026-27";
  const firstMatch = createSeasonEngine(competitionId, [], { seasonYear: 2027 }).getAvailableMatches()[0];
  const career = {
    id: "career-belgium-null-groups",
    clubId: firstMatch.home,
    competitionId,
    currentDate: firstMatch.date,
    matchResults: []
  };
  const result = simulateGlobalFootball(career, {
    fromDate: firstMatch.date,
    toDate: firstMatch.date,
    competitionIds: [competitionId],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.ok(result.summary.simulatedMatches > 0);
  assert.ok(Array.isArray(result.career.globalFootballState.seasons["2027"].competitions[competitionId].standings));
});

test("simula partidas de temporada dividida ainda em 2026 para manter as fases da copa", () => {
  const competitionId = "belgium-croky-cup-2026-27";
  const firstMatch = createSeasonEngine(competitionId, [], { seasonYear: 2027 }).getAvailableMatches()[0];
  assert.equal(firstMatch.date, "2026-09-26");
  const career = {
    id: "career-belgium-split-season",
    clubId: "be-club-brugge",
    competitionId: "belgium-jupiler-pro-league-2026-27",
    currentDate: "2026-09-26",
    matchResults: []
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2026-09-26",
    toDate: "2026-09-26",
    competitionIds: [competitionId],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(result.summary.simulatedMatches, 1);
  assert.equal(result.summary.results[0].matchId, firstMatch.id);
  assert.equal(result.summary.results[0].date, "2026-09-26");
  assert.equal(
    result.career.globalFootballState.competitions[competitionId].results
      .find(item => item.matchId === firstMatch.id)?.source,
    "global-ai"
  );
});


test("atravessa a virada do ano, simula a temporada seguinte e arquiva a classificação", () => {
  const first2028 = createSeasonEngine("paulista-a1-2027", [], { seasonYear: 2028 }).getAvailableMatches()[0];
  const career = { id: "career-global-rollover", clubId: "vasco", competitionId: "carioca-2027", currentDate: "2027-12-31", managerJourney: { dismissed: true }, matchResults: [] };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-12-31", toDate: first2028.date, competitionIds: ["paulista-a1-2027"],
    getPlayers: neutralSquads, getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.ok(result.summary.simulatedMatches >= 8);
  assert.equal(result.summary.results.filter(item => item.seasonYear === 2028).length, 8);
  assert.equal(result.career.season, 2028);
  assert.equal(result.career.globalFootballState.version, 2);
  assert.equal(result.career.globalFootballState.seasons["2028"].competitions["paulista-a1-2027"].matchesWithResults, 8);
});


test("simulação global transfere os quatro eliminados da Libertadores para os grupos da Sul-Americana",()=>{
  const career={
    id:"career-conmebol-cross",
    clubId:"vasco",
    competitionId:"brasileirao-serie-a-2027",
    matchResults:[]
  };
  const result=simulateGlobalFootball(career,{
    fromDate:"2027-01-01",
    toDate:"2027-03-20",
    competitionIds:["libertadores-2027","sul-americana-2027"],
    getPlayers:neutralSquads,
    getTeamStrength:neutralStrength
  });
  assert.equal(result.ok,true);
  const season=result.career.globalFootballState.seasons["2027"];
  const lib=season.competitions["libertadores-2027"].progressSnapshot;
  const sud=season.competitions["sul-americana-2027"].progressSnapshot;
  assert.equal(lib.libertadoresPhase3Losers.length,4);
  assert.ok(sud.phases.some(phase=>phase.id==="grupos"));
  assert.equal(sud.groups && Object.keys(sud.groups).length,8);
  assert.equal(sud.phases.find(phase=>phase.id==="grupos").matches.length,96);
});


test("classificação final das Séries A-D atualiza o ranking CBF dentro do save", () => {
  const career = {
    id: "career-ranking-cbf-integration",
    clubId: "flamengo",
    competitionId: "brasileirao-serie-a-2027",
    matchResults: [],
    rankingsState: createCareerRankingsState({
      cbf: [{ clubId: "flamengo", points: 15832 }]
    }),
    globalFootballState: {
      version: 2,
      competitions: {},
      seasons: {
        "2027": {
          seasonYear: 2027,
          competitions: {
            "brasileirao-serie-a-2027": {
              competitionId: "brasileirao-serie-a-2027",
              seasonYear: 2027,
              competitionComplete: true,
              finalRanking: ["flamengo", "palmeiras", "corinthians", "vasco"]
            }
          }
        }
      }
    }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-12-31",
    toDate: "2027-12-31",
    competitionIds: [],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(result.career.rankingsState.cbfSeasonRecords.length, 4);
  assert.equal(result.career.rankingsState.cbfSeasonRecords.find(row => row.clubId === "flamengo").points, 800);
  assert.equal(getCareerCbfPoints(result.career.rankingsState, "flamengo", 2027), 19832);
  assert.equal(career.rankingsState.cbfSeasonRecords.length, 0);
});


test("ranking CBF soma os pontos oficiais da Copa do Brasil conforme a última fase alcançada", () => {
  const phases = [
    { id: "phase-1", matches: [{ home: "clube-a", away: "clube-b", homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-2", matches: [{ home: "clube-b", away: "clube-c", homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-5", matches: [{ home: "clube-d", away: "clube-e", homeGoals: 1, awayGoals: 0, homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-6", matches: [{ home: "clube-d", away: "clube-f", homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-7", matches: [{ home: "clube-d", away: "clube-g", homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-8", matches: [{ home: "clube-d", away: "clube-h", homeGoals: 1, awayGoals: 0 }] },
    { id: "phase-9", matches: [{ home: "clube-d", away: "clube-e" }] }
  ];
  const career = {
    id: "career-ranking-cbf-cup",
    clubId: "clube-d",
    competitionId: "copa-do-brasil-2027",
    matchResults: [],
    rankingsState: createCareerRankingsState(),
    globalFootballState: {
      version: 2,
      competitions: {},
      seasons: {
        "2027": {
          seasonYear: 2027,
          competitions: {
            "copa-do-brasil-2027": {
              competitionId: "copa-do-brasil-2027",
              seasonYear: 2027,
              competitionComplete: true,
              finalRanking: ["clube-d", "clube-e"],
              progressSnapshot: { champion: "clube-d", runnerUp: "clube-e", phases }
            }
          }
        }
      }
    }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-12-31",
    toDate: "2027-12-31",
    competitionIds: [],
    getPlayers: neutralSquads,
    getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  const rows = result.career.rankingsState.cbfSeasonRecords;
  assert.equal(rows.find(row => row.clubId === "clube-a").points, 10);
  assert.equal(rows.find(row => row.clubId === "clube-b").points, 25);
  assert.equal(rows.find(row => row.clubId === "clube-c").points, 25);
  assert.equal(rows.find(row => row.clubId === "clube-f").points, 300);
  assert.equal(rows.find(row => row.clubId === "clube-g").points, 400);
  assert.equal(rows.find(row => row.clubId === "clube-h").points, 450);
  assert.equal(rows.find(row => row.clubId === "clube-e").points, 480);
  assert.equal(rows.find(row => row.clubId === "clube-d").points, 600);
  assert.equal(career.rankingsState.cbfSeasonRecords.length, 0);
});


test("simulação global atualiza ranking CONMEBOL com snapshots da Libertadores e Sul-Americana", () => {
  const libertadores = {
    competitionComplete: true, champion: "club-champion", runnerUp: "club-runner",
    phases: [
      { id: "grupos", state: "completed", matches: [{ home: "club-champion", away: "group-rival", homeGoals: 2, awayGoals: 0 }] },
      { id: "oitavas", state: "completed", matches: [{ home: "club-champion", away: "club-r16-loser", homeGoals: 1, awayGoals: 0 }] },
      { id: "quartas", state: "completed", matches: [{ home: "club-champion", away: "quarter-rival", homeGoals: 1, awayGoals: 0 }] },
      { id: "semifinal", state: "completed", matches: [{ home: "club-champion", away: "semi-rival", homeGoals: 1, awayGoals: 0 }] },
      { id: "final", state: "completed", matches: [{ home: "club-champion", away: "club-runner", homeGoals: 1, awayGoals: 0 }] }
    ]
  };
  const sulAmericana = {
    competitionComplete: false,
    phases: [
      { id: "grupos", state: "completed", matches: [{ home: "club-suda", away: "suda-rival", homeGoals: 2, awayGoals: 0 }] }
    ]
  };
  const career = {
    id: "career-conmebol-ranking",
    clubId: "vasco",
    competitionId: "carioca-2027",
    matchResults: [],
    rankingsState: createCareerRankingsState(),
    globalFootballState: {
      version: 2, competitions: {}, seasons: {
        "2027": { seasonYear: 2027, competitions: {
          "brasileirao-serie-a-2027": { competitionComplete: false, standings: [{ groupId: "geral", rows: [
            { clubId: "cbf-live-a", played: 1 }, { clubId: "cbf-live-b", played: 1 }, { clubId: "cbf-live-c", played: 0 }
          ] }] },
          "libertadores-2027": { competitionComplete: true, progressSnapshot: libertadores },
          "sul-americana-2027": { competitionComplete: false, progressSnapshot: sulAmericana },
          "liga-profesional-argentina-2027": { competitionComplete: true, champion: "domestic-champion" }
        } }
      }
    }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-12-31", toDate: "2027-12-31", competitionIds: [],
    getPlayers: neutralSquads, getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(getCareerConmebolPoints(result.career.rankingsState, "club-champion", 2027), 1500);
  assert.equal(getCareerConmebolPoints(result.career.rankingsState, "club-r16-loser", 2027), 100);
  assert.equal(getCareerConmebolPoints(result.career.rankingsState, "club-suda", 2027), 108);
  assert.equal(getCareerConmebolPoints(result.career.rankingsState, "domestic-champion", 2027), 50);
  assert.equal(getCareerCbfPoints(result.career.rankingsState, "cbf-live-a", 2027), 4000);
  assert.equal(getCareerCbfPoints(result.career.rankingsState, "cbf-live-b", 2027), 3200);
  assert.equal(result.career.rankingsState.cbfSeasonRecords.find(row => row.clubId === "cbf-live-a").provisional, true);
});


test("ranking CBF acompanha a fase provisória alcançada na Copa do Brasil", () => {
  const career = {
    id: "career-cbf-cup-provisional",
    clubId: "club-a",
    competitionId: "copa-do-brasil-2027",
    matchResults: [],
    rankingsState: createCareerRankingsState(),
    globalFootballState: {
      version: 2, competitions: {}, seasons: {
        "2027": { seasonYear: 2027, competitions: {
          "copa-do-brasil-2027": {
            competitionComplete: false,
            progressSnapshot: {
              competitionComplete: false,
              phases: [
                { id: "phase-1", matches: [{ home: "club-a", away: "club-b", homeGoals: 1, awayGoals: 0 }] },
                { id: "phase-2", matches: [{ home: "club-a", away: "club-c", homeGoals: 0, awayGoals: 1 }] }
              ]
            }
          }
        } }
      }
    }
  };
  const result = simulateGlobalFootball(career, {
    fromDate: "2027-12-31", toDate: "2027-12-31", competitionIds: [],
    getPlayers: neutralSquads, getTeamStrength: neutralStrength
  });
  assert.equal(result.ok, true);
  assert.equal(getCareerCbfPoints(result.career.rankingsState, "club-a", 2027), 125);
  assert.equal(getCareerCbfPoints(result.career.rankingsState, "club-b", 2027), 50);
  assert.equal(result.career.rankingsState.cbfSeasonRecords.find(row => row.clubId === "club-a").provisional, true);
});
