import test from "node:test";
import assert from "node:assert/strict";
import { addCalendarDays, createCareerTime } from "../js/core/career-time.js";

function mockStorage(initialCareer) {
  let saved = { ...initialCareer };
  let failWrites = false;
  return {
    get(id) { return id === saved.id ? { ...saved } : null; },
    save(career) {
      if (failWrites) return { ok: false, reason: "storage-unavailable" };
      saved = { ...career };
      return { ok: true, career: { ...saved } };
    },
    setFailWrites(value) { failWrites = value; }
  };
}

function createFixtureCareer(overrides = {}) {
  return {
    id: "career-time-test",
    competitionId: "carioca-2027",
    currentDate: "2027-01-12",
    dayHistory: [],
    ...overrides
  };
}

test("avança datas corretamente, incluindo virada de mês e ano bissexto", () => {
  assert.equal(addCalendarDays("2027-01-31", 1), "2027-02-01");
  assert.equal(addCalendarDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addCalendarDays("2028-02-29", 1), "2028-03-01");
  assert.equal(addCalendarDays("2027-12-31", 1), "2028-01-01");
  assert.equal(addCalendarDays("2027-02-30", 1), null);
});

test("prévia informa partidas programadas para o próximo dia sem alterar o save", () => {
  const storage = mockStorage(createFixtureCareer());
  const matches = [
    { id: "m1", date: "2027-01-13", home: "vasco", away: "flamengo", round: 1, status: "scheduled" },
    { id: "m2", date: "2027-01-13", home: "bangu", away: "botafogo-rj", status: "played" },
    { id: "m3", date: "2027-01-14", home: "fluminense", away: "vasco", status: "scheduled" }
  ];
  const time = createCareerTime({ career: storage.get("career-time-test"), storage, getMatches: () => matches });
  const preview = time.getDayPreview();
  assert.equal(preview.fromDate, "2027-01-12");
  assert.equal(preview.toDate, "2027-01-13");
  assert.equal(preview.matchCount, 1);
  assert.equal(preview.events[0].id, "m1");
  assert.equal(time.getCurrentDate(), "2027-01-12");
  assert.equal(storage.get("career-time-test").dayHistory.length, 0);
});

test("não permite avançar sem confirmação explícita", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({ career: storage.get("career-time-test"), storage });
  const result = time.advanceDay();
  assert.equal(result.ok, false);
  assert.equal(result.reason, "confirmation-required");
  assert.equal(result.preview.toDate, "2027-01-13");
  assert.equal(time.getCurrentDate(), "2027-01-12");
});

test("avança um único dia e salva resumo diário no mundo daquela carreira", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({
    career: storage.get("career-time-test"),
    storage,
    getMatches: () => [{ id: "m1", date: "2027-01-13", home: "vasco", away: "flamengo", status: "scheduled" }]
  });
  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, true);
  assert.equal(result.career.currentDate, "2027-01-13");
  assert.equal(result.summary.eventCount, 1);
  assert.equal(result.summary.events[0].status, "awaiting-result");
  assert.equal(time.getDayHistory().length, 1);
  assert.equal(time.getNextMatch().id, "m1");
});

test("dias sem compromissos também avançam e geram resumo vazio", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({ career: storage.get("career-time-test"), storage });
  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, true);
  assert.equal(result.career.currentDate, "2027-01-13");
  assert.deepEqual(result.summary.events, []);
  assert.equal(result.summary.eventCount, 0);
});

test("falha de armazenamento não altera a data da carreira", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({ career: storage.get("career-time-test"), storage });
  storage.setFailWrites(true);
  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "storage-unavailable");
  assert.equal(time.getCurrentDate(), "2027-01-12");
});

test("cada instância mantém o relógio isolado por carreira", () => {
  const storageA = mockStorage(createFixtureCareer({ id: "a", currentDate: "2027-01-12" }));
  const storageB = mockStorage(createFixtureCareer({ id: "b", currentDate: "2027-02-01" }));
  const timeA = createCareerTime({ career: storageA.get("a"), storage: storageA });
  const timeB = createCareerTime({ career: storageB.get("b"), storage: storageB });
  assert.equal(timeA.advanceDay({ confirmed: true }).career.currentDate, "2027-01-13");
  assert.equal(timeB.getCurrentDate(), "2027-02-01");
});

test("impede avançar enquanto houver partida pendente na data atual", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({
    career: storage.get("career-time-test"),
    storage,
    getMatches: () => [{ id: "today", date: "2027-01-12", home: "vasco", away: "flamengo", status: "scheduled" }]
  });
  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "pending-current-day-match");
  assert.equal(time.getCurrentDate(), "2027-01-12");
});

