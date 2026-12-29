// Linha do tempo única do Manager2027.
// Datas só entram quando existem no calendário/fixture de origem; o motor não inventa partidas.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { fifaCompetitionCatalog } from "../data/fifa-competitions.js";
import { createSeasonEngine } from "./season-engine.js";
import { buildGlobalFixtureSchedule } from "./global-fixture-scheduler.js";

const EVENT_TYPES = new Set(["match", "competition-window", "international-break", "draw", "registration", "deadline", "ceremony"]);
const EVENT_STATUSES = new Set(["scheduled", "in-progress", "completed", "cancelled"]);

export function isValidCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function freezeDeep(value) {
  if (Array.isArray(value)) return Object.freeze(value.map(freezeDeep));
  if (value && typeof value === "object") {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, freezeDeep(item)])));
  }
  return value;
}

function normalizeSeason(input) {
  if (!input || typeof input.id !== "string" || !input.id ||
      typeof input.competitionId !== "string" || !input.competitionId ||
      !isValidCalendarDate(input.startDate) || !isValidCalendarDate(input.endDate) ||
      input.endDate < input.startDate) return null;
  const calendarType = ["calendar-year", "split-year", "tournament", "rolling"].includes(input.calendarType)
    ? input.calendarType : "tournament";
  return {
    id: input.id,
    competitionId: input.competitionId,
    competitionName: String(input.competitionName ?? input.competitionId),
    seasonLabel: String(input.seasonLabel ?? input.id),
    calendarType,
    startDate: input.startDate,
    endDate: input.endDate,
    status: input.status ?? "scheduled",
    confederation: input.confederation ?? null,
    countryId: input.countryId ?? null,
    dateRangeSource: input.dateRangeSource ?? "catalog"
  };
}

function normalizeEvent(input) {
  if (!input || typeof input.id !== "string" || !input.id ||
      !isValidCalendarDate(input.date) ||
      (input.endDate != null && (!isValidCalendarDate(input.endDate) || input.endDate < input.date))) return null;
  const type = EVENT_TYPES.has(input.type) ? input.type : "match";
  const status = EVENT_STATUSES.has(input.status) ? input.status : "scheduled";
  return {
    id: input.id,
    type,
    title: String(input.title ?? input.competitionName ?? "Compromisso"),
    date: input.date,
    endDate: input.endDate ?? input.date,
    competitionId: input.competitionId ?? null,
    seasonId: input.seasonId ?? null,
    competitionName: input.competitionName ?? null,
    home: input.home ?? null,
    away: input.away ?? null,
    homeName: input.homeName ?? null,
    awayName: input.awayName ?? null,
    round: input.round ?? null,
    status,
    scope: input.scope ?? "global",
    source: input.source ?? "catalog",
    dateStatus: input.dateStatus ?? "confirmed"
  };
}

function compareEvents(a, b) {
  const dateOrder = a.date.localeCompare(b.date);
  if (dateOrder) return dateOrder;
  const typeOrder = Number(a.type !== "match") - Number(b.type !== "match");
  if (typeOrder) return typeOrder;
  const nameOrder = String(a.competitionName ?? a.title).localeCompare(String(b.competitionName ?? b.title), "pt-BR");
  return nameOrder || a.id.localeCompare(b.id);
}

export function createGlobalCalendar({ careerId, currentDate, seasons = [], events = [] } = {}) {
  if (typeof careerId !== "string" || !careerId || !isValidCalendarDate(currentDate)) {
    throw new TypeError("A linha do tempo precisa de uma carreira e uma data global válidas.");
  }
  const issues = [];
  const seasonById = new Map();
  for (const item of Array.isArray(seasons) ? seasons : []) {
    const season = normalizeSeason(item);
    if (!season) {
      issues.push({ type: "invalid-season", id: item?.id ?? null });
      continue;
    }
    if (seasonById.has(season.id)) {
      issues.push({ type: "duplicate-season", id: season.id });
      continue;
    }
    seasonById.set(season.id, season);
  }

  const eventById = new Map();
  for (const item of Array.isArray(events) ? events : []) {
    const event = normalizeEvent(item);
    if (!event) {
      issues.push({ type: "invalid-event", id: item?.id ?? null });
      continue;
    }
    if (eventById.has(event.id)) {
      issues.push({ type: "duplicate-event", id: event.id });
      continue;
    }
    eventById.set(event.id, event);
  }

  const normalizedSeasons = [...seasonById.values()].sort((a, b) =>
    a.startDate.localeCompare(b.startDate) || a.id.localeCompare(b.id));
  const normalizedEvents = [...eventById.values()].sort(compareEvents);

  function getEventsOnDate(date) {
    if (!isValidCalendarDate(date)) return [];
    return normalizedEvents.filter(event => event.status !== "cancelled" && event.date <= date && event.endDate >= date);
  }

  function getEventsBetween(startDate, endDate) {
    if (!isValidCalendarDate(startDate) || !isValidCalendarDate(endDate) || endDate < startDate) return [];
    return normalizedEvents.filter(event => event.status !== "cancelled" && event.date <= endDate && event.endDate >= startDate);
  }

  function getSeasonsForDate(date) {
    if (!isValidCalendarDate(date)) return [];
    return normalizedSeasons.filter(season => season.startDate <= date && season.endDate >= date);
  }

  function getNextEvent({ fromDate = currentDate, includeCompleted = false } = {}) {
    if (!isValidCalendarDate(fromDate)) return null;
    return normalizedEvents.find(event =>
      event.endDate >= fromDate && (includeCompleted || (event.status !== "completed" && event.status !== "cancelled"))
    ) ?? null;
  }

  return Object.freeze({
    careerId,
    currentDate,
    seasons: freezeDeep(normalizedSeasons),
    events: freezeDeep(normalizedEvents),
    issues: freezeDeep(issues),
    getEventsOnDate,
    getEventsBetween,
    getSeasonsForDate,
    getNextEvent,
    getSnapshot: () => freezeDeep({
      careerId,
      currentDate,
      seasons: normalizedSeasons,
      events: normalizedEvents,
      issues
    })
  });
}

