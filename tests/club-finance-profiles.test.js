import test from "node:test";
import assert from "node:assert/strict";
import { getClubFinanceProfile, getClubFinanceProfiles } from "../js/data/club-finance-profiles.js";
import { createClubFinance } from "../js/core/club-finance.js";

const cariocaClubIds = [
  "americano", "bangu", "boavista", "botafogo-rj", "flamengo", "fluminense",
  "madureira", "nova-iguacu", "portuguesa-rj", "sampaio-correa-rj", "vasco", "volta-redonda"
];

test("define perfil financeiro para os 12 clubes do Carioca", () => {
  const profiles = getClubFinanceProfiles();
  assert.deepEqual(Object.keys(profiles).sort(), [...cariocaClubIds].sort());
  for (const clubId of cariocaClubIds) {
    const profile = getClubFinanceProfile(clubId);
    assert.equal(profile.clubId, clubId);
    for (const field of ["balance", "transferBudget", "wageBudgetMonthly", "monthlyRevenueEstimate", "monthlyExpenseEstimate"]) {
      assert.ok(Number.isSafeInteger(profile[field]) && profile[field] >= 0, `${clubId}: ${field}`);
    }
  }
});

test("cada perfil pode inicializar um estado financeiro independente", () => {
  const first = createClubFinance(getClubFinanceProfile("flamengo"));
  const second = createClubFinance(getClubFinanceProfile("vasco"));
  first.postEntry({ type: "expense", category: "teste", amount: 1000, date: "2027-01-01" });
  assert.notEqual(first.getSummary().balance, second.getSummary().balance);
  assert.equal(second.getLedger().length, 0);
});
