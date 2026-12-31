// Utilitários da agenda pessoal em uma carreira com várias competições.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { createSeasonEngine } from "./season-engine.js";
import { buildGlobalFixtureSchedule } from "./global-fixture-scheduler.js";

function mergeMatchResults(...collections) {
  const byId = new Map();
  for (const collection of collections) {
    for (const result of Array.isArray(collection) ? collection : []) {
      if (!result || typeof result.matchId !== "string") continue;
      byId.set(result.matchId, { ...(byId.get(result.matchId) ?? {}), ...result });
    }
  }
  return [...byId.values()];
}

export function getCareerCompetitionResults(career, competitionId) {
  if (!career || typeof competitionId !== "string" || !competitionId) return [];
  const globalResults = career.globalFootballState?.competitions?.[competitionId]?.results ?? [];
  const selectedResults = career.competitionId === competitionId ? career.matchResults ?? [] : [];
  const regionalResults = competitionId === "copa-verde-2027" ? [
    career.globalFootballState?.competitions?.["copa-norte-2027"]?.results ?? [],
    career.globalFootballState?.competitions?.["copa-centro-oeste-2027"]?.results ?? []
  ] : [];
  return mergeMatchResults(globalResults, selectedResults, ...regionalResults);
}

export function getCareerCompetitionFixtures(career, {
  catalog = competitionCatalog,
  seasonEngineFactory = createSeasonEngine,
  futureSeasonYears = 1
} = {}) {
  if (!career?.clubId || !/^\d{4}-\d{2}-\d{2}$/.test(career.currentDate ?? "")) return [];
  const schedule = buildGlobalFixtureSchedule(career, { catalog, seasonEngineFactory, futureSeasonYears });
  const names = new Map((Array.isArray(catalog) ? catalog : []).map(item => [item.id, item]));
  return schedule.fixtures
    .filter(match => match.home === career.clubId || match.away === career.clubId)
    .map(match => ({
      ...match,
      competitionName: names.get(match.competitionId)?.name ?? match.competitionName ?? match.competitionId,
      competitionShortName: names.get(match.competitionId)?.shortName ?? names.get(match.competitionId)?.name ?? match.competitionId
    }));
}

export function getTransferWindowForDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  if (month === 1 && day >= 1 && day <= 31) {
    return { id: "january", label: "Janela de janeiro", startDate: value.slice(0, 4) + "-01-01", endDate: value.slice(0, 4) + "-01-31" };
  }
  if ((month === 7 && day >= 1 && day <= 31) || (month === 8 && day >= 1 && day <= 31)) {
    return { id: "mid-year", label: "Janela do meio do ano", startDate: value.slice(0, 4) + "-07-01", endDate: value.slice(0, 4) + "-08-31" };
  }
  return null;
}

export function getCareerStartDate(competition, club = null) {
  const season = Number(competition?.season) || Number(String(competition?.startDate ?? "").slice(0, 4)) || 2027;
  const brazilianStates = new Set(["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"]);
  const state = String(club?.state ?? "").toUpperCase();
  const isBrazilianClub = club?.countryId === "brazil" || club?.country === "Brazil" ||
    brazilianStates.has(state) || competition?.countryId === "brazil";
  const isArgentineClub = club?.countryId === "argentina" || club?.country === "Argentina" || competition?.countryId === "argentina" || competition?.country === "Argentina";
  const isBolivianClub = club?.countryId === "bolivia" || club?.country === "Bolívia" || competition?.countryId === "bolivia" || competition?.country === "Bolívia";
  const isChileanClub = club?.countryId === "chile" || club?.country === "Chile" || competition?.countryId === "chile" || competition?.country === "Chile";
  if (competition?.calendarType === "split-year") return String(season - 1) + "-07-01";
  if (isBrazilianClub || isArgentineClub || isBolivianClub || isChileanClub) return String(season) + "-01-01";
  return competition?.startDate ?? String(season) + "-01-01";
}

export function getCareerMatchSeasonYear(career, match, catalog = competitionCatalog) {
  const explicitSeason = Number(match?.seasonYear);
  if (Number.isInteger(explicitSeason) && explicitSeason >= 2027) return explicitSeason;
  const competitionId = match?.competitionId ?? career?.competitionId;
  const competition = (Array.isArray(catalog) ? catalog : []).find(item => item.id === competitionId);
  if (competition?.calendarType === "split-year") {
    const competitionSeason = Number(competition.season);
    if (Number.isInteger(competitionSeason) && competitionSeason >= 2027) return competitionSeason;
  }
  const matchYear = Number(String(match?.date ?? "").slice(0, 4));
  if (Number.isInteger(matchYear) && matchYear >= 2027) return matchYear;
  const storedSeason = Number(career?.season);
  return Number.isInteger(storedSeason) && storedSeason >= 2027 ? storedSeason : 2027;
}

export function buildCalendarMonth(year, month, events = [], { transferWindow = true } = {}) {
  const numericYear = Number(year), numericMonth = Number(month);
  if (!Number.isInteger(numericYear) || numericYear < 1 || numericYear > 9999 ||
      !Number.isInteger(numericMonth) || numericMonth < 1 || numericMonth > 12) {
    throw new TypeError("Informe um ano e mês válidos para montar o calendário.");
  }
  const first = new Date(Date.UTC(numericYear, numericMonth - 1, 1));
  const daysInMonth = new Date(Date.UTC(numericYear, numericMonth, 0)).getUTCDate();
  const mondayOffset = (first.getUTCDay() + 6) % 7;
  const byDate = new Map();
  for (const event of Array.isArray(events) ? events : []) {
    if (!event || typeof event.date !== "string") continue;
    const list = byDate.get(event.date) ?? [];
    list.push(event);
    byDate.set(event.date, list);
  }
  const cells = [];
  for (let index = 0; index < mondayOffset; index++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const date = [String(numericYear).padStart(4, "0"), String(numericMonth).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
    cells.push({
      date,
      day,
      events: (byDate.get(date) ?? []).slice(),
      transferWindow: transferWindow ? getTransferWindowForDate(date) : null
    });
  }
  while (cells.length % 7) cells.push(null);
  return {
    year: numericYear,
    month: numericMonth,
    weekdays: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    weeks: Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7))
  };
}
