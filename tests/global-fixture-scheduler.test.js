import test from "node:test";
import assert from "node:assert/strict";
import { buildGlobalFixtureSchedule } from "../js/core/global-fixture-scheduler.js";
import { getCompetitionById } from "../js/data/competitions.js";

const catalog = [
  { id: "liga-a", name: "Liga A", countryId: "brazil" },
  { id: "copa-do-brasil-2027", name: "Copa do Brasil", countryId: "brazil" },
  { id: "continental", name: "Competição continental", countryId: "brazil", tier: "International" }
];
const fixtures = {
  "liga-a": [
    { id: "liga-a-1", competitionId: "liga-a", round: 1, home: "vasco", away: "flamengo", date: "2027-04-04", dateSource: "game-generated" },
    { id: "liga-a-2", competitionId: "liga-a", round: 2, home: "vasco", away: "botafogo", date: "2027-04-11", dateSource: "game-generated" }
  ],
  "copa-do-brasil-2027": [
    { id: "cdb-1", competitionId: "copa-do-brasil-2027", round: 1, home: "vasco", away: "bangu", date: "2027-04-04", dateSource: "game-generated" },
    { id: "cdb-final", competitionId: "copa-do-brasil-2027", phase: "final", round: 9, home: "flamengo", away: "botafogo", date: "2027-12-08", dateSource: "game-generated" }
  ],
  continental: [
    { id: "int-1", competitionId: "continental", round: 1, home: "flamengo", away: "fluminense", date: "2027-04-04", dateSource: "game-generated" },
    { id: "int-final", competitionId: "continental", phase: "final", round: 9, home: "vasco", away: "fluminense", date: "2027-12-08", dateSource: "game-generated" }
  ]
};
function factory(id, results, { seasonYear }) {
  return {
    getAvailableMatches() {
      return (fixtures[id] ?? []).map(match => ({
        ...match,
        date: match.date.replace("2027", String(seasonYear)),
        status: results.some(result => result.matchId === match.id) ? "played" : "scheduled"
      }));
    }
  };
}
const career = {
  id: "calendar-test",
  clubId: "vasco",
  competitionId: "liga-a",
  currentDate: "2027-01-01",
  globalFootballState: { updatedAt: "v1", competitions: {}, fixtureSchedule: {} }
};

test("não permite partidas do mesmo clube no mesmo dia e mantém ao menos dois dias de descanso", () => {
  const result = buildGlobalFixtureSchedule(career, { catalog, seasonEngineFactory: factory, futureSeasonYears: 0 });
  const vascoDates = result.fixtures.filter(match => match.home === "vasco" || match.away === "vasco").map(match => match.date).sort();
  for (let index = 1; index < vascoDates.length; index++) {
    const gap = (Date.parse(vascoDates[index] + "T12:00:00Z") - Date.parse(vascoDates[index - 1] + "T12:00:00Z")) / 86400000;
    assert.ok(gap >= 3, "Intervalo insuficiente: " + vascoDates[index - 1] + " e " + vascoDates[index]);
  }
});

test("preserva datas oficiais e desloca partidas geradas para evitar conflito", () => {
  const custom = [
    { id: "fixed", name: "Liga oficial", countryId: "brazil" },
    { id: "other", name: "Copa", countryId: "brazil" }
  ];
  const localFixtures = {
    fixed: [{ id: "fixed-1", competitionId: "fixed", home: "vasco", away: "fluminense", date: "2027-05-12", dateSource: "official-cbf-detailed-table" }],
    other: [{ id: "other-1", competitionId: "other", home: "vasco", away: "botafogo", date: "2027-05-12", dateSource: "game-generated" }]
  };
  const localFactory = id => ({ getAvailableMatches: () => localFixtures[id] ?? [] });
  const result = buildGlobalFixtureSchedule(career, { catalog: custom, seasonEngineFactory: localFactory, futureSeasonYears: 0 });
  assert.equal(result.fixtures.find(match => match.id === "fixed-1").date, "2027-05-12");
  assert.notEqual(result.fixtures.find(match => match.id === "other-1").date, "2027-05-12");
});

