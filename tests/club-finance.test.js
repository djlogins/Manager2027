import test from "node:test";
import assert from "node:assert/strict";
import { createClubFinance } from "../js/core/club-finance.js";

const configured = () => createClubFinance({
  clubId: "clube-a",
  balance: 1000000,
  transferBudget: 300000,
  wageBudgetMonthly: 200000
});

test("mantém saldo e orçamento de transferências separados e registra lançamentos", () => {
  const finance = configured();
  const result = finance.postEntry({
    type: "expense", category: "transfer", amount: 50000,
    date: "2027-01-10", description: "Contratação", affectsTransferBudget: true
  });
  assert.equal(result.ok, true);
  assert.equal(finance.getSummary().balance, 950000);
  assert.equal(finance.getSummary().transferBudget, 250000);
  assert.equal(finance.getLedger().length, 1);
});

test("impede despesas acima do saldo ou do orçamento de transferências", () => {
  const finance = configured();
  assert.equal(finance.postEntry({
    type: "expense", category: "expense", amount: 2000000, date: "2027-01-10"
  }).reason, "insufficient-balance");
  assert.equal(finance.postEntry({
    type: "expense", category: "transfer", amount: 350000, date: "2027-01-10",
    affectsTransferBudget: true
  }).reason, "insufficient-transfer-budget");
  assert.equal(finance.getLedger().length, 0);
});

test("controla folha salarial e impede contratos acima do limite", () => {
  const finance = configured();
  assert.equal(finance.registerContract({
    playerId: "p1", playerName: "Jogador A", monthlyWage: 120000, startDate: "2027-01-01"
  }).ok, true);
  assert.equal(finance.registerContract({
    playerId: "p2", playerName: "Jogador B", monthlyWage: 90000, startDate: "2027-01-01"
  }).reason, "wage-budget-exceeded");
  assert.equal(finance.getSummary().monthlyWageBill, 120000);
  assert.equal(finance.terminateContract("p1", "2027-06-30").ok, true);
  assert.equal(finance.getSummary().monthlyWageBill, 0);
});

test("exige perfil financeiro configurado e exporta estado independente", () => {
  const finance = createClubFinance({ clubId: "clube-b" });
  assert.equal(finance.getSummary().configured, false);
  assert.equal(finance.postEntry({
    type: "income", category: "matchday", amount: 1000, date: "2027-01-01"
  }).reason, "finance-not-configured");
  const snapshot = finance.exportState();
  snapshot.ledger.push({ id: "externo" });
  assert.equal(finance.getLedger().length, 0);
});
