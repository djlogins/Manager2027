// Mercado global autônomo dos clubes controlados pela IA.
// As movimentações são persistidas por carreira e nunca alteram o elenco-base do jogo.
import { createPlayerMarketEngine } from "./player-market-engine.js";
import { createClubFinance } from "./club-finance.js";

const clone = value => Array.isArray(value)
  ? value.map(clone)
  : value && typeof value === "object"
    ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]))
    : value;
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value + "T00:00:00Z")) &&
  new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;
const addDays = (value, days) => {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const monthKey = value => value.slice(0, 7);
const monthEnd = value => {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
};
const monthsBetween = (fromDate, toDate) => {
  const months = [];
  let cursor = monthKey(fromDate);
  const end = monthKey(toDate);
  while (cursor <= end) {
    months.push(cursor);
    const [year, month] = cursor.split("-").map(Number);
    cursor = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
  }
  return months;
};
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const positionGroup = position => {
  const code = String(position ?? "").trim().toUpperCase();
  if (["GOL", "GK", "GOLEIRO"].includes(code)) return "goalkeeper";
  if (["ZAG", "LE", "LD", "CB", "LB", "RB", "LWB", "RWB"].includes(code)) return "defense";
  if (["VOL", "MC", "MEI", "CDM", "CM", "CAM", "MCO"].includes(code)) return "midfield";
  if (["PE", "PD", "ATA", "ST", "CF", "LW", "RW", "EI", "ED", "SA"].includes(code)) return "attack";
  return "other";
};
const TARGETS = Object.freeze({ goalkeeper: 3, defense: 12, midfield: 12, attack: 10 });
const estimateWage = player => {
  const overall = clamp(Number(player?.overall) || 55, 40, 99);
  return Math.max(600, Math.round(5000 * Math.pow(1.12, overall - 60)));
};
const estimateValue = player => {
  const overall = clamp(Number(player?.overall) || 50, 40, 99);
  const potential = clamp(Number(player?.potential) || overall, overall, 99);
  const age = clamp(Number(player?.age) || 25, 16, 40);
  const ageFactor = age <= 21 ? 1.3 : age <= 25 ? 1.15 : age <= 29 ? 1 : age <= 32 ? 0.75 : 0.5;
  const potentialFactor = 1 + Math.max(0, potential - overall) * 0.025;
  return Math.max(5000, Math.round(25000 * Math.pow(1.14, overall - 60) * ageFactor * potentialFactor));
};
const estimateFee = player => Math.max(1000, Math.round(estimateValue(player) * 0.35));

function getSquadRecords(players, clubId) {
  return players.filter(item => item?.player && item.currentClubId === clubId &&
    item.marketStatus !== "pending-arrival" && item.player.contractStatus !== "departed");
}
function getSquadNeeds(records) {
  const counts = { goalkeeper: 0, defense: 0, midfield: 0, attack: 0, other: 0 };
  for (const record of records) counts[positionGroup(record.player.position)]++;
  const shortages = Object.fromEntries(Object.entries(TARGETS).map(([group, target]) => [group, Math.max(0, target - counts[group])]));
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  return { counts, shortages, total, needs: Object.values(shortages).reduce((sum, value) => sum + value, 0) };
}
function policyFor(career, clubId, finance) {
  const administration = career.clubWorldState?.clubs?.[clubId]?.administration ?? {};
  const strategy = administration.strategy ?? "balanced";
  const transferBudget = Number.isSafeInteger(administration.budgetPolicy?.maxTransferBudget)
    ? Math.max(0, Math.min(finance.transferBudget, administration.budgetPolicy.maxTransferBudget))
    : finance.transferBudget;
  const wageCeiling = Number.isSafeInteger(administration.budgetPolicy?.monthlyWageCeiling)
    ? administration.budgetPolicy.monthlyWageCeiling
    : Math.floor(finance.wageBudgetMonthly * (strategy === "austerity" ? 0.75 : strategy === "growth" ? 1 : 0.9));
  return { strategy, transferBudget, wageCeiling: Math.max(0, wageCeiling) };
}
function makeClubFinance(profile, records, clubId) {
  const contracts = {};
  for (const record of records) {
    if (record.ownershipClubId !== clubId || record.movementType === "free-agent") continue;
    contracts[record.player.id] = {
      monthlyWage: Number.isSafeInteger(record.player.monthlyWage) && record.player.monthlyWage >= 0
        ? record.player.monthlyWage : estimateWage(record.player),
      estimated: !Number.isSafeInteger(record.player.monthlyWage)
    };
  }
  return {
    clubId,
    balance: profile.balance,
    transferBudget: profile.transferBudget,
    wageBudgetMonthly: profile.wageBudgetMonthly,
    monthlyRevenueEstimate: profile.monthlyRevenueEstimate,
    monthlyExpenseEstimate: profile.monthlyExpenseEstimate,
    contracts
  };
}
function payroll(finance) {
  return Object.values(finance.contracts ?? {}).reduce((sum, item) => sum + (Number(item.monthlyWage) || 0), 0);
}
function hasPendingOffer(offers, playerId, buyerClubId) {
  return offers.some(item => item.status === "pending" && item.playerId === playerId && item.fromClubId === buyerClubId);
}
function addTransaction(state, transaction) {
  state.transactions.push(transaction);
  state.transactions = state.transactions.slice(-500);
}
function candidateScore(player, needs, records) {
  const group = positionGroup(player.position);
  const average = records.length
    ? records.reduce((sum, item) => sum + (Number(item.player.overall) || 50), 0) / records.length
    : 55;
  return (needs.shortages[group] ?? 0) * 100 + (Number(player.overall) || 50) * 2 +
    (Number(player.potential) || Number(player.overall) || 50) * 0.5 -
    (Number(player.age) || 25) * 0.4 + ((Number(player.overall) || 50) > average + 5 ? 12 : 0);
}
function isQualityUpgrade(player, records, group) {
  const groupRatings = records
    .filter(item => positionGroup(item.player.position) === group)
    .map(item => Number(item.player.overall))
    .filter(value => Number.isFinite(value) && value >= 1 && value <= 99);
  const rating = Number(player?.overall);
  if (!groupRatings.length || !Number.isFinite(rating)) return false;
  const weakest = Math.min(...groupRatings);
  const average = groupRatings.reduce((sum, value) => sum + value, 0) / groupRatings.length;
  return rating >= weakest + 5 && rating >= average + 3;
}
function canSellRecord(record, sellerRecords) {
  if (!record || record.movementType === "loan" || record.currentClubId !== record.ownershipClubId) return false;
  const group = positionGroup(record.player.position);
  const needs = getSquadNeeds(sellerRecords);
  return sellerRecords.length > 20 && (group === "other" || needs.counts[group] > (TARGETS[group] ?? 0) + 1);
}
function validProfile(profile) {
  return profile && ["balance", "transferBudget", "wageBudgetMonthly", "monthlyRevenueEstimate", "monthlyExpenseEstimate"]
    .every(key => Number.isSafeInteger(profile[key]) && profile[key] >= 0);
}

export function processGlobalMarket(career, {
  fromDate,
  toDate,
  clubs = [],
  getFinanceProfile = () => null
} = {}) {
  if (!career || !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      !Array.isArray(career.playerMarketState?.players) ||
      career.clubWorldState?.version !== 1 || !career.clubWorldState.clubs) {
    return { ok: false, reason: "invalid-global-market-context" };
  }

  const nextCareer = clone(career);
  let market = clone(nextCareer.playerMarketState);
  const state = nextCareer.globalMarketState?.version === 1
    ? clone(nextCareer.globalMarketState)
    : { version: 1, processedMonths: [], clubFinances: {}, transactions: [], offers: [], lastSyncedManagerTransactionCount: 0 };
  state.processedMonths = Array.isArray(state.processedMonths) ? state.processedMonths : [];
  state.clubFinances = state.clubFinances ?? {};
  state.transactions = Array.isArray(state.transactions) ? state.transactions : [];
  state.offers = Array.isArray(state.offers) ? state.offers : [];
  const summary = { monthsProcessed: 0, clubsProcessed: 0, clubsWaitingForData: 0, transfers: 0, loans: 0, freeAgentSignings: 0, loanReturns: 0, offersCreated: 0, transactions: [] };
  const managerIsDismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
  const managerClubId = managerIsDismissed ? null : career.clubId;
  const computerClubs = clubs.filter(club => club?.id && club.id !== managerClubId &&
    career.clubWorldState.clubs[club.id]?.management?.controlMode === "computer");

  // Expira propostas antigas e devolve empréstimos cujo prazo terminou.
  for (const offer of state.offers) {
    if (offer.status === "pending" && validDate(offer.expiresDate) && offer.expiresDate < toDate) offer.status = "expired";
  }
  const engine = createPlayerMarketEngine([], market);
  for (const player of engine.getAllPlayers()) {
    if (player.movementType === "loan" && validDate(player.loanEndDate) && player.loanEndDate <= toDate) {
      try {
        engine.endLoan(player.id, { date: player.loanEndDate });
        market = engine.exportState();
        const transaction = {
          id: "ai-loan-return-" + player.id + "-" + player.loanEndDate,
          type: "loan-return",
          playerId: player.id,
          playerName: player.name,
          fromClubId: player.currentClubId,
          toClubId: player.ownershipClubId,
          date: player.loanEndDate,
          fee: 0,
          source: "global-ai"
        };
        addTransaction(state, transaction);
        summary.transactions.push(transaction);
        summary.loanReturns++;
      } catch { /* Um vínculo inválido não interrompe o avanço da carreira. */ }
    }
  }

  // Inicializa um livro financeiro próprio por clube, sem tocar no financeiro do treinador.
  for (const club of computerClubs) {
    const rosterReady = career.clubWorldState.clubs[club.id]?.roster?.status === "loaded";
    const profile = getFinanceProfile(club.id);
    if (!rosterReady || !validProfile(profile)) {
      summary.clubsWaitingForData++;
      continue;
    }
    if (!state.clubFinances[club.id]) {
      state.clubFinances[club.id] = makeClubFinance(profile, market.players, club.id);
    }
  }

  // Sincroniza movimentações manuais feitas pelo treinador desde o último processamento.
  const managerTransactions = Array.isArray(career.marketTransactions) ? career.marketTransactions : [];
  const synced = Number.isInteger(state.lastSyncedManagerTransactionCount) ? state.lastSyncedManagerTransactionCount : 0;
  for (const transaction of managerTransactions.slice(synced)) {
    const fromFinance = state.clubFinances[transaction.fromClubId];
    const toFinance = state.clubFinances[transaction.toClubId];
    const amount = Number.isSafeInteger(transaction.fee) ? transaction.fee : 0;
    if (fromFinance && transaction.fromClubId !== managerClubId) {
      if (amount > 0) {
        fromFinance.balance += amount;
        fromFinance.transferBudget += amount;
      }
      if (transaction.type === "transfer") delete fromFinance.contracts[transaction.playerId];
    }
    if (amount > 0 && toFinance && transaction.toClubId !== managerClubId) {
      toFinance.balance = Math.max(0, toFinance.balance - amount);
      toFinance.transferBudget = Math.max(0, toFinance.transferBudget - amount);
    }
    if (toFinance && transaction.toClubId !== managerClubId && transaction.type === "transfer") {
      const player = market.players.find(item => item.player?.id === transaction.playerId)?.player;
      if (player && !toFinance.contracts[transaction.playerId]) {
        toFinance.contracts[transaction.playerId] = { monthlyWage: estimateWage(player), estimated: true };
      }
    }
  }
  state.lastSyncedManagerTransactionCount = managerTransactions.length;

  for (const month of monthsBetween(fromDate, toDate)) {
    if (state.processedMonths.includes(month)) continue;
    const date = month === monthKey(fromDate) ? fromDate : month + "-01";
    summary.monthsProcessed++;

    // Atualiza caixa mensal e folha antes de autorizar novos compromissos.
    for (const club of computerClubs) {
      const finance = state.clubFinances[club.id];
      if (!finance) continue;
      const administration = career.clubWorldState.clubs[club.id]?.administration ?? {};
      const monthPayroll = payroll(finance);
      finance.balance += finance.monthlyRevenueEstimate - finance.monthlyExpenseEstimate - monthPayroll;
      finance.transferBudget = Math.max(0, Math.min(finance.transferBudget, finance.balance));
      finance.lastProcessedMonth = month;
      summary.clubsProcessed++;
    }

    // Retira propostas vencidas antes de criar novas.
    for (const offer of state.offers) {
      if (offer.status === "pending" && offer.expiresDate <= date) offer.status = "expired";
    }

    for (const buyer of computerClubs) {
      const buyerFinance = state.clubFinances[buyer.id];
      if (!buyerFinance) continue;
      if (state.offers.some(item => item.status === "pending" && item.fromClubId === buyer.id)) continue;
      const buyerRecords = getSquadRecords(market.players, buyer.id);
      const needs = getSquadNeeds(buyerRecords);
      if (buyerRecords.length >= 60) continue;
      const policy = policyFor(career, buyer.id, buyerFinance);
      if (payroll(buyerFinance) >= policy.wageCeiling) continue;

      const candidates = [];
      for (const record of market.players) {
        if (!record?.player || record.currentClubId === buyer.id || record.movementType === "loan") continue;
        const isFree = record.marketStatus === "free-agent" && record.currentClubId === null;
        if (record.player.contractStatus === "departed" && !isFree) continue;
        const sellerId = record.currentClubId;
        const sellerRecords = sellerId ? getSquadRecords(market.players, sellerId) : [];
        const sellerIsAI = sellerId && sellerId !== managerClubId &&
          career.clubWorldState.clubs[sellerId]?.management?.controlMode === "computer" &&
          state.clubFinances[sellerId];
        if (!isFree && (!sellerIsAI || !canSellRecord(record, sellerRecords))) continue;
        const group = positionGroup(record.player.position);
        if (needs.shortages[group] <= 0 && !isQualityUpgrade(record.player, buyerRecords, group)) continue;
        const wage = estimateWage(record.player);
        if (payroll(buyerFinance) + wage > policy.wageCeiling) continue;
        const fee = isFree ? 0 : estimateFee(record.player);
        if (fee > policy.transferBudget || fee > buyerFinance.balance) continue;
        candidates.push({ record, isFree, sellerId: isFree ? null : sellerId, fee, wage, score: candidateScore(record.player, needs, buyerRecords) });
      }
      candidates.sort((a, b) => b.score - a.score || String(a.record.player.id).localeCompare(String(b.record.player.id)));
      const chosen = candidates[0];
      if (chosen) {
        try {
          engine.registerTransfer(chosen.record.player.id, buyer.id, { date });
          market = engine.exportState();
          buyerFinance.balance -= chosen.fee;
          buyerFinance.transferBudget = Math.max(0, buyerFinance.transferBudget - chosen.fee);
          buyerFinance.contracts[chosen.record.player.id] = { monthlyWage: chosen.wage, estimated: true };
          if (chosen.sellerId) {
            const sellerFinance = state.clubFinances[chosen.sellerId];
            if (sellerFinance) {
              sellerFinance.balance += chosen.fee;
              sellerFinance.transferBudget += chosen.fee;
              delete sellerFinance.contracts[chosen.record.player.id];
            }
          }
          const transaction = {
            id: "ai-" + month + "-" + buyer.id + "-" + chosen.record.player.id,
            type: chosen.isFree ? "sign-free-agent" : "transfer",
            playerId: chosen.record.player.id,
            playerName: chosen.record.player.name,
            fromClubId: chosen.sellerId,
            toClubId: buyer.id,
            date,
            fee: chosen.fee,
            source: "global-ai"
          };
          addTransaction(state, transaction);
          summary[chosen.isFree ? "freeAgentSignings" : "transfers"]++;
          summary.transactions.push(transaction);
          continue;
        } catch { /* Falha em uma negociação isolada não bloqueia os outros clubes. */ }
      }

      // Se não há verba para compra, um empréstimo de elenco excedente pode cobrir uma carência.
      if (needs.needs > 0) {
        const loanTargets = market.players.filter(record => {
          if (!record?.player || record.movementType === "loan" || record.currentClubId === buyer.id ||
              !record.currentClubId || record.currentClubId === managerClubId) return false;
          if (career.clubWorldState.clubs[record.currentClubId]?.management?.controlMode !== "computer") return false;
          return canSellRecord(record, getSquadRecords(market.players, record.currentClubId)) &&
            needs.shortages[positionGroup(record.player.position)] > 0;
        }).sort((a, b) => candidateScore(b.player, needs, buyerRecords) - candidateScore(a.player, needs, buyerRecords) ||
          String(a.player.id).localeCompare(String(b.player.id)));
        const loan = loanTargets[0];
        if (loan) {
          try {
            const loanEndDate = addDays(date, 180);
            engine.registerLoan(loan.player.id, buyer.id, { date, loanEndDate });
            market = engine.exportState();
            const transaction = {
              id: "ai-loan-" + month + "-" + buyer.id + "-" + loan.player.id,
              type: "loan",
              playerId: loan.player.id,
              playerName: loan.player.name,
              fromClubId: loan.ownershipClubId,
              toClubId: buyer.id,
              date,
              loanEndDate,
              fee: 0,
              source: "global-ai"
            };
            addTransaction(state, transaction);
            summary.loans++;
            summary.transactions.push(transaction);
          } catch { /* Mantém a carreira válida se o empréstimo não puder ser registrado. */ }
        }
      }
    }

    // Clubes da IA podem apresentar propostas pelo elenco do treinador, nunca retirar atletas automaticamente.
    const pendingPlayers = new Set(state.offers.filter(item => item.status === "pending").map(item => item.playerId));
    const managerRecords = getSquadRecords(market.players, managerClubId)
      .filter(record => record.ownershipClubId === managerClubId && record.movementType !== "loan" && !pendingPlayers.has(record.player.id));
    for (const buyer of computerClubs) {
      const finance = state.clubFinances[buyer.id];
      if (!finance || state.offers.some(item => item.status === "pending" && item.fromClubId === buyer.id)) continue;
      const records = getSquadRecords(market.players, buyer.id);
      const needs = getSquadNeeds(records);
      if (records.length >= 60) continue;
      const policy = policyFor(career, buyer.id, finance);
      const targets = managerRecords.filter(record => !pendingPlayers.has(record.player.id) && (needs.shortages[positionGroup(record.player.position)] > 0 || isQualityUpgrade(record.player, records, positionGroup(record.player.position))))
        .map(record => ({ record, fee: estimateFee(record.player), wage: estimateWage(record.player), score: candidateScore(record.player, needs, records) }))
        .filter(item => item.fee <= policy.transferBudget && item.fee <= finance.balance &&
          payroll(finance) + item.wage <= policy.wageCeiling)
        .sort((a, b) => b.score - a.score || String(a.record.player.id).localeCompare(String(b.record.player.id)));
      const target = targets[0];
      if (!target || hasPendingOffer(state.offers, target.record.player.id, buyer.id)) continue;
      const offer = {
        id: "ai-offer-" + month + "-" + buyer.id + "-" + target.record.player.id,
        type: "transfer",
        playerId: target.record.player.id,
        playerName: target.record.player.name,
        fromClubId: buyer.id,
        toClubId: managerClubId,
        date,
        expiresDate: addDays(date, 30),
        fee: target.fee,
        status: "pending"
      };
      state.offers.push(offer);
      summary.offersCreated++;
      const inbox = Array.isArray(nextCareer.inboxMessages) ? nextCareer.inboxMessages : [];
      if (!inbox.some(item => item.id === offer.id)) {
        nextCareer.inboxMessages = [...inbox, {
          id: offer.id,
          source: "market",
          date,
          title: "Proposta de transferência recebida",
          playerName: target.record.player.name,
          sender: buyer.name,
          body: buyer.name + " apresentou uma proposta de " + target.fee + " pela contratação de " + target.record.player.name + ". A decisão é sua; o jogador não será transferido sem sua aprovação.",
          read: false,
          archived: false
        }].slice(-200);
      }
      pendingPlayers.add(target.record.player.id);
    }
    state.processedMonths.push(month);
    state.processedMonths = state.processedMonths.slice(-120);
  }

  return {
    ok: true,
    career: {
      ...nextCareer,
      playerMarketState: engine.exportState(),
      globalMarketState: {
        ...state,
        updatedAt: toDate,
        lastSummary: clone(summary)
      },
      updatedAt: new Date().toISOString()
    },
    summary
  };
}

export function respondToGlobalMarketOffer(career, { offerId, decision, date } = {}) {
  if (!career || !offerId || !["accept", "reject"].includes(decision) || !validDate(date) ||
      career.globalMarketState?.version !== 1 || !Array.isArray(career.playerMarketState?.players)) {
    return { ok: false, reason: "invalid-market-response" };
  }
  const next = clone(career);
  const state = clone(next.globalMarketState);
  const offer = state.offers.find(item => item.id === offerId);
  if (!offer || offer.status !== "pending") return { ok: false, reason: "offer-not-pending" };
  if (offer.expiresDate < date) {
    offer.status = "expired";
    return { ok: false, reason: "offer-expired" };
  }
  if (decision === "reject") {
    offer.status = "rejected";
    offer.respondedAt = date;
    next.inboxMessages = (next.inboxMessages ?? []).map(message =>
      message.id === offerId ? { ...message, read: true, decisionStatus: "rejected" } : message
    );
    next.globalMarketState = state;
    return { ok: true, career: next, offer: clone(offer) };
  }

  const player = next.playerMarketState.players.find(item => item.player?.id === offer.playerId);
  const buyer = state.clubFinances[offer.fromClubId];
  if (!player || player.currentClubId !== next.clubId || player.ownershipClubId !== next.clubId ||
      player.movementType === "loan" || !buyer) return { ok: false, reason: "offer-no-longer-valid" };
  if (offer.fee > buyer.balance || offer.fee > buyer.transferBudget) return { ok: false, reason: "buyer-budget-changed" };

  const engine = createPlayerMarketEngine([], next.playerMarketState);
  const managerFinance = createClubFinance(next.clubFinanceState ?? { clubId: next.clubId });
  const posted = managerFinance.postEntry({
    type: "income",
    category: "player-sale",
    amount: offer.fee,
    date,
    affectsTransferBudget: true,
    description: "Venda de " + player.player.name + " para " + (offer.fromClubId ?? "clube")
  });
  if (!posted.ok) return { ok: false, reason: posted.reason };
  try {
    engine.registerTransfer(offer.playerId, offer.fromClubId, { date });
  } catch (error) {
    return { ok: false, reason: "transfer-failed", message: error.message };
  }
  const contract = buyer.contracts[offer.playerId];
  const wage = contract?.monthlyWage ?? estimateWage(player.player);
  if (payroll(buyer) + wage > buyer.wageBudgetMonthly) return { ok: false, reason: "buyer-wage-budget-exceeded" };

  buyer.balance -= offer.fee;
  buyer.transferBudget -= offer.fee;
  buyer.contracts[offer.playerId] = { monthlyWage: wage, estimated: true };
  offer.status = "accepted";
  offer.respondedAt = date;
  next.inboxMessages = (next.inboxMessages ?? []).map(message =>
    message.id === offerId ? { ...message, read: true, decisionStatus: "accepted" } : message
  );
  const transaction = {
    id: "manager-accepted-" + offer.id,
    type: "transfer",
    playerId: offer.playerId,
    playerName: player.player.name,
    fromClubId: next.clubId,
    toClubId: offer.fromClubId,
    date,
    fee: offer.fee,
    source: "global-ai"
  };
  addTransaction(state, transaction);
  next.playerMarketState = engine.exportState();
  next.clubFinanceState = managerFinance.exportState();
  next.globalMarketState = state;
  if (Array.isArray(next.marketTransactions)) {
    next.marketTransactions.push(transaction);
  } else {
    next.marketTransactions = [transaction];
  }
  state.lastSyncedManagerTransactionCount = next.marketTransactions.length;
  next.globalMarketState = state;
  const ended = managerFinance.terminateContract(offer.playerId, date);
  if (ended.ok) next.clubFinanceState = managerFinance.exportState();
  return { ok: true, career: next, offer: clone(offer), transaction };
}