test("Copa do Brasil e competições internacionais priorizam meio de semana; finais priorizam fim de semana", () => {
  const result = buildGlobalFixtureSchedule(career, { catalog, seasonEngineFactory: factory, futureSeasonYears: 0 });
  const weekday = date => new Date(date + "T12:00:00Z").getUTCDay();
  const cup = result.fixtures.find(match => match.id === "cdb-1");
  const international = result.fixtures.find(match => match.id === "int-1");
  const cupFinal = result.fixtures.find(match => match.id === "cdb-final");
  assert.ok([2, 3, 4].includes(weekday(cup.date)));
  assert.ok([2, 3, 4].includes(weekday(international.date)));
  assert.ok([0, 6].includes(weekday(cupFinal.date)));
});

test("mantém datas já gravadas quando não há conflito com outras competições", () => {
  const saved = {
    ...career,
    globalFootballState: {
      competitions: {},
      fixtureSchedule: { "liga-a-1": "2027-04-07" }
    }
  };
  const singleCatalog = [{ id: "liga-a", name: "Liga A", countryId: "brazil" }];
  const singleFactory = () => ({
    getAvailableMatches: () => [{
      id: "liga-a-1", competitionId: "liga-a", round: 1,
      home: "vasco", away: "flamengo", date: "2027-04-04", dateSource: "game-generated"
    }]
  });
  const result = buildGlobalFixtureSchedule(saved, { catalog: singleCatalog, seasonEngineFactory: singleFactory, futureSeasonYears: 0 });
  assert.equal(result.fixtures.find(match => match.id === "liga-a-1").date, "2027-04-07");
  assert.equal(result.scheduleByMatchId["liga-a-1"], "2027-04-07");
});

test("uma nova data oficial pode deslocar uma partida gerada que ainda não foi disputada", () => {
  const custom = [
    { id: "official", name: "Liga oficial", countryId: "brazil" },
    { id: "generated", name: "Copa gerada", countryId: "brazil" }
  ];
  const localFixtures = {
    official: [{ id: "official-1", competitionId: "official", home: "vasco", away: "fluminense", date: "2027-05-12", dateSource: "official-cbf-detailed-table" }],
    generated: [{ id: "generated-1", competitionId: "generated", home: "vasco", away: "botafogo", date: "2027-05-08", dateSource: "game-generated" }]
  };
  const localFactory = id => ({ getAvailableMatches: () => localFixtures[id] ?? [] });
  const saved = {
    ...career,
    globalFootballState: {
      competitions: {},
      fixtureSchedule: { "generated-1": "2027-05-12" }
    }
  };
  const result = buildGlobalFixtureSchedule(saved, { catalog: custom, seasonEngineFactory: localFactory, futureSeasonYears: 0 });
  assert.equal(result.fixtures.find(match => match.id === "official-1").date, "2027-05-12");
  assert.notEqual(result.fixtures.find(match => match.id === "generated-1").date, "2027-05-12");
});

test("o calendário identifica conflito entre duas datas oficiais incompatíveis", () => {
  const custom = [
    { id: "official-a", name: "Competição oficial A", countryId: "brazil" },
    { id: "official-b", name: "Competição oficial B", countryId: "brazil" }
  ];
  const localFixtures = {
    "official-a": [{ id: "official-a-1", competitionId: "official-a", home: "vasco", away: "fluminense", date: "2027-05-12", dateSource: "official-cbf-detailed-table" }],
    "official-b": [{ id: "official-b-1", competitionId: "official-b", home: "vasco", away: "botafogo", date: "2027-05-12", dateSource: "official-cbf-detailed-table" }]
  };
  const localFactory = id => ({ getAvailableMatches: () => localFixtures[id] ?? [] });
  const result = buildGlobalFixtureSchedule(career, { catalog: custom, seasonEngineFactory: localFactory, futureSeasonYears: 0 });
  assert.ok(result.conflicts.some(conflict => conflict.reason === "fixed-date-rest-conflict"));
});

