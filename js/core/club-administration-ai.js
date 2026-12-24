// Camada inicial de decisões administrativas dos clubes controlados pelo computador.
// Esta etapa define políticas e revisões; transferências e movimentações contratuais ficam para a Etapa 18.
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  }
  return value;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function monthsInRange(fromDate, toDate) {
  const months = [];
  let cursor = fromDate.slice(0, 7);
  const end = toDate.slice(0, 7);
  while (cursor <= end) {
    months.push(cursor);
    const [year, month] = cursor.split("-").map(Number);
    const next = new Date(Date.UTC(year, month, 1));
    cursor = next.toISOString().slice(0, 7);
  }
  return months;
}

function calculateSquadMetrics(playerMarketState, clubId) {
  const records = (playerMarketState?.players ?? []).filter(record =>
    record?.currentClubId === clubId && record?.player && record.player.contractStatus !== "departed"
  );
  const players = records.map(record => record.player);
  const rated = players.map(player => Number(player.overall)).filter(value => Number.isFinite(value) && value >= 1 && value <= 99);
  const ages = players.map(player => Number(player.age)).filter(value => Number.isFinite(value) && value >= 15 && value <= 50);
  const average = values => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10 : null;
  const positions = players.reduce((counts, player) => {
    const position = String(player.position ?? "UNK").toUpperCase();
    counts[position] = (counts[position] ?? 0) + 1;
    return counts;
  }, {});
  return {
    playerCount: players.length,
    ratedPlayerCount: rated.length,
    averageOverall: average(rated),
    averageAge: average(ages),
    positionCounts: positions
  };
}

function evaluatePolicy({ profile, squad, month }) {
  const revenue = Number(profile.monthlyRevenueEstimate);
  const operatingCosts = Number(profile.monthlyExpenseEstimate);
  const balance = Number(profile.balance);
  const wageBudget = Number(profile.wageBudgetMonthly);
  const transferBudget = Number(profile.transferBudget);
  const payrollEstimate = Math.min(wageBudget * 0.35, revenue * 0.3);
  const projectedMonthlyResult = revenue - operatingCosts - payrollEstimate;
  const monthlyOutflow = operatingCosts + payrollEstimate;
  const cashRunwayMonths = monthlyOutflow > 0 ? balance / monthlyOutflow : null;
  const marginRatio = revenue > 0 ? projectedMonthlyResult / revenue : -1;
  const debt = String(profile.debtLevel ?? "unknown").toLowerCase();

  let strategy = "balanced";
  if (projectedMonthlyResult < 0 || (cashRunwayMonths !== null && cashRunwayMonths < 3) || debt === "muito-alto") {
    strategy = "austerity";
  } else if (marginRatio >= 0.12 && (cashRunwayMonths === null || cashRunwayMonths >= 8) && ["baixo", "low", "medio", "medium"].includes(debt)) {
    strategy = "growth";
  }

  const transferRatio = strategy === "austerity" ? 0.05 : strategy === "growth" ? 0.25 : 0.12;
  const wageFactor = strategy === "austerity" ? 0.85 : strategy === "growth" ? 1.05 : 1;
  const maxTransferBudget = Math.max(0, Math.min(transferBudget, Math.floor(balance * transferRatio)));
  const monthlyWageCeiling = Math.max(0, Math.floor(wageBudget * wageFactor));

  let squadPlan = "retain-core";
  if (squad.playerCount < 18) squadPlan = "increase-squad-depth";
  else if (squad.averageAge !== null && squad.averageAge >= 29) squadPlan = "gradual-rebuild";
  else if (squad.averageAge !== null && squad.averageAge <= 23 && squad.averageOverall !== null && squad.averageOverall < 72) squadPlan = "develop-young-core";

  const staffPolicy = strategy === "austerity" ? "cost-control" : strategy === "growth" ? "invest-in-performance" : "maintain-structure";
  const reasons = [];
  if (projectedMonthlyResult < 0) reasons.push("A projeção mensal indica despesas superiores às receitas, incluindo a estimativa da folha.");
  if (cashRunwayMonths !== null && cashRunwayMonths < 3) reasons.push("A reserva de caixa cobre menos de três meses de custos projetados.");
  if (debt === "muito-alto") reasons.push("O nível de endividamento exige cautela.");
  if (strategy === "growth") reasons.push("A projeção apresenta margem positiva e reserva suficiente para investimento controlado.");
  if (!reasons.length) reasons.push("A situação projetada permite manter a estrutura sem mudanças agressivas.");
  if (squadPlan === "increase-squad-depth") reasons.push("O elenco cadastrado tem menos de 18 jogadores.");
  if (squadPlan === "gradual-rebuild") reasons.push("A idade média do elenco recomenda renovação gradual.");
  if (squadPlan === "develop-young-core") reasons.push("O elenco jovem deve priorizar desenvolvimento e continuidade.");

  return {
    month,
    strategy,
    squadPlan,
    staffPolicy,
    financialReview: {
      monthlyRevenueEstimate: revenue,
      monthlyOperatingCostsEstimate: operatingCosts,
      estimatedPayroll: Math.round(payrollEstimate),
      projectedMonthlyResult: Math.round(projectedMonthlyResult),
      projectedMarginPercent: Math.round(marginRatio * 1000) / 10,
      cashRunwayMonths: cashRunwayMonths === null ? null : Math.round(cashRunwayMonths * 10) / 10,
      debtLevel: profile.debtLevel ?? null,
      dataQuality: profile.dataQuality ?? "unknown"
    },
    budgetPolicy: {
      maxTransferBudget,
      monthlyWageCeiling,
      transferAllocationRatio: transferRatio,
      wageBudgetFactor: wageFactor
    },
    squadSnapshot: squad,
    reasons
  };
}

