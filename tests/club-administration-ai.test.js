import test from "node:test";
import assert from "node:assert/strict";
import { processClubAdministration, getClubAdministrationSummary } from "../js/core/club-administration-ai.js";

const clubs = [
  { id: "vasco", name: "Vasco" },
  { id: "flamengo", name: "Flamengo" },
  { id: "palmeiras", name: "Palmeiras" },
  { id: "sem-elenco", name: "Sem elenco" }
];
function makeCareer(overrides = {}) {
  return {
    id: "career-ai",
    clubId: "vasco",
    playerMarketState: { version: 1, players: [
      { player: { id: "f1", overall: 82, age: 30, position: "ATA" }, currentClubId: "flamengo" },
      { player: { id: "f2", overall: 78, age: 28, position: "GOL" }, currentClubId: "flamengo" },
      { player: { id: "p1", overall: 65, age: 20, position: "ATA" }, currentClubId: "palmeiras" }
    ] },
    clubWorldState: { version: 1, clubs: {
      vasco: { clubId: "vasco", management: { controlMode: "human", automationStatus: "not-implemented" }, roster: { status: "loaded" } },
      flamengo: { clubId: "flamengo", management: { controlMode: "computer", automationStatus: "not-implemented" }, roster: { status: "loaded" } },
      palmeiras: { clubId: "palmeiras", management: { controlMode: "computer", automationStatus: "not-implemented" }, roster: { status: "loaded" } },
      "sem-elenco": { clubId: "sem-elenco", management: { controlMode: "computer", automationStatus: "not-implemented" }, roster: { status: "pending" } }
    } },
    ...overrides
  };
}
const profiles = {
  flamengo: { balance: 500000000, transferBudget: 20000000, wageBudgetMonthly: 10000000, monthlyRevenueEstimate: 30000000, monthlyExpenseEstimate: 10000000, debtLevel: "baixo", dataQuality: "estimado" },
  palmeiras: { balance: 500000, transferBudget: 100000, wageBudgetMonthly: 1000000, monthlyRevenueEstimate: 1000000, monthlyExpenseEstimate: 1400000, debtLevel: "muito-alto", dataQuality: "estimado" }
};

test("aplica decisões apenas aos clubes controlados pelo computador", () => {
  const career = makeCareer();
  const result = processClubAdministration(career, {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs,
    getFinanceProfile: id => profiles[id] ?? null
  });
  assert.equal(result.ok, true);
  assert.equal(result.career.clubWorldState.clubs.vasco.management.automationStatus, "not-implemented");
  assert.equal(result.career.clubWorldState.clubs.flamengo.management.automationStatus, "active");
  assert.equal(result.career.clubWorldState.clubs.flamengo.administration.status, "active");
  assert.equal(result.summary.clubsReviewed, 2);
});

test("escolhe estratégia de crescimento quando há margem e caixa suficientes", () => {
  const result = processClubAdministration(makeCareer(), {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs: [clubs[1]],
    getFinanceProfile: id => profiles[id]
  });
  const ai = result.career.clubWorldState.clubs.flamengo.administration;
  assert.equal(ai.strategy, "growth");
  assert.equal(ai.staffPolicy, "invest-in-performance");
  assert.ok(ai.budgetPolicy.maxTransferBudget <= profiles.flamengo.transferBudget);
});

test("prioriza austeridade quando há déficit projetado e endividamento muito alto", () => {
  const result = processClubAdministration(makeCareer(), {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs: [clubs[2]],
    getFinanceProfile: id => profiles[id]
  });
  const ai = result.career.clubWorldState.clubs.palmeiras.administration;
  assert.equal(ai.strategy, "austerity");
  assert.equal(ai.staffPolicy, "cost-control");
  assert.ok(ai.budgetPolicy.maxTransferBudget <= profiles.palmeiras.transferBudget);
});

test("aguarda dados ausentes sem inventar elenco ou finanças", () => {
  const result = processClubAdministration(makeCareer(), {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs,
    getFinanceProfile: id => profiles[id] ?? null
  });
  const missingRoster = result.career.clubWorldState.clubs["sem-elenco"];
  assert.equal(missingRoster.management.automationStatus, "awaiting-data");
  assert.equal(missingRoster.administration.waitingReason, "roster-data-pending");
  assert.equal(result.summary.clubsWaitingForData, 1);
});

test("não repete a revisão administrativa no mesmo mês", () => {
  const first = processClubAdministration(makeCareer(), {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs: [clubs[1]],
    getFinanceProfile: id => profiles[id]
  });
  const second = processClubAdministration(first.career, {
    fromDate: "2027-01-02", toDate: "2027-01-03", clubs: [clubs[1]],
    getFinanceProfile: id => profiles[id]
  });
  assert.equal(second.career.clubWorldState.clubs.flamengo.administration.decisionLog.length, 1);
  assert.equal(second.summary.clubsReviewed, 0);
});

test("faz nova revisão ao entrar em outro mês e mantém histórico limitado", () => {
  let career = makeCareer();
  for (const month of ["2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06", "2027-07", "2027-08", "2027-09", "2027-10", "2027-11", "2027-12", "2028-01"]) {
    const date = month + "-02";
    career = processClubAdministration(career, {
      fromDate: date, toDate: date, clubs: [clubs[1]],
      getFinanceProfile: id => profiles[id]
    }).career;
  }
  const ai = career.clubWorldState.clubs.flamengo.administration;
  assert.equal(ai.lastReviewedMonth, "2028-01");
  assert.equal(ai.decisionLog.length, 12);
});

test("não altera jogadores nem livro financeiro legado do treinador", () => {
  const career = makeCareer({ clubFinanceState: { clubId: "vasco", balance: 1234, ledger: [{ id: "legacy" }] } });
  const beforePlayers = JSON.stringify(career.playerMarketState);
  const beforeFinance = JSON.stringify(career.clubFinanceState);
  const result = processClubAdministration(career, {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs,
    getFinanceProfile: id => profiles[id] ?? null
  });
  assert.equal(JSON.stringify(result.career.playerMarketState), beforePlayers);
  assert.equal(JSON.stringify(result.career.clubFinanceState), beforeFinance);
});

test("summary lista o estado administrativo de cada clube da IA", () => {
  const result = processClubAdministration(makeCareer(), {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs,
    getFinanceProfile: id => profiles[id] ?? null
  });
  const summary = getClubAdministrationSummary(result.career.clubWorldState);
  assert.equal(summary.length, 3);
  assert.ok(summary.some(item => item.clubId === "flamengo" && item.status === "active"));
});

test("clube do treinador demitido passa a receber decisões administrativas da IA", () => {
  const career = makeCareer({ managerJourney: { dismissed: true }, clubWorldState: {
    ...makeCareer().clubWorldState,
    managerClubId: null,
    clubs: {
      ...makeCareer().clubWorldState.clubs,
      vasco: { ...makeCareer().clubWorldState.clubs.vasco, management: { controlMode: "computer", automationStatus: "not-implemented" } }
    }
  } });
  const result = processClubAdministration(career, {
    fromDate: "2027-01-01", toDate: "2027-01-02", clubs,
    getFinanceProfile: id => profiles[id] ?? null
  });
  assert.equal(result.ok, true);
  assert.equal(result.career.clubWorldState.clubs.vasco.management.automationStatus, "awaiting-data");
  assert.equal(result.career.clubWorldState.clubs.vasco.administration.waitingReason, "finance-data-pending");
});