import test from "node:test";
import assert from "node:assert/strict";
import {
  createGlobalCalendar,
  buildCareerGlobalCalendar,
  getFifaWindowRecords,
  isValidCalendarDate
} from "../js/core/global-calendar.js";
import { createCareerTime } from "../js/core/career-time.js";

function mockStorage(initialCareer) {
  let saved = { ...initialCareer };
  return {
    get(id) { return id === saved.id ? { ...saved } : null; },
    save(career) { saved = { ...career }; return { ok: true, career: { ...saved } }; }
  };
}

test("a linha do tempo mantém uma única data global com temporadas sobrepostas", () => {
  const calendar = createGlobalCalendar({
    careerId: "global-timeline-1",
    currentDate: "2027-01-15",
    seasons: [
      { id: "europe:2026-27", competitionId: "europe", seasonLabel: "2026/27", calendarType: "split-year", startDate: "2026-08-01", endDate: "2027-05-31" },
      { id: "brazil:2027", competitionId: "brazil", seasonLabel: "2027", calendarType: "calendar-year", startDate: "2027-01-01", endDate: "2027-12-31" }
    ],
    events: [
      { id: "europe-match", type: "match", title: "Liga europeia", competitionId: "europe", seasonId: "europe:2026-27", date: "2027-01-15" },
      { id: "brazil-match", type: "match", title: "Liga brasileira", competitionId: "brazil", seasonId: "brazil:2027", date: "2027-01-15" }
    ]
  });

  assert.equal(calendar.currentDate, "2027-01-15");
  assert.deepEqual(calendar.getSeasonsForDate("2027-01-15").map(item => item.id), ["europe:2026-27", "brazil:2027"]);
  assert.deepEqual(calendar.getEventsOnDate("2027-01-15").map(item => item.id), ["brazil-match", "europe-match"]);
});

test("eventos com duração aparecem em cada dia da janela sem gerar partidas fictícias", () => {
  const calendar = createGlobalCalendar({
    careerId: "global-timeline-window",
    currentDate: "2030-06-20",
    events: [
      { id: "world-cup-window", type: "competition-window", title: "Copa do Mundo", competitionId: "fifa-world-cup", date: "2030-06-13", endDate: "2030-07-21", source: "official" }
    ]
  });

  assert.equal(calendar.getEventsOnDate("2030-06-20").length, 1);
  assert.equal(calendar.getEventsOnDate("2030-07-21").length, 1);
  assert.equal(calendar.getEventsOnDate("2030-07-22").length, 0);
  assert.equal(calendar.getEventsBetween("2030-07-01", "2030-07-05").length, 1);
  assert.equal(calendar.getNextEvent({ fromDate: "2030-07-01" }).id, "world-cup-window");
});

test("registros inválidos e IDs duplicados são identificados sem corromper o calendário", () => {
  const calendar = createGlobalCalendar({
    careerId: "global-timeline-validation",
    currentDate: "2027-01-01",
    seasons: [
      { id: "bad-season", competitionId: "x", startDate: "2027-02-30", endDate: "2027-03-01" },
      { id: "same-season", competitionId: "x", startDate: "2027-01-01", endDate: "2027-12-31" },
      { id: "same-season", competitionId: "y", startDate: "2027-01-01", endDate: "2027-12-31" }
    ],
    events: [
      { id: "bad-event", date: "2027-02-30" },
      { id: "same-event", type: "match", date: "2027-01-02" },
      { id: "same-event", type: "match", date: "2027-01-03" }
    ]
  });

  assert.equal(isValidCalendarDate("2028-02-29"), true);
  assert.equal(isValidCalendarDate("2027-02-29"), false);
  assert.equal(calendar.seasons.length, 1);
  assert.equal(calendar.events.length, 1);
  assert.deepEqual(calendar.issues.map(item => item.type), ["invalid-season", "duplicate-season", "invalid-event", "duplicate-event"]);
});

