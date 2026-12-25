// Evolução autônoma dos jogadores vinculados aos clubes controlados pelo computador.
// O clube do treinador continua usando exclusivamente suas próprias configurações de treinamento.
import { trainPlayer } from "./player-development.js";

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
const daysBetween = (from, to) => Math.floor(
  (Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000
);
const INTENSITY_RECOVERY = Object.freeze({ intense: -0.7, moderate: 0.2, light: 1, rest: 3 });
const FATIGUE_PER_MINUTE = 0.135;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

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
    ? clamp(Number(player.physicalCondition), 0, 100)
    : 100;
  if (condition < 45) return "rest";
  if (condition < 65 || strategy === "austerity") return "light";
  if (strategy === "growth" && condition >= 85) return "intense";
  return "moderate";
}

export function processGlobalPlayerDevelopment(career, {
  fromDate,
  toDate,
  matchResults = []
} = {}) {
  if (!career || typeof career.clubId !== "string" ||
      !Array.isArray(career.playerMarketState?.players) ||
      career.clubWorldState?.version !== 1 || !career.clubWorldState.clubs ||
      !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      !Array.isArray(matchResults)) {
    return { ok: false, reason: "invalid-global-development-context" };
  }

  const market = clone(career.playerMarketState);
  const previous = career.globalPlayerDevelopmentState?.version === 1
    ? clone(career.globalPlayerDevelopmentState)
    : { version: 1, createdAt: fromDate, lastProcessedDate: fromDate, lastConditionDate: fromDate, lastSummary: null };
  let lastProcessedDate = validDate(previous.lastProcessedDate) ? previous.lastProcessedDate : fromDate;
  let lastConditionDate = validDate(previous.lastConditionDate) ? previous.lastConditionDate : fromDate;
  const summary = {
    fromDate,
    toDate,
    weeksProcessed: 0,
    conditionDaysProcessed: 0,
    clubsProcessed: 0,
    playersProcessed: 0,
    playersTrained: 0,
    attributeGains: 0,
    matchAppearances: 0,
    matchesProcessed: 0,
    playersFatigued: 0,
    playersAged: 0,
    clubs: []
  };
  const clubSummaries = new Map();
  const matchesByDate = new Map();
  const processedMatchIds = new Set(Array.isArray(previous.processedMatchIds) ? previous.processedMatchIds : []);
  const agedYears = new Set(Array.isArray(previous.agedYears) ? previous.agedYears : []);
  const firstYear = Number(fromDate.slice(0, 4));
  const lastYear = Number(toDate.slice(0, 4));
  for (let year = firstYear + 1; year <= lastYear; year++) {
    const boundary = `${year}-01-01`;
    if (boundary <= fromDate || boundary > toDate || agedYears.has(year)) continue;
    const agedPlayerIds = new Set();
    for (const record of market.players) {
      const player = record?.player;
      if (!player || !player.id || agedPlayerIds.has(player.id)) continue;
      agedPlayerIds.add(player.id);
      if (!Number.isInteger(player.age) || player.age < 0 || player.age >= 50) continue;
      player.age++;
      player.lastAgedSeason = year;
      summary.playersAged++;
    }
    agedYears.add(year);
  }

  for (const match of matchResults) {
    if (!match || match.source !== "global-ai" || !validDate(match.date) ||
        match.date < fromDate || match.date > toDate ||
        !Array.isArray(match.simulation?.playerRatings)) continue;
    const list = matchesByDate.get(match.date) ?? [];
    list.push(match);
    matchesByDate.set(match.date, list);
  }

  const managerIsDismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
  const getAIRecords = () => market.players.filter(record => {
    if (!record?.player || !record.currentClubId || (!managerIsDismissed && record.currentClubId === career.clubId)) return false;
    return career.clubWorldState.clubs[record.currentClubId]?.management?.controlMode === "computer";
  });

  function applyMatchFatigue(date) {
    for (const match of matchesByDate.get(date) ?? []) {
      if (!match.matchId || processedMatchIds.has(match.matchId)) continue;
      processedMatchIds.add(match.matchId);
      summary.matchesProcessed++;
      for (const rating of match.simulation.playerRatings) {
        if (!rating?.id || !rating.teamId) continue;
        const record = market.players.find(item =>
          item?.player?.id === rating.id && item.currentClubId === rating.teamId
        );
        if (!record) continue;
        const clubState = career.clubWorldState.clubs[record.currentClubId];
        if (clubState?.management?.controlMode !== "computer") continue;
        const minutes = clamp(Number(rating.minutesPlayed) || 0, 0, 120);
        if (minutes <= 0) continue;
        const before = Number.isFinite(Number(record.player.physicalCondition))
          ? clamp(Number(record.player.physicalCondition), 0, 100)
          : 100;
        const after = Math.round(clamp(before - minutes * FATIGUE_PER_MINUTE, 0, 100) * 10) / 10;
        record.player.physicalCondition = after;
        record.player.lastMatchFatigue = {
          matchId: match.matchId,
          minutesPlayed: minutes,
          conditionLost: Math.round((before - after) * 10) / 10,
          appliedAt: date
        };
        summary.matchAppearances++;
        summary.playersFatigued++;
      }
    }
  }

  // Jogos da data inicial já ocorreram antes do primeiro dia avançado.
  applyMatchFatigue(fromDate);

  let conditionCursor = lastConditionDate;
  while (conditionCursor < toDate) {
    conditionCursor = addDays(conditionCursor, 1);
    for (const record of getAIRecords()) {
      const clubState = career.clubWorldState.clubs[record.currentClubId];
      const policy = policyForClub(clubState);
      const intensity = intensityForPlayer(record.player, policy.strategy);
      const before = Number.isFinite(Number(record.player.physicalCondition))
        ? clamp(Number(record.player.physicalCondition), 0, 100)
        : 100;
      record.player.trainingIntensity = intensity;
      record.player.developmentFocus = focusForPosition(record.player.position);
      record.player.physicalCondition = Math.round(clamp(
        before + INTENSITY_RECOVERY[intensity], 0, 100
      ) * 10) / 10;
    }
    summary.conditionDaysProcessed++;
    applyMatchFatigue(conditionCursor);

    if (daysBetween(lastProcessedDate, conditionCursor) >= 7) {
      for (const record of getAIRecords()) {
        const clubId = record.currentClubId;
        const clubState = career.clubWorldState.clubs[clubId];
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
        summary.playersProcessed++;
        summary.playersTrained += result.gains > 0 ? 1 : 0;
        summary.attributeGains += result.gains;
      }
      lastProcessedDate = addDays(lastProcessedDate, 7);
      summary.weeksProcessed++;
    }
  }

  summary.clubs = [...clubSummaries.values()].map(item => ({ ...item }));
  summary.clubsProcessed = summary.clubs.length;
  const nextState = {
    ...previous,
    version: 1,
    lastProcessedDate,
    lastConditionDate: conditionCursor,
    processedMatchIds: [...processedMatchIds].slice(-5000),
    agedYears: [...agedYears].sort((a, b) => a - b),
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
