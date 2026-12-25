import { generatePlayerAttributes, calculateOverall } from "./player-attributes.js";

const FOCUS = Object.freeze({
  balanced: ["acceleration","sprintSpeed","attackingPosition","finishing","shotPower","longShots","volleys","penalties","headingAccuracy","vision","crossing","freeKickAccuracy","shortPassing","longPassing","curve","agility","balance","reactions","ballControl","dribbling","composure","interceptions","defensiveAwareness","standingTackle","slidingTackle","jumping","stamina","strength","aggression","diving","handling","kicking","reflexes","speed","positioning"],
  pace: ["acceleration","sprintSpeed","agility","stamina","speed"],
  shooting: ["attackingPosition","finishing","shotPower","longShots","volleys","penalties","headingAccuracy"],
  passing: ["vision","crossing","freeKickAccuracy","shortPassing","longPassing","curve"],
  dribbling: ["agility","balance","reactions","ballControl","dribbling","composure"],
  defending: ["interceptions","defensiveAwareness","standingTackle","slidingTackle","aggression"],
  physical: ["jumping","stamina","strength","aggression"],
  goalkeeper: ["diving","handling","kicking","reflexes","speed","positioning"]
});
const VALID_FOCI = new Set(Object.keys(FOCUS));
const VALID_INTENSITIES = new Set(["intense","moderate","light","rest"]);
const COLLECTIVE_TRAINING = Object.freeze({
  balanced:["attackingPosition","shortPassing","reactions","stamina","defensiveAwareness","ballControl"],
  attack:["attackingPosition","finishing","shotPower","longShots","dribbling"],
  defense:["interceptions","defensiveAwareness","standingTackle","slidingTackle","strength"],
  possession:["vision","shortPassing","longPassing","ballControl","composure"],
  physical:["acceleration","sprintSpeed","stamina","strength","jumping"]
});
const GOALKEEPER_COLLECTIVE = Object.freeze({
  balanced:["diving","handling","reflexes","positioning"],
  attack:["kicking","speed"],
  defense:["diving","handling","reflexes","positioning"],
  possession:["kicking","handling"],
  physical:["speed","reflexes"]
});
const VALID_COLLECTIVE_PLANS = new Set(Object.keys(COLLECTIVE_TRAINING));
const VALID_STAFF_LEVELS = new Set(["basic","standard","advanced"]);
const STAFF_MULTIPLIER = Object.freeze({ basic:.85, standard:1, advanced:1.15 });
const INTENSITY_GROWTH = Object.freeze({ intense:1.25, moderate:1, light:0.65, rest:0 });
const INTENSITY_RECOVERY = Object.freeze({ intense:-0.7, moderate:0.2, light:1, rest:3 });
const nextDate = value => new Date(Date.parse(value+"T00:00:00Z")+86400000).toISOString().slice(0,10);
const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value+"T00:00:00Z"));
const clone = value => Array.isArray(value) ? value.map(clone) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key,item])=>[key,clone(item)])) : value;
const weekDays = (from,to) => Math.floor((Date.parse(to+"T00:00:00Z")-Date.parse(from+"T00:00:00Z"))/86400000/7);
const ageFactor = age => age <= 20 ? 1.2 : age <= 23 ? 1 : age <= 27 ? .8 : age <= 30 ? .5 : .25;

function normalizePlayer(player) {
  const generated = generatePlayerAttributes(player);
  if (!generated.ok) return { player, generated, skipped: true };
  return {
    player: {
      ...player,
      overall: generated.overall,
      potential: generated.potential,
      attributes: { ...generated.attributes },
      developmentFocus: VALID_FOCI.has(player.developmentFocus) ? player.developmentFocus : "balanced",
      trainingIntensity: VALID_INTENSITIES.has(player.trainingIntensity) ? player.trainingIntensity : "moderate",
      physicalCondition: Number.isFinite(Number(player.physicalCondition)) ? clamp(Number(player.physicalCondition),0,100) : 100,
      developmentProgress: player.developmentProgress && typeof player.developmentProgress === "object" ? { ...player.developmentProgress } : {}
    },
    generated,
    skipped: false
  };
}

