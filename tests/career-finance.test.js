import test from "node:test";
import assert from "node:assert/strict";
import { createCareerFinance } from "../js/core/career-finance.js";
import { createCareerStorage } from "../js/core/career-storage.js";
import { createClubFinance } from "../js/core/club-finance.js";

function setup() {
  const data = new Map();
  globalThis.localStorage = {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, String(value)); }
  };
  const storage = createCareerStorage();
  const clubFinanceState = createClubFinance({
    clubId: "vasco", balance: 1000000, transferBudget: 200000,
    wageBudgetMonthly: 100000, monthlyRevenueEstimate: 150000,
    monthlyExpenseEstimate: 50000
  }).exportState();
  const saved = storage.save({ id: "career-finance-1", clubId: "vasco", clubFinanceState });
  return { storage, career: saved.career };
}

test("registra contrato, calcula folha e persiste na carreira", () => {
  const { storage, career } = setup();
  const finance = createCareerFinance({ career, storage });
  const result = finance.registerContract({
    playerId: "p1", playerName: "Atacante", monthlyWage: 30000, startDate: "2027-01-01"
  });
  assert.equal(result.ok, true);
  assert.equal(finance.getSummary().monthlyWageBill, 30000);
  assert.equal(storage.get(career.id).clubFinanceState.contracts.length, 1);
  assert.equal(finance.getContracts()[0].releaseClause, 90000);
});

test("não permite contrato acima da folha e permite encerrar contrato", () => {
  const { storage, career } = setup();
  const finance = createCareerFinance({ career, storage });
  finance.registerContract({ playerId: "p1", playerName: "Atacante", monthlyWage: 80000, startDate: "2027-01-01" });
  assert.equal(finance.registerContract({ playerId: "p2", playerName: "Meia", monthlyWage: 30000, startDate: "2027-01-01" }).reason, "wage-budget-exceeded");
  assert.equal(finance.terminateContract("p1", "2027-06-30").ok, true);
  assert.equal(finance.getSummary().monthlyWageBill, 0);
});

test("processa mês uma única vez e lança receita, despesas e folha", () => {
  const { storage, career } = setup();
  const finance = createCareerFinance({ career, storage });
  finance.registerContract({ playerId: "p1", playerName: "Atacante", monthlyWage: 40000, startDate: "2027-01-01" });
  const result = finance.processMonth("2027-01");
  assert.equal(result.ok, true);
  assert.equal(finance.getSummary().balance, 1060000);
  assert.equal(finance.getLedger().length, 3);
  assert.equal(finance.processMonth("2027-01").reason, "month-already-processed");
});

test("não lança mês se o caixa não comportar as despesas e permite tentar novamente", () => {
  const { storage, career } = setup();
  const saved = storage.save({ ...career, clubFinanceState: createClubFinance({
    clubId: "vasco", balance: 1000, transferBudget: 0,
    wageBudgetMonthly: 100000, monthlyRevenueEstimate: 100,
    monthlyExpenseEstimate: 5000
  }).exportState() });
  const finance = createCareerFinance({ career: saved.career, storage });
  const result = finance.processMonth("2027-01");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "insufficient-balance");
  assert.equal(finance.getLedger().length, 0);
});

test("falha de armazenamento não altera a fotografia financeira em memória", () => {
  const data = new Map();
  let fail = false;
  globalThis.localStorage = {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { if (fail) throw new Error("storage full"); data.set(key, String(value)); }
  };
  const storage = createCareerStorage();
  const state = createClubFinance({ clubId: "vasco", balance: 100000, transferBudget: 10000, wageBudgetMonthly: 50000 }).exportState();
  const career = storage.save({ id: "rollback", clubId: "vasco", clubFinanceState: state }).career;
  const finance = createCareerFinance({ career, storage });
  fail = true;
  const result = finance.registerContract({ playerId: "p1", playerName: "Jogador", monthlyWage: 1000, startDate: "2027-01-01" });
  assert.equal(result.ok, false);
  assert.equal(finance.getContracts().length, 0);
});
