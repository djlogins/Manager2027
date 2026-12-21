import test from "node:test";
import assert from "node:assert/strict";
import { createClubFinance } from "../js/core/club-finance.js";

test("calcula a folha conforme início e término dos contratos no mês", () => {
  const finance = createClubFinance({ clubId: "clube", wageBudgetMonthly: 100000 });
  finance.registerContract({ playerId: "a", playerName: "A", monthlyWage: 10000, startDate: "2027-02-01" });
  finance.registerContract({ playerId: "b", playerName: "B", monthlyWage: 20000, startDate: "2027-01-01", endDate: "2027-01-15" });
  finance.registerContract({ playerId: "c", playerName: "C", monthlyWage: 30000, startDate: "2027-01-01" });
  finance.terminateContract("c", "2027-02-10");
  assert.equal(finance.getWageBillForMonth("2027-01"), 50000);
  assert.equal(finance.getWageBillForMonth("2027-02"), 40000);
  assert.equal(finance.getWageBillForMonth("2027-03"), 10000);
  assert.equal(finance.getWageBillForMonth("invalid"), null);
});
