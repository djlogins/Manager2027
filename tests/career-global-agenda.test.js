import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCalendarMonth,
  getCareerCompetitionFixtures,
  getCareerCompetitionResults,
  getTransferWindowForDate,
  getCareerStartDate
} from "../js/core/career-global-agenda.js";

test("agenda pessoal reúne jogos do clube em várias competições e ordena por data", () => {
  const calls = [];
  const career = {
    clubId: "vasco",
    competitionId: "carioca",
    currentDate: "2027-01-01",
    matchResults: [{ matchId: "carioca-1", homeGoals: 1, awayGoals: 0 }],
    globalFootballState: { competitions: { brasileirao: { results: [{ matchId: "br-1", homeGoals: 2, awayGoals: 2 }] } } }
  };
  const fixtures = getCareerCompetitionFixtures(career, {
    catalog: [{ id: "carioca", name: "Carioca" }, { id: "brasileirao", name: "Brasileirão" }],
    futureSeasonYears: 0,
    seasonEngineFactory: (id, results, { seasonYear }) => {
      calls.push({ id, results, seasonYear });
      return { getAvailableMatches: () => id === "carioca"
        ? [{ id: "carioca-1", date: "2027-01-20", home: "vasco", away: "flamengo" }]
        : [{ id: "br-1", date: "2027-04-01", home: "fluminense", away: "vasco" }] };
    }
  });
  assert.deepEqual(fixtures.map(item => item.id), ["carioca-1", "br-1"]);
  assert.equal(fixtures[1].competitionId, "brasileirao");
  assert.equal(calls.length, 2);
  assert.equal(calls[0].results[0].homeGoals, 1);
  assert.equal(calls[1].results[0].awayGoals, 2);
});

test("a agenda ignora partidas de outros clubes e elimina IDs duplicados", () => {
  const fixtures = getCareerCompetitionFixtures({ clubId: "vasco", currentDate: "2027-01-01" }, {
    catalog: [{ id: "a" }, { id: "b" }],
    futureSeasonYears: 0,
    seasonEngineFactory: id => ({ getAvailableMatches: () => [
      { id: "same", date: "2027-02-01", home: "vasco", away: "time-a" },
      { id: "other", date: "2027-02-02", home: "time-b", away: "time-c" }
    ] })
  });
  assert.equal(fixtures.length, 1);
  assert.equal(fixtures[0].id, "same");
});

test("resultados da competição selecionada e das demais são lidos sem misturar campeonatos", () => {
  const career = {
    competitionId: "carioca",
    matchResults: [{ matchId: "one", homeGoals: 1, awayGoals: 0 }],
    globalFootballState: { competitions: { brasileirao: { results: [{ matchId: "two", homeGoals: 0, awayGoals: 0 }] } } }
  };
  assert.equal(getCareerCompetitionResults(career, "carioca")[0].matchId, "one");
  assert.equal(getCareerCompetitionResults(career, "brasileirao")[0].matchId, "two");
  assert.deepEqual(getCareerCompetitionResults(career, "paulista"), []);
});

test("agenda da Copa Verde combina resultados das duas competições regionais", () => {
  const career = {
    competitionId: "carioca-2027",
    globalFootballState: { competitions: {
      "copa-norte-2027": { results: [{ matchId: "north-final", homeGoals: 1, awayGoals: 0 }] },
      "copa-centro-oeste-2027": { results: [{ matchId: "center-final", homeGoals: 0, awayGoals: 1 }] }
    } }
  };
  const results = getCareerCompetitionResults(career, "copa-verde-2027");
  assert.deepEqual(results.map(item => item.matchId).sort(), ["center-final", "north-final"]);
});

test("janelas globais cobrem janeiro e julho-agosto completos", () => {
  assert.equal(getTransferWindowForDate("2027-01-01").id, "january");
  assert.equal(getTransferWindowForDate("2027-01-31").id, "january");
  assert.equal(getTransferWindowForDate("2027-02-01"), null);
  assert.equal(getTransferWindowForDate("2027-07-01").id, "mid-year");
  assert.equal(getTransferWindowForDate("2027-08-31").id, "mid-year");
  assert.equal(getTransferWindowForDate("2027-09-01"), null);
});


test("clubes brasileiros começam em 1º de janeiro e clubes estrangeiros mantêm seu calendário", () => {
  assert.equal(getCareerStartDate({ season: 2027, countryId: "brazil", startDate: "2027-03-20" }, { id: "vasco", state: "RJ" }), "2027-01-01");
  assert.equal(getCareerStartDate({ season: 2027, countryId: "brazil", startDate: "2027-03-20" }, { id: "palmeiras", state: "SP" }), "2027-01-01");
  assert.equal(getCareerStartDate({ season: 2027, countryId: "england", startDate: "2027-08-10" }, { id: "foreign-club", country: "England" }), "2027-08-10");
});

