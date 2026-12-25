const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T00:00:00Z"));
const monthIndex = value => { const [year, month] = value.split("-").map(Number); return year * 12 + month - 1; };
const addMonths = (value, months) => { const date = new Date(value + "T12:00:00Z"), day = date.getUTCDate(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + months); const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate(); date.setUTCDate(Math.min(day, last)); return date.toISOString().slice(0, 10); };

export function getPreContractWindow({ currentDate, contractEndDate } = {}) {
  if (!validDate(currentDate) || !validDate(contractEndDate) || contractEndDate <= currentDate) return { eligible: false, monthsRemaining: null, reason: "invalid-or-expired-contract" };
  const remaining = monthIndex(contractEndDate) - monthIndex(currentDate);
  const endDay = Number(contractEndDate.slice(8, 10)), currentDay = Number(currentDate.slice(8, 10));
  const monthsRemaining = remaining - (endDay < currentDay ? 1 : 0);
  const eligible = monthsRemaining >= 0 && monthsRemaining <= 6 && contractEndDate <= addMonths(currentDate, 6);
  return { eligible, monthsRemaining, reason: eligible ? "within-six-month-window" : "outside-six-month-window" };
}

export function isPreContractEligible({ currentDate, contractEndDate, playerClubId, targetClubId, active = true } = {}) {
  const window = getPreContractWindow({ currentDate, contractEndDate });
  if (!active) return { ...window, eligible: false, reason: "inactive-contract" };
  if (!playerClubId || !targetClubId || playerClubId === targetClubId) return { ...window, eligible: false, reason: "invalid-target-club" };
  return window;
}

export function createPreContractAgreement({ playerId, playerName, currentClubId, targetClubId, contractEndDate, currentDate, monthlyWage, durationYears } = {}) {
  const eligibility = isPreContractEligible({ currentDate, contractEndDate, playerClubId: currentClubId, targetClubId });
  if (!playerId || !playerName || !eligibility.eligible || !Number.isSafeInteger(monthlyWage) || monthlyWage <= 0 || !Number.isInteger(durationYears) || durationYears < 1 || durationYears > 5) {
    return { ok: false, reason: eligibility.eligible ? "invalid-offer" : eligibility.reason, eligibility };
  }
  return { ok: true, agreement: { id: "precontract-" + playerId + "-" + currentDate + "-" + targetClubId, kind: "pre-contract", playerId, playerName, currentClubId, targetClubId, submittedAt: currentDate, startDate: contractEndDate, contractEndDate, monthlyWage, durationYears, transferFee: 0, status: "pending" }, eligibility };
}