test("calendário de carreira reúne partidas de todas as competições com motor ativo", () => {
  const career = {
    id: "career-world-calendar",
    clubId: "vasco",
    competitionId: "carioca-2027",
    currentDate: "2027-01-01",
    matchResults: []
  };
  const calendar = buildCareerGlobalCalendar(career, { futureSeasonYears: 0 });
  const competitionIds = new Set(calendar.events.filter(item => item.type === "match").map(item => item.competitionId));

  assert.ok(competitionIds.has("carioca-2027"));
  assert.ok(competitionIds.has("paulista-a1-2027"));
  assert.ok(competitionIds.has("brasileirao-serie-a-2027"));
  assert.ok(competitionIds.has("brasileirao-serie-b-2027"));
  assert.equal(new Set(calendar.events.filter(item => item.type === "match").map(item => item.id)).size, calendar.events.filter(item => item.type === "match").length);
  assert.ok(calendar.events.length > 800);
  assert.equal(calendar.careerId, career.id);
});

test("calendário da Copa Verde recebe resultados salvos da Copa Norte e Centro-Oeste", () => {
  let received = [];
  const career = {
    id: "career-verde-calendar", clubId: "vasco", competitionId: "carioca-2027", currentDate: "2027-01-01",
    globalFootballState: { competitions: {
      "copa-norte-2027": { results: [{ matchId: "north-final", homeGoals: 1, awayGoals: 0 }] },
      "copa-centro-oeste-2027": { results: [{ matchId: "center-final", homeGoals: 0, awayGoals: 1 }] }
    } }
  };
  buildCareerGlobalCalendar(career, {
    catalog: [{ id: "copa-verde-2027", name: "Copa Verde" }], futureSeasonYears: 0,
    seasonEngineFactory: (id, results) => {
      received = results;
      return { getAvailableMatches: () => [] };
    }
  });
  assert.deepEqual(received.map(item => item.matchId).sort(), ["center-final", "north-final"]);
});

test("catálogo FIFA só cria janelas quando início e fim foram efetivamente cadastrados", () => {
  const fifa = getFifaWindowRecords();
  assert.ok(fifa.events.some(item => item.competitionId === "fifa-world-cup" && item.date === "2030-06-13" && item.endDate === "2030-07-21"));
  assert.equal(fifa.events.some(item => item.competitionId === "fifa-arab-cup"), false);
  assert.equal(fifa.events.some(item => item.competitionId === "fifa-club-world-cup"), false);
});

test("o resumo diário pode incluir a agenda mundial sem bloquear o jogo do treinador", () => {
  const career = { id: "career-global-time", currentDate: "2027-01-12", competitionId: "carioca-2027", dayHistory: [] };
  const storage = mockStorage(career);
  const time = createCareerTime({
    career,
    storage,
    getMatches: () => [{ id: "manager-match", date: "2027-01-14", home: "vasco", away: "flamengo", status: "scheduled" }],
    getCalendarEvents: date => date === "2027-01-13"
      ? [{ id: "global-match", type: "match", title: "Partida internacional", date, home: "real-madrid", away: "barcelona", status: "scheduled" }]
      : []
  });

  const preview = time.getDayPreview();
  assert.equal(preview.toDate, "2027-01-13");
  assert.equal(preview.matchCount, 1);
  assert.equal(preview.events[0].id, "global-match");
  const nextMatch = time.getNextMatch();
  assert.equal(nextMatch.id, "manager-match");
  const advanced = time.advanceDay({ confirmed: true });
  assert.equal(advanced.ok, true);
  assert.equal(advanced.summary.events[0].id, "global-match");
});

test("o resumo diário reflete os resultados globais processados antes de salvar o dia", () => {
  const career = { id: "career-global-summary", currentDate: "2027-01-12", dayHistory: [] };
  const storage = mockStorage(career);
  const time = createCareerTime({
    career,
    storage,
    getCalendarEvents: (date, processedCareer) => [{
      id: "ai-match",
      type: "match",
      title: "Partida da IA",
      date,
      status: processedCareer?.globalFootballState ? "completed" : "scheduled"
    }],
    processAdvancement: saved => ({
      ok: true,
      career: { ...saved, globalFootballState: { version: 2, updatedAt: "2027-01-13" } }
    })
  });

  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, true);
  assert.equal(result.summary.events[0].status, "completed");
});

test("a linha do tempo não altera saves ao ser apenas consultada", () => {
  const career = { id: "career-calendar-readonly", currentDate: "2027-01-01", competitionId: "carioca-2027", matchResults: [] };
  const calendar = buildCareerGlobalCalendar(career, { futureSeasonYears: 0 });
  assert.equal(career.globalCalendarState, undefined);
  assert.equal(calendar.currentDate, "2027-01-01");
  assert.ok(calendar.getEventsBetween("2027-01-01", "2027-12-31").some(event => event.type === "match"));
});