export function processClubAdministration(career, {
  fromDate,
  toDate,
  clubs = [],
  getFinanceProfile = () => null
} = {}) {
  if (!career || !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      career.clubWorldState?.version !== 1 || !career.clubWorldState.clubs ||
      !Array.isArray(career.playerMarketState?.players)) {
    return { ok: false, reason: "invalid-administration-context" };
  }

  const world = clone(career.clubWorldState);
  const reviewed = [];
  const waiting = [];
  const months = monthsInRange(fromDate, toDate);

  const managerIsDismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
  for (const club of clubs) {
    if (!club?.id || (!managerIsDismissed && club.id === career.clubId)) continue;
    const saved = world.clubs[club.id];
    if (!saved || saved.management?.controlMode !== "computer") continue;

    const profile = getFinanceProfile(club.id);
    const rosterReady = saved.roster?.status === "loaded";
    if (!rosterReady || !profile) {
      const reason = !rosterReady ? "roster-data-pending" : "finance-data-pending";
      world.clubs[club.id] = {
        ...saved,
        management: { ...saved.management, automationStatus: "awaiting-data" },
        administration: {
          ...(saved.administration ?? {}),
          status: "awaiting-data",
          waitingReason: reason
        }
      };
      waiting.push({ clubId: club.id, reason });
      continue;
    }

    const previous = saved.administration ?? {};
    const decisionLog = Array.isArray(previous.decisionLog) ? [...previous.decisionLog] : [];
    let administration = { ...previous, status: "active", waitingReason: null };
    let changed = false;

    for (const month of months) {
      if (administration.lastReviewedMonth === month) continue;
      const squad = calculateSquadMetrics(career.playerMarketState, club.id);
      const decision = evaluatePolicy({ profile, squad, month });
      const entry = {
        id: club.id + "-admin-" + month,
        date: toDate,
        type: "monthly-administrative-review",
        ...decision
      };
      decisionLog.push(entry);
      administration = {
        ...administration,
        status: "active",
        strategy: decision.strategy,
        squadPlan: decision.squadPlan,
        staffPolicy: decision.staffPolicy,
        financialReview: decision.financialReview,
        budgetPolicy: decision.budgetPolicy,
        squadSnapshot: decision.squadSnapshot,
        lastReviewedMonth: month,
        lastDecisionDate: toDate
      };
      reviewed.push({ clubId: club.id, month, strategy: decision.strategy, squadPlan: decision.squadPlan });
      changed = true;
    }

    world.clubs[club.id] = {
      ...saved,
      management: { ...saved.management, automationStatus: "active" },
      administration: {
        ...administration,
        decisionLog: decisionLog.slice(-12)
      }
    };
    if (!changed && previous.status === "active") {
      // Mantém o estado idêntico quando o mês já foi revisado.
      world.clubs[club.id].administration = previous;
    }
  }

  return {
    ok: true,
    career: {
      ...career,
      clubWorldState: world,
      updatedAt: new Date().toISOString()
    },
    summary: { clubsReviewed: reviewed.length, clubsWaitingForData: waiting.length, reviewed, waiting }
  };
}

export function getClubAdministrationSummary(clubWorldState) {
  if (clubWorldState?.version !== 1 || !clubWorldState.clubs) return [];
  return Object.values(clubWorldState.clubs)
    .filter(club => club?.management?.controlMode === "computer")
    .map(club => ({
      clubId: club.clubId,
      status: club.administration?.status ?? "not-reviewed",
      strategy: club.administration?.strategy ?? null,
      squadPlan: club.administration?.squadPlan ?? null,
      lastReviewedMonth: club.administration?.lastReviewedMonth ?? null,
      waitingReason: club.administration?.waitingReason ?? null
    }));
}