function mergeResults(...collections) {
  const byId = new Map();
  for (const collection of collections) {
    for (const result of Array.isArray(collection) ? collection : []) {
      if (result && typeof result.matchId === "string") {
        byId.set(result.matchId, { ...(byId.get(result.matchId) ?? {}), ...result });
      }
    }
  }
  return [...byId.values()];
}

function getFifaWindowRecords(catalog = fifaCompetitionCatalog) {
  const seasons = [];
  const events = [];
  for (const competition of Array.isArray(catalog) ? catalog : []) {
    const edition = competition?.edition;
    if (!edition || !isValidCalendarDate(edition.startDate) || !isValidCalendarDate(edition.endDate)) continue;
    if (edition.endDate < edition.startDate) continue;
    const seasonId = competition.id + ":" + edition.year;
    seasons.push({
      id: seasonId,
      competitionId: competition.id,
      competitionName: competition.name,
      seasonLabel: String(edition.year),
      calendarType: "tournament",
      startDate: edition.startDate,
      endDate: edition.endDate,
      status: "scheduled",
      dateRangeSource: edition.datesStatus === "official" ? "official" : "catalog"
    });
    events.push({
      id: "fifa-window:" + competition.id + ":" + edition.year,
      type: "competition-window",
      title: competition.name,
      competitionId: competition.id,
      competitionName: competition.name,
      seasonId,
      date: edition.startDate,
      endDate: edition.endDate,
      status: "scheduled",
      scope: "international",
      source: "fifa-catalog",
      dateStatus: edition.datesStatus ?? "pending"
    });
  }
  return { seasons, events };
}

export function buildCareerGlobalCalendar(career, {
  catalog = competitionCatalog,
  fifaCatalog = fifaCompetitionCatalog,
  seasonEngineFactory = createSeasonEngine,
  futureSeasonYears = 1
} = {}) {
  if (!career || typeof career.id !== "string" || !career.id || !isValidCalendarDate(career.currentDate)) {
    throw new TypeError("Não foi possível montar o calendário global desta carreira.");
  }
  const schedule = buildGlobalFixtureSchedule(career, { catalog, seasonEngineFactory, futureSeasonYears });
  const competitionsById = new Map((Array.isArray(catalog) ? catalog : []).map(item => [item.id, item]));
  const bySeason = new Map();
  for (const match of schedule.fixtures) {
    const key = match.competitionId + ":" + match.seasonYear;
    const group = bySeason.get(key) ?? [];
    group.push(match);
    bySeason.set(key, group);
  }
  const seasons = [];
  const events = [];
  for (const [seasonId, matches] of bySeason) {
    const competition = competitionsById.get(matches[0]?.competitionId);
    const dates = matches.map(match => match.date).filter(isValidCalendarDate).sort();
    if (!dates.length) continue;
    seasons.push({
      id: seasonId,
      competitionId: matches[0].competitionId,
      competitionName: competition?.name ?? matches[0].competitionName,
      seasonLabel: String(matches[0].seasonYear),
      calendarType: "calendar-year",
      startDate: dates[0],
      endDate: dates[dates.length - 1],
      status: "scheduled",
      dateRangeSource: "global-fixture-scheduler"
    });
    for (const match of matches) {
      events.push({
        id: match.id,
        type: "match",
        title: competition?.shortName ?? competition?.name ?? match.competitionName,
        competitionId: match.competitionId,
        competitionName: competition?.name ?? match.competitionName,
        seasonId,
        date: match.date,
        home: match.home,
        away: match.away,
        homeName: match.homeName ?? null,
        awayName: match.awayName ?? null,
        round: match.round ?? null,
        status: match.status === "played" ? "completed" : "scheduled",
        scheduleConflict: match.scheduleConflict === true,
        scope: "global",
        source: match.dateSource ?? "game-generated",
        dateStatus: match.dateSource === "official-cbf-detailed-table" || String(match.dateSource ?? "").includes("official")
          ? "official" : "generated"
      });
    }
  }
  const fifa = getFifaWindowRecords(fifaCatalog);
  seasons.push(...fifa.seasons);
  events.push(...fifa.events);
  return createGlobalCalendar({ careerId: career.id, currentDate: career.currentDate, seasons, events });
}

export { getFifaWindowRecords };
