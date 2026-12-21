import test from "node:test";
import assert from "node:assert/strict";
import { renderCareerFinancePanel } from "../js/modules/career/finance-view.js";
import { createClubFinance } from "../js/core/club-finance.js";

test("renderiza saldo, limites de folha, contratos e cadastro de salário", () => {
  const finance = createClubFinance({
    clubId: "vasco", balance: 1000000, transferBudget: 200000,
    wageBudgetMonthly: 100000, monthlyRevenueEstimate: 150000,
    monthlyExpenseEstimate: 50000, debtLevel: "muito-alto"
  });
  finance.registerContract({ playerId: "p1", playerName: "Atacante", monthlyWage: 30000, startDate: "2027-01-01" });
  const engine = {
    getClubRoster: () => [{ id: "p1", name: "Atacante", currentClubId: "vasco", rosterRole: "current" }, { id: "p2", name: "Meia", currentClubId: "vasco", rosterRole: "current" }]
  };
  const html = renderCareerFinancePanel({ career: { id: "c1", clubId: "vasco" }, finance, engine });
  assert.match(html, /Saldo em caixa/);
  assert.match(html, /Orçamento de transferências/);
  assert.match(html, /Atacante/);
  assert.match(html, /Meia/);
  assert.match(html, /data-finance-contract/);
});