test("competições continentais priorizam meio de semana sem tratar ligas estrangeiras como torneios internacionais", () => {
  const custom = [
    { id: "continental-cup", name: "Copa Continental", confederation: "CONMEBOL" },
    { id: "english-league", name: "Liga Nacional", countryId: "england" },
    { id: "domestic-cup", name: "Copa Nacional", countryId: "brazil" }
  ];
  const localFixtures = {
    "continental-cup": [{ id: "continental-1", competitionId: "continental-cup", home: "vasco", away: "fluminense", date: "2027-05-10" }],
    "english-league": [{ id: "english-1", competitionId: "english-league", home: "arsenal", away: "chelsea", date: "2027-05-10" }],
    "domestic-cup": [{ id: "domestic-semi", competitionId: "domestic-cup", home: "botafogo", away: "flamengo", date: "2027-05-10", phase: "semifinal" }]
  };
  const localFactory = id => ({ getAvailableMatches: () => localFixtures[id] ?? [] });
  const result = buildGlobalFixtureSchedule(career, { catalog: custom, seasonEngineFactory: localFactory, futureSeasonYears: 0 });
  const byId = new Map(result.fixtures.map(match => [match.id, match]));
  assert.ok([2, 3, 4].includes(new Date(byId.get("continental-1").date + "T12:00:00Z").getUTCDay()));
  assert.equal(byId.get("english-1").date, "2027-05-10");
  assert.equal(byId.get("domestic-semi").date, "2027-05-10");
});

test("a edição fixa da Copa Argentina 2027 não reaparece duplicada no ano seguinte", () => {
  const competition = getCompetitionById("copa-argentina-2027");
  const cupCareer = {
    ...career,
    clubId: "atenas-rio-cuarto",
    competitionId: "copa-argentina-2027"
  };
  const result = buildGlobalFixtureSchedule(cupCareer, {
    catalog: [competition],
    futureSeasonYears: 1
  });
  assert.equal(result.fixtures.length, 32);
  assert.ok(result.fixtures.every(match => match.seasonYear === 2027));
  assert.equal(result.fixtures.filter(match => match.home === "atenas-rio-cuarto" || match.away === "atenas-rio-cuarto").length, 1);
});

test("reutiliza o calendário quando os dados da carreira não mudam e invalida após novo resultado", () => {
  let engineCreations = 0;
  const custom = [{ id: "cache-league", name: "Liga de cache" }];
  const customFactory = () => {
    engineCreations++;
    return { getAvailableMatches: () => [{ id: "cache-match", competitionId: "cache-league", home: "vasco", away: "flamengo", date: "2027-06-01" }] };
  };
  const cachedCareer = { ...career, id: "schedule-cache-test", competitionId: "cache-league", globalFootballState: { competitions: {}, fixtureSchedule: {} } };
  const first = buildGlobalFixtureSchedule(cachedCareer, { catalog: custom, seasonEngineFactory: customFactory, futureSeasonYears: 0 });
  const second = buildGlobalFixtureSchedule(cachedCareer, { catalog: custom, seasonEngineFactory: customFactory, futureSeasonYears: 0 });
  assert.equal(engineCreations, 1);
  assert.equal(second, first);
  cachedCareer.globalFootballState.competitions["cache-league"] = { results: [{ matchId: "cache-match", homeGoals: 2, awayGoals: 0 }] };
  cachedCareer.globalFootballState.updatedAt = "v2";
  const third = buildGlobalFixtureSchedule(cachedCareer, { catalog: custom, seasonEngineFactory: customFactory, futureSeasonYears: 0 });
  assert.equal(engineCreations, 2);
  assert.equal(third.fixtures[0].status, "played");
  cachedCareer.globalFootballState.scheduleRevision = 1;
  buildGlobalFixtureSchedule(cachedCareer, { catalog: custom, seasonEngineFactory: customFactory, futureSeasonYears: 0 });
  assert.equal(engineCreations, 3);
});
