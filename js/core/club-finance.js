// Núcleo financeiro por carreira. Valores monetários em reais inteiros.
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function validMoney(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function createClubFinance(initialState = {}) {
  const state = {
    clubId: initialState.clubId ?? null,
    currency: "BRL",
    balance: initialState.balance ?? null,
    transferBudget: initialState.transferBudget ?? null,
    wageBudgetMonthly: initialState.wageBudgetMonthly ?? null,
    monthlyRevenueEstimate: initialState.monthlyRevenueEstimate ?? null,
    monthlyExpenseEstimate: initialState.monthlyExpenseEstimate ?? null,
    debtLevel: initialState.debtLevel ?? null,
    dataQuality: initialState.dataQuality ?? null,
    notes: initialState.notes ?? "",
    contracts: Array.isArray(initialState.contracts) ? clone(initialState.contracts).map(contract => ({ ...contract, releaseClause: validMoney(contract.releaseClause) && contract.releaseClause > 0 ? contract.releaseClause : Math.max(1, Math.round((Number(contract.monthlyWage) || 0) * 3)) })) : [],
    ledger: Array.isArray(initialState.ledger) ? clone(initialState.ledger) : []
  };

  function requireConfigured(...fields) {
    return fields.every(field => validMoney(state[field]));
  }

  function postEntry({ type, category, amount, date, description = "", affectsTransferBudget = false }) {
    if (!["income", "expense"].includes(type) || !validMoney(amount) || amount === 0 || !date || !category) {
      return { ok: false, reason: "invalid-entry" };
    }
    if (!requireConfigured("balance")) return { ok: false, reason: "finance-not-configured" };
    if (type === "expense" && amount > state.balance) return { ok: false, reason: "insufficient-balance" };
    if (affectsTransferBudget && (!requireConfigured("transferBudget") || (type === "expense" && amount > state.transferBudget))) {
      return { ok: false, reason: "insufficient-transfer-budget" };
    }
    state.balance += type === "income" ? amount : -amount;
    if (affectsTransferBudget) state.transferBudget += type === "income" ? amount : -amount;
    const entry = {
      id: `finance-${state.ledger.length + 1}`,
      type, category, amount, date, description: String(description)
    };
    state.ledger.push(entry);
    return { ok: true, entry: clone(entry), summary: getSummary() };
  }

  function registerContract({ playerId, playerName, monthlyWage, startDate, endDate = null, wageEstimated = false, releaseClause = null }) {
    if (!playerId || !playerName || !validMoney(monthlyWage) || !startDate) return { ok: false, reason: "invalid-contract" };
    if (!requireConfigured("wageBudgetMonthly")) return { ok: false, reason: "finance-not-configured" };
    if (state.contracts.some(contract => contract.playerId === playerId && contract.active !== false)) {
      return { ok: false, reason: "active-contract-exists" };
    }
    const currentWageBill = state.contracts.filter(contract => contract.active !== false)
      .reduce((sum, contract) => sum + contract.monthlyWage, 0);
    if (currentWageBill + monthlyWage > state.wageBudgetMonthly) return { ok: false, reason: "wage-budget-exceeded" };
    const contract = {
      id: `contract-${state.contracts.length + 1}`,
      playerId, playerName, monthlyWage, startDate, endDate, active: true, releaseClause: validMoney(releaseClause) && releaseClause > 0 ? releaseClause : Math.max(1, monthlyWage * 3), ...(wageEstimated ? { wageEstimated: true } : {})
    };
    state.contracts.push(contract);
    return { ok: true, contract: clone(contract), summary: getSummary() };
  }

  function updateContract({ playerId, monthlyWage, endDate, releaseClause = null }) {
    if (!playerId || !validMoney(monthlyWage) || !endDate) return { ok: false, reason: "invalid-contract" };
    const contract = state.contracts.find(item => item.playerId === playerId && item.active !== false);
    if (!contract) return { ok: false, reason: "active-contract-not-found" };
    if (!requireConfigured("wageBudgetMonthly")) return { ok: false, reason: "finance-not-configured" };
    const currentWageBill = state.contracts.filter(item => item.active !== false).reduce((sum, item) => sum + item.monthlyWage, 0);
    if (currentWageBill - contract.monthlyWage + monthlyWage > state.wageBudgetMonthly) return { ok: false, reason: "wage-budget-exceeded" };
    contract.monthlyWage = monthlyWage;
    contract.endDate = endDate;
    if (validMoney(releaseClause) && releaseClause > 0) contract.releaseClause = releaseClause;
    return { ok: true, contract: clone(contract), summary: getSummary() };
  }

  function terminateContract(playerId, date) {
    const contract = state.contracts.find(item => item.playerId === playerId && item.active !== false);
    if (!contract) return { ok: false, reason: "active-contract-not-found" };
    contract.active = false;
    contract.terminatedAt = date;
    return { ok: true, contract: clone(contract), summary: getSummary() };
  }

  function getWageBillForMonth(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return null;
    const [year, monthNumber] = month.split("-").map(Number);
    const firstDay = `${month}-01`;
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);
    return state.contracts.filter(contract => {
      const startsInTime = !contract.startDate || contract.startDate <= lastDay;
      const notEndedBefore = !contract.endDate || contract.endDate >= firstDay;
      const notTerminatedBefore = contract.active !== false || !contract.terminatedAt || contract.terminatedAt >= firstDay;
      return startsInTime && notEndedBefore && notTerminatedBefore;
    }).reduce((sum, contract) => sum + contract.monthlyWage, 0);
  }

  function getSummary() {
    const activeContracts = state.contracts.filter(contract => contract.active !== false);
    const monthlyWageBill = activeContracts.reduce((sum, contract) => sum + contract.monthlyWage, 0);
    return {
      clubId: state.clubId,
      balance: state.balance,
      transferBudget: state.transferBudget,
      wageBudgetMonthly: state.wageBudgetMonthly,
      monthlyRevenueEstimate: state.monthlyRevenueEstimate,
      monthlyExpenseEstimate: state.monthlyExpenseEstimate,
      debtLevel: state.debtLevel,
      dataQuality: state.dataQuality,
      notes: state.notes,
      monthlyWageBill,
      wageBudgetAvailable: validMoney(state.wageBudgetMonthly) ? state.wageBudgetMonthly - monthlyWageBill : null,
      configured: requireConfigured("balance", "transferBudget", "wageBudgetMonthly")
    };
  }

  return Object.freeze({
    getSummary,
    getContracts() { return clone(state.contracts); },
    getWageBillForMonth,
    getLedger() { return clone(state.ledger); },
    postEntry,
    registerContract,
    updateContract,
    terminateContract,
    exportState() { return clone(state); }
  });
}
