import { createClubFinance } from "./club-finance.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createCareerFinance({ career, storage }) {
  if (!career || typeof career.id !== "string") throw new Error("Carreira inválida.");
  if (!storage || typeof storage.save !== "function" || typeof storage.get !== "function") {
    throw new Error("Salvamento da carreira indisponível.");
  }

  let currentCareer = clone(career);
  let finance = createClubFinance(currentCareer.clubFinanceState ?? { clubId: currentCareer.clubId });

  function persist(nextFinance, changes = {}) {
    const latest = storage.get(currentCareer.id) ?? currentCareer;
    const nextCareer = {
      ...latest,
      ...changes,
      clubFinanceState: nextFinance.exportState(),
      updatedAt: new Date().toISOString()
    };
    const saved = storage.save(nextCareer);
    if (!saved.ok) return { ok: false, reason: saved.reason ?? "save-failed" };
    currentCareer = clone(saved.career);
    finance = nextFinance;
    return { ok: true, career: clone(currentCareer), summary: finance.getSummary() };
  }

  function registerContract(details) {
    const candidate = createClubFinance(finance.exportState());
    const result = candidate.registerContract(details);
    if (!result.ok) return result;
    const saved = persist(candidate);
    return saved.ok ? { ...result, career: saved.career, summary: saved.summary } : saved;
  }

  function updateContract(details) {
    const candidate = createClubFinance(finance.exportState());
    const result = candidate.updateContract(details);
    if (!result.ok) return result;
    const saved = persist(candidate);
    return saved.ok ? { ...result, career: saved.career, summary: saved.summary } : saved;
  }

  function terminateContract(playerId, date) {
    const candidate = createClubFinance(finance.exportState());
    const result = candidate.terminateContract(playerId, date);
    if (!result.ok) return result;
    const saved = persist(candidate);
    return saved.ok ? { ...result, career: saved.career, summary: saved.summary } : saved;
  }

  function postEntry(entry) {
    const candidate = createClubFinance(finance.exportState());
    const result = candidate.postEntry(entry);
    if (!result.ok) return result;
    const saved = persist(candidate);
    return saved.ok ? { ...result, career: saved.career, summary: saved.summary } : saved;
  }

  function processMonth(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { ok: false, reason: "invalid-month" };
    const latest = storage.get(currentCareer.id) ?? currentCareer;
    const processed = Array.isArray(latest.processedFinanceMonths) ? latest.processedFinanceMonths : [];
    if (processed.includes(month)) return { ok: false, reason: "month-already-processed" };

    const candidate = createClubFinance(finance.exportState());
    const summary = candidate.getSummary();
    const date = `${month}-28`;
    const entries = [
      { type: "income", category: "monthly-revenue", amount: summary.monthlyRevenueEstimate, description: "Receitas mensais estimadas" },
      { type: "expense", category: "operating-costs", amount: summary.monthlyExpenseEstimate, description: "Despesas operacionais estimadas" },
      { type: "expense", category: "wages", amount: candidate.getWageBillForMonth(month), description: "Folha salarial mensal" }
    ].filter(entry => Number.isSafeInteger(entry.amount) && entry.amount > 0);

    for (const entry of entries) {
      const result = candidate.postEntry({ ...entry, date });
      if (!result.ok) return result;
    }
    const saved = persist(candidate, { processedFinanceMonths: [...processed, month] });
    return saved.ok ? { ...saved, month, entries: entries.length } : saved;
  }

  return Object.freeze({
    getCareer() { return clone(storage.get(currentCareer.id) ?? currentCareer); },
    getSummary() { return finance.getSummary(); },
    getContracts() { return finance.getContracts(); },
    getLedger() { return finance.getLedger(); },
    getState() { return finance.exportState(); },
    registerContract,
    terminateContract,
    updateContract,
    postEntry,
    processMonth,
    refreshCareer(career) {
      if (!career || career.id !== currentCareer.id) return false;
      currentCareer = clone(career);
      finance = createClubFinance(career.clubFinanceState ?? { clubId: career.clubId });
      return true;
    }
  });
}