export function trainPlayer(player, collectivePlan = "balanced", staffLevel = "standard") {
  const prepared = normalizePlayer(player);
  if (prepared.skipped) return { player, gains: 0, skipped: true };
  const next = prepared.player;
  const position = prepared.generated.position;
  const potential = Number(next.potential);
  const overall = Number(next.overall);
  if (!Number.isFinite(potential) || overall >= potential) return { player: next, gains: 0, skipped: false };
  const age = next.age == null || next.age === "" ? 25 : Number.isFinite(Number(next.age)) ? Number(next.age) : 25;
  const gapFactor = clamp((potential-overall)/15,0,1);
  const focus = next.developmentFocus;
  const individualKeys = new Set(FOCUS[focus].filter(key => key in next.attributes));
  const collectiveKeys = new Set((next.position === "GOL" ? GOALKEEPER_COLLECTIVE[collectivePlan] : COLLECTIVE_TRAINING[collectivePlan]).filter(key => key in next.attributes));
  const keys = new Set([...individualKeys, ...collectiveKeys]);
  if (!keys.size) return { player: next, gains: 0, skipped: false };
  const weeklyRate = (focus === "balanced" ? .025 : .08) * INTENSITY_GROWTH[next.trainingIntensity ?? "moderate"];
  const staffMultiplier = STAFF_MULTIPLIER[staffLevel] ?? 1;
  const progress = { ...next.developmentProgress };
  let gains = 0;
  for (const key of keys) {
    const individualIncrement = individualKeys.has(key) ? weeklyRate : 0;
    const collectiveIncrement = collectiveKeys.has(key) ? .012 : 0;
    const increment = (individualIncrement + collectiveIncrement) * staffMultiplier * ageFactor(age) * gapFactor;
    const accumulated = (Number(progress[key]) || 0) + increment;
    if (accumulated >= 1 && next.attributes[key] < 99) {
      const candidate = { ...next.attributes, [key]: Math.min(99,next.attributes[key]+Math.floor(accumulated)) };
      const candidateOverall = calculateOverall(position,candidate);
      if (candidateOverall !== null && candidateOverall <= potential) {
        next.attributes = candidate;
        gains += Math.floor(accumulated);
        progress[key] = accumulated-Math.floor(accumulated);
      } else {
        progress[key] = Math.min(.999,accumulated);
      }
    } else progress[key] = Math.min(.999,accumulated);
  }
  next.developmentProgress = progress;
  next.overall = calculateOverall(position,next.attributes) ?? overall;
  return { player: next, gains, skipped: false };
}

export function setPlayerDevelopmentFocus(career, playerId, focus) {
  if (!career?.playerMarketState?.players || !playerId || !VALID_FOCI.has(focus)) return { ok:false, reason:"invalid-development-focus" };
  const state = clone(career.playerMarketState);
  const record = state.players.find(item => item?.player?.id === playerId);
  if (!record) return { ok:false, reason:"player-not-found" };
  record.player.developmentFocus = focus;
  const updated = { ...career, playerMarketState:state, updatedAt:new Date().toISOString() };
  return { ok:true, career:updated, playerId, focus };
}

export function setPlayerTrainingIntensity(career, playerId, intensity) {
  if (!career?.playerMarketState?.players || !playerId || !VALID_INTENSITIES.has(intensity)) return { ok:false, reason:"invalid-training-intensity" };
  const state = clone(career.playerMarketState);
  const record = state.players.find(item => item?.player?.id === playerId);
  if (!record) return { ok:false, reason:"player-not-found" };
  record.player.trainingIntensity = intensity;
  return { ok:true, career:{ ...career, playerMarketState:state, updatedAt:new Date().toISOString() }, playerId, intensity };
}

export function setCareerCollectiveTrainingPlan(career, plan) {
  if (!career || !VALID_COLLECTIVE_PLANS.has(plan)) return { ok:false, reason:"invalid-collective-training-plan" };
  const development = clone(career.playerDevelopment ?? {});
  development.collectivePlan = plan;
  return { ok:true, career:{ ...career, playerDevelopment:development, updatedAt:new Date().toISOString() }, plan };
}

export function setCareerStaffLevel(career, level) {
  if (!career || !VALID_STAFF_LEVELS.has(level)) return { ok:false, reason:"invalid-staff-level" };
  const development = clone(career.playerDevelopment ?? {});
  development.staffLevel = level;
  return { ok:true, career:{ ...career, playerDevelopment:development, updatedAt:new Date().toISOString() }, level };
}

