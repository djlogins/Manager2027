// Evolução autônoma dos jogadores vinculados aos clubes controlados pelo computador.
// O clube do treinador continua usando exclusivamente suas próprias configurações de treinamento.
import { trainPlayer } from "./player-development.js";

const clone = value => Array.isArray(value)
  ? value.map(clone)
  : value && typeof value === "object"
    ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]))
    : value;
const validDate = value => typeof value === "string" && /^\\d{4}-\\d{2}-\\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value + "T00:00:00Z")) &&
  new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;
const addDays = (value, days) => {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const weeksBetween = (from, to) => Math.floor(
  (Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000 / 7
);

function focusForPosition(position) {
  const code = String(position ?? "").trim().toUpperCase();
  if (code === "GOL" || code === "GK" || code === "GOLEIRO") return "goalkeeper";
  if (["ZAG", "LE", "LD", "VOL", "CB", "LB", "RB", "CDM"].includes(code)) return "defending";
  if (["MC", "MEI", "CM", "CAM", "MCO"].includes(code)) return "passing";
  if (["PE", "PD", "LW", "RW", "EI", "ED"].includes(code)) return "pace";
  if (["ATA", "ST", "CF", "DC", "SA"].includes(code)) return "shooting";
  return "balanced";
}

function policyForClub(clubState = {}) {
  const administration = clubState.administration ?? {};
  const strategy = ["austerity", "balanced", "growth"].includes(administration.strategy)
    ? administration.strategy
    : "balanced";
  const squadPlan = administration.squadPlan ?? "retain-core";
  const staffPolicy = administration.staffPolicy ?? "maintain-structure";
  const collectivePlan = strategy === "growth"
    ? (squadPlan === "develop-young-core" ? "physical" : "attack")
    : strategy === "austerity"
      ? "balanced"
      : squadPlan === "gradual-rebuild"
        ? "physical"
        : "balanced";
  const staffLevel = staffPolicy === "invest-in-performance"
    ? "advanced"
    : staffPolicy === "cost-control"
      ? "basic"
      : "standard";
  return { strategy, squadPlan, collectivePlan, staffLevel };
}

function intensityForPlayer(player, strategy) {
  const condition = Number.isFinite(Number(player.physicalCondition))
    ? Math.max(0, Math.min(100, Number(player.physicalCondition)))
    : 100;
  if (condition < 45) return "rest";
  if (condition < 65 || strategy === "austerity") return "light";
  if (strategy === "growth" && condition >= 85) return "intense";
  return "moderate";
}

export function processGlobalPlayerDevelopment(career, { fromDate, toDate } = {}) {
  if (!career || typeof career.clubId !== "string" ||
      !Array.isArray(career.playerMarketState?.players) ||
      career.clubWorldState?.version !== 1 || !career.clubWorldState.clubs ||
      !validDate(fromDate) || !validDate(toDate) || toDate < fromDate) {
    return { ok: false, reason: "invalid-global-development-context" };
  }

  const market = clone(career.playerMarketState);
  const previous = career.globalPlayerDevelopmentState?.version === 1
    ? clone(career.globalPlayerDevelopmentState)
    : { version: 1, createdAt: fromDate, lastProcessedDate: fromDate, lastSummary: null };
  let cursor = validDate(previous.lastProcessedDate) ? previous.lastProcessedDate : fromDate;
  const summary = {
    fromDate,
    toDate,
    weeksProcessed: 0,
    clubsProcessed: 0,
    playersProcessed: 0,
    playersTrained: 0,
    attributeGains: 0,
    clubs: []
  };
  const clubSummaries = new Map();

  while (weeksBetween(cursor, toDate) >= 1) {
    const weekDate = addDays(cursor, 7);
    for (const record of market.players) {
      if (!record?.player || !record.currentClubId || record.currentClubId === career.clubId) continue;
      const clubId = record.currentClubId;
      const clubState = career.clubWorldState.clubs[clubId];
      if (clubState?.management?.controlMode !== "computer") continue;

      const policy = policyForClub(clubState);
      const focus = focusForPosition(record.player.position);
      const intensity = intensityForPlayer(record.player, policy.strategy);
      const result = trainPlayer({
        ...record.player,
        developmentFocus: focus,
        trainingIntensity: intensity
      }, policy.collectivePlan, policy.staffLevel);
      if (result.skipped) continue;

      record.player = result.player;
      let clubSummary = clubSummaries.get(clubId);
      if (!clubSummary) {
        clubSummary = {
          clubId,
          strategy: policy.strategy,
          squadPlan: policy.squadPlan,
          collectivePlan: policy.collectivePlan,
          staffLevel: policy.staffLevel,
          playersProcessed: 0,
          playersTrained: 0,
          attributeGains: 0
        };
        clubSummaries.set(clubId, clubSummary);
      }
      clubSummary.playersProcessed++;
      clubSummary.playersTrained += result.gains > 0 ? 1 : 0;
      clubSummary.attributeGains += result.gains;
    }
    cursor = weekDate;
    summary.weeksProcessed++;
  }

  summary.clubs = [...clubSummaries.values()].map(item => ({ ...item }));
  summary.clubsProcessed = summary.clubs.length;
  summary.playersProcessed = summary.clubs.reduce((sum, item) => sum + item.playersProcessed, 0);
  summary.playersTrained = summary.clubs.reduce((sum, item) => sum + item.playersTrained, 0);
  summary.attributeGains = summary.clubs.reduce((sum, item) => sum + item.attributeGains, 0);

  const nextState = {
    ...previous,
    version: 1,
    lastProcessedDate: cursor,
    updatedAt: toDate,
    lastSummary: { ...summary, clubs: summary.clubs.map(item => ({ ...item })) }
  };
  return {
    ok: true,
    career: {
      ...career,
      playerMarketState: market,
      globalPlayerDevelopmentState: nextState,
      updatedAt: new Date().toISOString()
    },
    summary
  };
}