test("avança até o próximo jogo com confirmação e registra cada dia", () => {
  const storage = mockStorage(createFixtureCareer());
  const matches = [{ id: "next", date: "2027-01-15", home: "vasco", away: "flamengo", status: "scheduled" }];
  const time = createCareerTime({ career: storage.get("career-time-test"), storage, getMatches: () => matches });
  const preview = time.advanceUntilNextMatch();
  assert.equal(preview.reason, "confirmation-required");
  assert.equal(preview.preview.toDate, "2027-01-15");
  assert.equal(time.getCurrentDate(), "2027-01-12");
  const result = time.advanceUntilNextMatch({ confirmed: true });
  assert.equal(result.ok, true);
  assert.equal(result.daysAdvanced, 3);
  assert.equal(result.career.currentDate, "2027-01-15");
  assert.deepEqual(result.summaries.map(day => day.date), ["2027-01-13", "2027-01-14", "2027-01-15"]);
  assert.equal(time.getNextMatch().id, "next");
});
test("não avança até o próximo jogo se houver partida pendente hoje", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({
    career: storage.get("career-time-test"),
    storage,
    getMatches: () => [{ id: "today", date: "2027-01-12", home: "vasco", away: "flamengo", status: "scheduled" }]
  });
  const result = time.advanceUntilNextMatch({ confirmed: true });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "match-is-today");
  assert.equal(time.getCurrentDate(), "2027-01-12");
});
test("não altera o save se falhar a gravação do avanço até o jogo", () => {
  const storage = mockStorage(createFixtureCareer());
  const time = createCareerTime({ career: storage.get("career-time-test"), storage, getMatches: () => [{ id: "next", date: "2027-01-15", home: "vasco", away: "flamengo", status: "scheduled" }] });
  storage.setFailWrites(true);
  const result = time.advanceUntilNextMatch({ confirmed: true });
  assert.equal(result.reason, "storage-unavailable");
  assert.equal(time.getCurrentDate(), "2027-01-12");
});


test("processa desenvolvimento individual quando avança um dia",()=>{
 const storage=mockStorage(createFixtureCareer());
 const processed=[];
 const time=createCareerTime({career:storage.get("career-time-test"),storage,processAdvancement:(career,dates)=>{processed.push(dates);return{ok:true,career:{...career,developmentProcessedThrough:dates.toDate}};}});
 const result=time.advanceDay({confirmed:true});
 assert.equal(result.ok,true);
 assert.equal(result.career.developmentProcessedThrough,"2027-01-13");
 assert.deepEqual(processed,[{fromDate:"2027-01-12",toDate:"2027-01-13"}]);
});

test("processa desenvolvimento em todo o intervalo ao avançar até o próximo jogo",()=>{
 const storage=mockStorage(createFixtureCareer());
 const processed=[];
 const time=createCareerTime({career:storage.get("career-time-test"),storage,getMatches:()=>[{id:"next",date:"2027-01-15",home:"vasco",away:"flamengo",status:"scheduled"}],processAdvancement:(career,dates)=>{processed.push(dates);return{ok:true,career:{...career,developmentProcessedThrough:dates.toDate}};}});
 const result=time.advanceUntilNextMatch({confirmed:true});
 assert.equal(result.ok,true);
 assert.equal(result.career.developmentProcessedThrough,"2027-01-15");
 assert.deepEqual(processed,[{fromDate:"2027-01-12",toDate:"2027-01-15"}]);
});

test("não avança o calendário se o processamento de desenvolvimento falhar",()=>{
 const storage=mockStorage(createFixtureCareer());
 const time=createCareerTime({career:storage.get("career-time-test"),storage,processAdvancement:()=>({ok:false,reason:"development-failed"})});
 const result=time.advanceDay({confirmed:true});
 assert.equal(result.ok,false);
 assert.equal(result.reason,"development-failed");
 assert.equal(time.getCurrentDate(),"2027-01-12");
});

\ntest("atualiza o ano da temporada ao cruzar o calendário para o próximo ano", () => {
  const storage = mockStorage(createFixtureCareer({ currentDate: "2027-12-31", season: 2027 }));
  const time = createCareerTime({ career: storage.get("career-time-test"), storage });
  const result = time.advanceDay({ confirmed: true });
  assert.equal(result.ok, true);
  assert.equal(result.career.currentDate, "2028-01-01");
  assert.equal(result.career.season, 2028);
});
