// Calendário único: concilia partidas de todas as competições da carreira.
// Datas oficiais e partidas já disputadas são preservadas; jogos gerados são ajustados
// para evitar duas partidas do mesmo clube no mesmo dia e garantir descanso mínimo.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { createSeasonEngine } from "./season-engine.js";
import { getBrazilianSeasonParticipants } from "./national-season-transition.js";
import { getItalianSeasonParticipants, getItalianSupercoppaParticipants } from "./italian-season-transition.js";
import { getSpanishSeasonParticipants, getSpanishSupercopaParticipants, getSpanishCopaDelReyParticipants } from "./spanish-season-transition.js";
import { getPortugalPlayoffParticipants, getPortugalSeasonParticipants } from "./portugal-season-transition.js";
import { getSupercopaParticipants } from "./supercopa-do-brasil-engine.js";
import { getRecopaParticipants } from "./recopa-sul-americana-engine.js";
import { getChilePlayoffSetup } from "./chile-qualification.js";
import { getClubsForCompetition } from "../data/clubs.js";

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function addDays(value, days) {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function difference(a, b) {
  return Math.abs(Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000));
}
function weekday(value) {
  return new Date(value + "T12:00:00Z").getUTCDay();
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
function isExactOfficialDate(match) {
  const source = String(match.dateSource ?? "").toLowerCase();
  return source.includes("official") && !source.includes("base") && !source.includes("window");
}
function isFinal(match, competition) {
  if (match.final === true) return true;
  const label = [match.phase, match.roundName, match.name].filter(Boolean).join(" ").toLowerCase();
  const isSemiOrQuarter = /semi.?final|quarter.?final|third.?place/.test(label);
  const hasFinalLabel = /(^|[^a-z])final([^a-z]|$)/.test(label);
  return (!isSemiOrQuarter && hasFinalLabel) ||
    (String(competition?.id ?? "").toLowerCase().includes("copa-do-brasil") && Number(match.round) === 9);
}
function isMidweekCompetition(competition) {
  const id = String(competition?.id ?? "").toLowerCase();
  const tier = String(competition?.tier ?? "").toLowerCase();
  return id.includes("copa-do-brasil") || id.includes("germany-dfb-pokal") ||
    Boolean(competition?.confederation) ||
    /international|continental|champions.?league|libertadores|sul-americana/i.test(tier + " " + String(competition?.name ?? ""));
}
function preferredCandidates(baseDate, match, competition) {
  const dates = Array.from({ length: 61 }, (_, index) => addDays(baseDate, index));
  if (isFinal(match, competition)) return dates.filter(date => [0, 6].includes(weekday(date)));
  if (isMidweekCompetition(competition)) {
    const midweek = dates.filter(date => [2, 3, 4].includes(weekday(date)));
    if (String(competition?.id ?? "").includes("germany-dfb-pokal") && midweek.includes(baseDate)) {
      return [baseDate, ...midweek.filter(date => date !== baseDate)];
    }
    return midweek.sort((a, b) => {
      const priority = value => weekday(value) === 3 ? 0 : 1;
      return priority(a) - priority(b) || a.localeCompare(b);
    });
  }
  return dates;
}
function hasRest(clubId, date, occupied, minRestDays) {
  return (occupied.get(clubId) ?? []).every(existing => difference(existing, date) >= minRestDays);
}
function reserve(match, date, occupied) {
  for (const clubId of [match.home, match.away]) {
    if (!clubId) continue;
    const dates = occupied.get(clubId) ?? [];
    dates.push(date);
    occupied.set(clubId, dates);
  }
}
const scheduleCache = new Map();

function getScheduleFingerprint(career, catalog, futureSeasonYears, minRestDays) {
  const state = career.globalFootballState ?? {};
  const resultSignature = results => (Array.isArray(results) ? results : []).map(result => [
    result.matchId, result.homeGoals, result.awayGoals, result.homePenalties, result.awayPenalties,
    result.extraTimeHomeGoals, result.extraTimeAwayGoals, result.date, result.home, result.away
  ]);
  const competitionResults = Object.entries(state.competitions ?? {})
    .map(([id, item]) => [id, resultSignature(item?.results)])
    .sort((a, b) => a[0].localeCompare(b[0]));
  const seasonProgress = Object.entries(state.seasons ?? {})
    .map(([year, season]) => [year, Object.entries(season?.competitions ?? {})
      .map(([id, item]) => {
        const progress = item?.progressSnapshot ?? {};
        return [id, item?.updatedAt, item?.matchesWithResults, item?.champion, item?.finalRanking,
          item?.promoted, item?.relegated, item?.qualifiedForNextSeason, progress.champion,
          progress.finalRanking, progress.promoted, progress.relegated, progress.qualifiedForNextSeason,
          progress.qualifiedFor2028D, progress.libertadoresPhase3Losers, progress.libertadoresThirds,
          progress.competitionComplete];
      })
      .sort((a, b) => a[0].localeCompare(b[0]))])
    .sort((a, b) => a[0].localeCompare(b[0]));
  return JSON.stringify([
    career.id, career.currentDate, career.competitionId, resultSignature(career.matchResults),
    competitionResults, seasonProgress, state.seasonParticipants ?? {}, state.fixtureSchedule ?? {}, futureSeasonYears, minRestDays
  ]);
}
function groupKey(match) {
  return [match.competitionId, match.seasonYear, match.phase ?? "", match.round ?? "", match.date ?? ""].join("|");
}

export function buildGlobalFixtureSchedule(career, {
  catalog = competitionCatalog,
  seasonEngineFactory = createSeasonEngine,
  futureSeasonYears = 1,
  minRestDays = 3
} = {}) {
  if (!validDate(career.currentDate) ||
      !Array.isArray(catalog) || typeof seasonEngineFactory !== "function") {
    return { fixtures: [], scheduleByMatchId: {}, conflicts: [] };
  }
  const firstYear = Math.max(2027, Number(career.currentDate.slice(0, 4)));
  const lastYear = Math.min(2100, firstYear + Math.max(0, Number(futureSeasonYears) || 0));
  const savedSchedule = career.globalFootballState?.fixtureSchedule ?? {};
  const cacheKey = getScheduleFingerprint(career, catalog, futureSeasonYears, minRestDays);
  const cached = scheduleCache.get(career.id);
  if (cached && cached.key === cacheKey && cached.catalog === catalog && cached.factory === seasonEngineFactory) return cached.result;
  const participantsByYear = new Map();
  const all = [];
  for (const competition of catalog) {
    if (!competition?.id) continue;
    const saved = career.globalFootballState?.competitions?.[competition.id]?.results ?? [];
    const selected = career.competitionId === competition.id ? career.matchResults ?? [] : [];
    const regional = competition.id === "copa-verde-2027" ? [
      career.globalFootballState?.competitions?.["copa-norte-2027"]?.results ?? [],
      career.globalFootballState?.competitions?.["copa-centro-oeste-2027"]?.results ?? []
    ] : [];
    const results = mergeResults(saved, selected, ...regional);
    const resultIds = new Set(results.map(item => item.matchId));
    for (let seasonYear = firstYear; seasonYear <= lastYear; seasonYear++) {
      let engine;
      try {
        if (!participantsByYear.has(seasonYear)) {
          const baseParticipants = getBrazilianSeasonParticipants(career.globalFootballState, seasonYear);
          const italianParticipants = getItalianSeasonParticipants(career.globalFootballState, seasonYear);
          const italianSupercoppa = getItalianSupercoppaParticipants(career.globalFootballState, seasonYear);
          const spanish = getSpanishSeasonParticipants(career.globalFootballState, seasonYear);
          const spanishSupercopa = getSpanishSupercopaParticipants(career.globalFootballState, seasonYear);
          const spanishCopa = getSpanishCopaDelReyParticipants(career.globalFootballState, seasonYear);
          const portugal = getPortugalSeasonParticipants(career.globalFootballState, seasonYear);
          const portugalPlayoffs = getPortugalPlayoffParticipants(career.globalFootballState, seasonYear, competition.id);
          const seasonParticipants = { ...(baseParticipants ?? {}), ...(portugal ?? {}), ...(portugalPlayoffs ?? {}), ...(italianParticipants ? { italySerieB: italianParticipants.serieB, ...(italianParticipants.serieC ? { italySerieC: italianParticipants.serieC } : {}) } : {}), ...(italianSupercoppa ? { italySupercoppa: italianSupercoppa } : {}), ...(spanish ? { spainLaLiga: spanish.spainLaLiga, spainSegunda: spanish.spainSegunda, spainPrimeraFederacion: spanish.spainPrimeraFederacion } : {}), ...(spanishSupercopa ? { spainSupercoppa: spanishSupercopa } : {}), ...(spanishCopa ? { spainCopaDelRey: spanishCopa } : {}) };
          if (competition.id === "supercopa-do-brasil-2027") {
            const qualified = getSupercopaParticipants(career.globalFootballState, seasonYear);
            if (qualified) seasonParticipants.supercopa = qualified;
          }
          if (competition.id === "recopa-sul-americana-2027") {
            const qualified = getRecopaParticipants(career.globalFootballState, seasonYear);
            if (qualified) seasonParticipants.recopa = qualified;
          }
          const comps = career.globalFootballState?.seasons?.[String(seasonYear)]?.competitions ?? {};
          const libertadoresProgress = comps["libertadores-2027"]?.progressSnapshot;
          seasonParticipants.libertadoresPhase3Losers = libertadoresProgress?.libertadoresPhase3Losers ?? [];
          seasonParticipants.libertadoresThirds = libertadoresProgress?.libertadoresThirds ?? [];
          const chileSetup = getChilePlayoffSetup({
            leagueProgress: comps["chile-primera-2027"]?.progressSnapshot,
            copaLigaProgress: comps["copa-de-la-liga-chile-2027"]?.progressSnapshot,
            copaChileProgress: comps["copa-chile-2027"]?.progressSnapshot,
            teams: getClubsForCompetition("chile-primera-2027")
          });
          if (chileSetup.status === "playoff-required") seasonParticipants.chile4Playoff = chileSetup.participants;
          const previousSeason = career.globalFootballState?.seasons?.[String(seasonYear - 1)];
          const conmebolAllocation = previousSeason?.conmebolAllocationNextSeason ?? previousSeason?.conmebolAllocation2028;
          if (conmebolAllocation?.competitions) seasonParticipants.conmebol = {
            libertadores: conmebolAllocation.competitions.libertadores ?? [],
            sudamericana: conmebolAllocation.competitions.sudamericana ?? [],
            complete: conmebolAllocation.complete,
            missing: conmebolAllocation.missing ?? []
          };
          participantsByYear.set(seasonYear, seasonParticipants);
        }
        const participants = participantsByYear.get(seasonYear);
        engine = seasonEngineFactory(competition.id, results, { seasonYear, participants });
      } catch {
        continue;
      }
      for (const match of engine?.getAvailableMatches?.() ?? []) {
        if (!match || !validDate(match.date) || !match.home || !match.away) continue;
        const storedDate = savedSchedule[match.id];
        const hasResult = resultIds.has(match.id);
        all.push({
          ...match,
          competitionId: competition.id,
          competitionName: competition.name ?? competition.shortName ?? competition.id,
          seasonYear,
          status: hasResult ? "played" : match.status,
          _baseDate: match.date,
          _storedDate: validDate(storedDate) ? storedDate : null,
          _fixed: hasResult || isExactOfficialDate(match),
          _preferredStoredDate: validDate(storedDate) ? storedDate : null,
          _competition: competition
        });
      }
    }
  }

  const occupied = new Map();
  const scheduledById = new Map();
  const conflicts = [];
  const fixed = all.filter(match => match._fixed).sort((a, b) =>
    String(a._storedDate ?? a.date).localeCompare(String(b._storedDate ?? b.date)) ||
    String(a.id).localeCompare(String(b.id))
  );
  for (const match of fixed) {
    const date = isExactOfficialDate(match) ? match.date : match._storedDate ?? match.date;
    const fixedConflict = [match.home, match.away].some(clubId => (occupied.get(clubId) ?? []).some(existing => difference(existing, date) < minRestDays));
    if (fixedConflict) conflicts.push({ competitionId: match.competitionId, matchId: match.id, date, reason: "fixed-date-rest-conflict" });
    scheduledById.set(match.id, {
      ...match,
      date,
      scheduleConflict: fixedConflict,
      dateSource: !isExactOfficialDate(match) && match._storedDate && match._storedDate !== match._baseDate
        ? "manager-global-schedule" : match.dateSource
    });
    reserve(match, date, occupied);
  }

  const pending = all.filter(match => !match._fixed);
  const groups = new Map();
  for (const match of pending) {
    const key = groupKey(match);
    const list = groups.get(key) ?? [];
    list.push(match);
    groups.set(key, list);
  }
  const orderedGroups = [...groups.values()].sort((a, b) =>
    a[0]._baseDate.localeCompare(b[0]._baseDate) ||
    String(a[0].competitionId).localeCompare(String(b[0].competitionId)) ||
    String(a[0].phase ?? "").localeCompare(String(b[0].phase ?? "")) ||
    Number(a[0].round ?? 0) - Number(b[0].round ?? 0)
  );

  for (const group of orderedGroups) {
    const baseDate = group[0]._preferredStoredDate ?? group[0]._baseDate;
    const competition = group[0]._competition;
    const candidates = preferredCandidates(baseDate, group[0], competition);
    const usedClubs = new Set();
    const duplicateInsideGroup = group.some(match => {
      if (usedClubs.has(match.home) || usedClubs.has(match.away)) return true;
      usedClubs.add(match.home);
      usedClubs.add(match.away);
      return false;
    });
    const canScheduleAt = (candidate, restDays) => group.every(match =>
      hasRest(match.home, candidate, occupied, restDays) &&
      hasRest(match.away, candidate, occupied, restDays)
    );
    let chosen = null;
    if (!duplicateInsideGroup) {
      const preferredRestDays = Math.max(minRestDays, 4);
      chosen = candidates.find(candidate => canScheduleAt(candidate, preferredRestDays)) ?? null;
      if (!chosen) chosen = candidates.find(candidate => canScheduleAt(candidate, minRestDays)) ?? null;
    }
    const scheduleConflict = !chosen;
    if (!chosen) {
      chosen = baseDate;
      conflicts.push({ competitionId: group[0].competitionId, matchIds: group.map(match => match.id), date: chosen, reason: "no-date-with-required-rest" });
    }
    for (const match of group) {
      const moved = chosen !== match._baseDate;
      scheduledById.set(match.id, {
        ...match,
        date: chosen,
        originalDate: moved ? match._baseDate : undefined,
        dateSource: moved ? "manager-global-schedule" : match.dateSource,
        scheduleConflict
      });
      reserve(match, chosen, occupied);
    }
  }

  const fixtures = [...scheduledById.values()].map(match => {
    const { _baseDate, _storedDate, _preferredStoredDate, _fixed, _competition, ...clean } = match;
    return clean;
  }).sort((a, b) =>
    a.date.localeCompare(b.date) ||
    String(a.competitionName).localeCompare(String(b.competitionName), "pt-BR") ||
    String(a.id).localeCompare(String(b.id))
  );
  const scheduleByMatchId = Object.fromEntries(fixtures.map(match => [match.id, match.date]));
  const result = { fixtures, scheduleByMatchId, conflicts };
  scheduleCache.set(career.id, { key: cacheKey, catalog, factory: seasonEngineFactory, result });
  if (scheduleCache.size > 5) scheduleCache.delete(scheduleCache.keys().next().value);
  return result;
}