export function applyMatchFatigue(career, playerRatings = [], matchId = null, now = new Date().toISOString()) {
  if (!career?.playerMarketState || !Array.isArray(career.playerMarketState.players) || !Array.isArray(playerRatings)) return career;
  const state = clone(career.playerMarketState);
  const byId = new Map(state.players.filter(item => item?.player?.id).map(item => [String(item.player.id),item]));
  let affected = 0;
  for (const rating of playerRatings) {
    if (!rating?.id || String(rating.teamId) !== String(career.clubId)) continue;
    const record = byId.get(String(rating.id));
    if (!record) continue;
    const minutes = clamp(Number(rating.minutesPlayed) || 0,0,120);
    if (minutes <= 0) continue;
    const player = record.player;
    const before = Number.isFinite(Number(player.physicalCondition)) ? clamp(Number(player.physicalCondition),0,100) : 100;
    player.physicalCondition = Math.round(clamp(before - minutes * 0.135,0,100)*10)/10;
    player.lastMatchFatigue = { matchId, minutesPlayed:minutes, conditionLost:Math.round((before-player.physicalCondition)*10)/10, appliedAt:now };
    affected++;
  }
  return affected ? { ...career, playerMarketState:state, updatedAt:now } : career;
}

export function processCareerDevelopment(career, { fromDate, toDate } = {}) {
  if (!career?.playerMarketState || !Array.isArray(career.playerMarketState.players) || !validDate(fromDate) || !validDate(toDate) || toDate < fromDate) {
    return { ok:false, reason:"invalid-development-context" };
  }
  const state = clone(career.playerMarketState);
  const development = clone(career.playerDevelopment ?? {});
  let lastProcessedDate = validDate(development.lastProcessedDate) ? development.lastProcessedDate : fromDate;
  let lastConditionDate = validDate(development.lastConditionDate) ? development.lastConditionDate : fromDate;
  let lastAgedYear = Number.isInteger(development.lastAgedYear) ? development.lastAgedYear : Number(fromDate.slice(0,4));
  let weeksProcessed = 0, playersTrained = 0, attributeGains = 0, playersAged = 0, conditionDaysProcessed = 0;
  const collectivePlan = VALID_COLLECTIVE_PLANS.has(development.collectivePlan) ? development.collectivePlan : "balanced";
  const staffLevel = VALID_STAFF_LEVELS.has(development.staffLevel) ? development.staffLevel : "standard";
  while (lastConditionDate < toDate) {
    lastConditionDate = nextDate(lastConditionDate);
    for (const record of state.players) {
      if (!record?.player || record.currentClubId !== career.clubId) continue;
      const player = record.player;
      const intensity = VALID_INTENSITIES.has(player.trainingIntensity) ? player.trainingIntensity : "moderate";
      const current = Number.isFinite(Number(player.physicalCondition)) ? clamp(Number(player.physicalCondition),0,100) : 100;
      player.trainingIntensity = intensity;
      player.physicalCondition = Math.round(clamp(current + INTENSITY_RECOVERY[intensity],0,100)*10)/10;
    }
    conditionDaysProcessed++;
  }
  while (weekDays(lastProcessedDate,toDate) >= 1) {
    const weekDate = new Date(Date.parse(lastProcessedDate+"T00:00:00Z")+7*86400000).toISOString().slice(0,10);
    for (const record of state.players) {
      if (!record?.player || record.currentClubId !== career.clubId) continue;
      const result = trainPlayer(record.player, collectivePlan, staffLevel);
      if (result.skipped) continue;
      record.player = result.player;
      if (result.gains > 0) { playersTrained++; attributeGains += result.gains; }
    }
    lastProcessedDate = weekDate;
    weeksProcessed++;
  }
  const targetYear = Number(toDate.slice(0,4));
  if (targetYear > lastAgedYear) {
    const years = targetYear-lastAgedYear;
    for (const record of state.players) {
      if (!record?.player || record.player.age == null || record.player.age === "" || !Number.isFinite(Number(record.player.age))) continue;
      record.player.age = Number(record.player.age)+years;
      playersAged++;
    }
    lastAgedYear = targetYear;
  }
  const nextDevelopment = { ...development, collectivePlan, staffLevel, lastProcessedDate, lastAgedYear, lastConditionDate, lastSummary:{ weeksProcessed, playersTrained, attributeGains, playersAged, conditionDaysProcessed, collectivePlan, staffLevel, throughDate:toDate } };
  const updated = { ...career, playerMarketState:state, playerDevelopment:nextDevelopment, updatedAt:new Date().toISOString() };
  return { ok:true, career:updated, summary:nextDevelopment.lastSummary };
}

export function getDevelopmentFocuses() {
  return Object.keys(FOCUS).map(key => ({ id:key, attributes:[...FOCUS[key]] }));
}