test("grade mensal começa na segunda-feira e preserva vários compromissos no mesmo dia", () => {
  const month = buildCalendarMonth(2027, 1, [
    { id: "match", date: "2027-01-01", type: "match" },
    { id: "market", date: "2027-01-01", type: "transfer-window" }
  ]);
  assert.deepEqual(month.weekdays, ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]);
  const dayOne = month.weeks.flat().find(cell => cell?.date === "2027-01-01");
  assert.equal(dayOne.events.length, 2);
  assert.equal(dayOne.transferWindow.id, "january");
  assert.equal(month.weeks[0][4].day, 1);
});

test("a grade mensal valida os parâmetros e respeita anos bissextos", () => {
  assert.throws(() => buildCalendarMonth(2027, 13), TypeError);
  const february = buildCalendarMonth(2028, 2);
  assert.equal(february.weeks.flat().filter(Boolean).length, 29);
});

test("tela do calendário usa grade mensal, escudo do adversário e indicação casa/fora", async () => {
  const { readFile } = await import("node:fs/promises");
  const moduleSource = await readFile(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
  const stylesheet = await readFile(new URL("../css/global.css", import.meta.url), "utf8");
  assert.match(moduleSource, /CALENDÁRIO GLOBAL/);
  assert.match(moduleSource, /career-month-opponent-crest/);
  assert.match(moduleSource, /career-month-home-away/);
  assert.match(moduleSource, /data-calendar-month-shift/);
  assert.match(stylesheet, /career-month-grid/);
  assert.match(stylesheet, /#8bd9ff/i);
});

test("resultado de cada partida usa a competição identificada no próprio fixture", async () => {
  const { readFile } = await import("node:fs/promises");
  const moduleSource = await readFile(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
  assert.match(moduleSource, /function createCareerMatchSeasonEngine\(career, match\)/);
  assert.match(moduleSource, /function saveCareerMatchResults\(career, match, results\)/);
  assert.match(moduleSource, /getCareerSchedule\(career\)/);
});


test("calendário permite abrir detalhes sobrepostos de uma data e voltar ao mês atual ao reentrar", async () => {
  const { readFile } = await import("node:fs/promises");
  const moduleSource = await readFile(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
  const stylesheet = await readFile(new URL("../css/global.css", import.meta.url), "utf8");
  assert.match(moduleSource, /data-calendar-day/);
  assert.match(moduleSource, /data-calendar-day-dialog/);
  assert.match(moduleSource, /getCareerSchedule\(career\)\.filter\(match => match\.date === date\)/);
  assert.match(moduleSource, /calendarMonthOffset = 0/);
  assert.match(moduleSource, /currentView !== view/);
  assert.match(moduleSource, /data-close-calendar-day/);
  assert.match(stylesheet, /career-day-detail-backdrop/);
  assert.match(stylesheet, /career-day-detail-dialog/);
});


test("carreiras da Argentina começam em 1º de janeiro para aproveitar a janela de transferências", () => {
  const competition = { season: 2027, country: "Argentina", countryId: "argentina", startDate: "2027-01-24" };
  const club = { id: "river-plate", country: "Argentina", countryId: "argentina" };
  assert.equal(getCareerStartDate(competition, club), "2027-01-01");
});

test("carreiras do Chile começam em 1º de janeiro para aproveitar a janela de transferências", () => {
  const competition = { season: 2027, country: "Chile", countryId: "chile", startDate: "2027-01-30" };
  const club = { id: "colo-colo", country: "Chile", countryId: "chile" };
  assert.equal(getCareerStartDate(competition, club), "2027-01-01");
  assert.equal(getCareerStartDate({ ...competition, country: undefined }, { ...club, country: undefined }), "2027-01-01");
});

test("carreiras da Bolívia começam em 1º de janeiro antes da Copa e da liga", () => {
  const competition = { season: 2027, country: "Bolívia", federation: "FBF", startDate: "2027-06-12" };
  const club = { id: "bolivar", country: "Bolívia" };
  assert.equal(getCareerStartDate(competition, club), "2027-01-01");
  assert.equal(getCareerStartDate({ ...competition, country: undefined, countryId: "bolivia" }, { ...club, country: undefined, countryId: "bolivia" }), "2027-01-01");
});
