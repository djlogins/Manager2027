// Simulação autônoma de temporadas consecutivas em todas as competições cadastradas.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { getClubById } from "../data/clubs.js";
import { createSeasonEngine } from "./season-engine.js";
import { simulateMatch } from "./match-simulation.js";
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function addDay(value) {
  const date = new Date(value + "T12:00:00Z"); date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  return value;
}
function normalizeResults(results = []) {
  return Array.isArray(results) ? results.filter(item => item && typeof item.matchId === "string" && Number.isInteger(item.homeGoals) && Number.isInteger(item.awayGoals)) : [];
}
function strengthValue(value) {
  const strength = typeof value === "number" ? value : Number(value?.strength);
  return Number.isFinite(strength) && strength >= 1 && strength <= 100 ? strength : 70;
}
function yearFromMatchId(matchId, fallback) {
  const match = String(matchId).match(/(?:^|\D)(20\d{2})(?:\D|$)/);
  return match ? Number(match[1]) : fallback;
}
function dateForMatch(competitionId, matchId, seasonYear) {
  return createSeasonEngine(competitionId, [], { seasonYear }).getAvailableMatches().find(match => match.id === matchId) ?? null;
}
function mergeResults(existing, incoming) {
  const byId = new Map(existing.map(item => [item.matchId, item]));
  for (const item of incoming) byId.set(item.matchId, { ...(byId.get(item.matchId) ?? {}), ...item });
  return [...byId.values()];
}
export function simulateGlobalFootball(career, {
  fromDate, toDate, competitionIds = competitionCatalog.map(item => item.id),
  getPlayers = () => [], getTeamStrength = () => 70
} = {}) {
  if (!career || typeof career.id !== "string" || !career.id || !career.clubId ||
      !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      !Array.isArray(competitionIds) || typeof getPlayers !== "function" || typeof getTeamStrength !== "function") {
    return { ok: false, reason: "invalid-global-simulation-context" };
  }
  const previousState = career.globalFootballState?.version >= 1 && career.globalFootballState.competitions
    ? clone(career.globalFootballState)
    : { version: 2, createdAt: fromDate, updatedAt: fromDate, lastProcessedDate: null, competitions: {}, seasons: {}, lastSummary: null };
  previousState.version = 2;
  previousState.competitions ??= {};
  previousState.seasons ??= {};
  const summary = { fromDate, toDate, simulatedMatches: 0, competitions: [], results: [] };
  const firstYear = Number(fromDate.slice(0, 4)), lastYear = Number(toDate.slice(0, 4));
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index);
  const selectedCompetitionResults = [];
  for (const competitionId of [...new Set(competitionIds)]) {
    const competition = competitionCatalog.find(item => item.id === competitionId);
    if (!competition) continue;
    const savedCompetition = previousState.competitions[competitionId] ?? {};
    let storedResults = normalizeResults(savedCompetition.results);
    if (competitionId === "copa-verde-2027") {
      storedResults = mergeResults(
        mergeResults(storedResults, normalizeResults(previousState.competitions["copa-norte-2027"]?.results)),
        normalizeResults(previousState.competitions["copa-centro-oeste-2027"]?.results)
      );
    }
    const metadataById = new Map(storedResults.map(result => [result.matchId, {
      competitionId, seasonYear: Number(result.seasonYear) || yearFromMatchId(result.matchId, firstYear),
      date: result.date ?? null, home: result.home ?? null, away: result.away ?? null,
      source: result.source ?? "global-ai"
    }]));
    if (competitionId === career.competitionId) {
      for (const result of normalizeResults(career.matchResults)) {
        const year = yearFromMatchId(result.matchId, Number(career.currentDate?.slice(0, 4)) || firstYear);
        const match = dateForMatch(competitionId, result.matchId, year);
        metadataById.set(result.matchId, {
          competitionId, seasonYear: year, date: match?.date ?? result.date ?? null,
          home: match?.home ?? result.home ?? null, away: match?.away ?? result.away ?? null,
          source: "career-result"
        });
        storedResults = mergeResults(storedResults, [result]);
      }
    }
    for (const seasonYear of years) {
      if (seasonYear < 2027 || seasonYear > 2100) continue;
      const engine = createSeasonEngine(competitionId, storedResults, { seasonYear });
      const yearStart = `${seasonYear}-01-01`, yearEnd = `${seasonYear}-12-31`;
      const rangeStart = fromDate > yearStart ? fromDate : yearStart;
      const rangeEnd = toDate < yearEnd ? toDate : yearEnd;
      if (rangeStart <= rangeEnd) {
        let cursor = rangeStart;
        while (cursor <= rangeEnd) {
          const dueMatches = engine.getAvailableMatches().filter(match => match.date === cursor && match.status !== "played")
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
          for (const match of dueMatches) {
            const dismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
            if (!dismissed && (match.home === career.clubId || match.away === career.clubId)) continue;
            const homeStrength = strengthValue(getTeamStrength(match.home));
            const awayStrength = strengthValue(getTeamStrength(match.away));
            const simulated = simulateMatch({
              match, homeName: getClubById(match.home)?.name ?? match.home,
              awayName: getClubById(match.away)?.name ?? match.away,
              homeStrength, awayStrength,
              teamStrengths: { home: { clubId: match.home, strength: homeStrength }, away: { clubId: match.away, strength: awayStrength } },
              homePlayers: getPlayers(match.home) ?? [], awayPlayers: getPlayers(match.away) ?? [],
              seed: career.id + ":" + competitionId + ":" + match.id + ":global-v2"
            });
            if (!simulated.ok) return { ok: false, reason: "global-match-simulation-failed", matchId: match.id };
            const recorded = engine.recordMatchResult(match.id, simulated);
            if (!recorded.ok) return { ok: false, reason: recorded.reason ?? "global-match-record-failed", matchId: match.id };
            metadataById.set(match.id, { competitionId, seasonYear, date: match.date, home: match.home, away: match.away, source: "global-ai" });
            summary.simulatedMatches++;
            summary.results.push({ matchId: match.id, competitionId, seasonYear, date: match.date, home: match.home, away: match.away, homeGoals: simulated.homeGoals, awayGoals: simulated.awayGoals });
          }
          cursor = addDay(cursor);
        }
      }
      const allResults = engine.getResults().map(result => ({
        ...result, ...(metadataById.get(result.matchId) ?? {
          competitionId, seasonYear: yearFromMatchId(result.matchId, seasonYear), source: "career-result"
        })
      }));
      storedResults = allResults;
      const seasonResults = allResults.filter(result => Number(result.seasonYear) === seasonYear);
      const progress = engine.getProgress();
      const standings = engine.getGroups().map(group => ({ groupId: group.id, name: group.name, rows: engine.getStandings(group.id) }));
      previousState.seasons[String(seasonYear)] ??= { seasonYear, competitions: {} };
      previousState.seasons[String(seasonYear)].competitions[competitionId] = {
        competitionId, seasonYear, matchesWithResults: seasonResults.length, standings,
        champion: progress.champion ?? null, relegated: progress.relegated ?? null,
        finalRanking: progress.finalRanking ?? null, competitionComplete: progress.competitionComplete === true,
        updatedAt: rangeStart <= rangeEnd ? rangeEnd : null
      };
      if (competitionId === career.competitionId && seasonYear === lastYear) {
        selectedCompetitionResults.splice(0, selectedCompetitionResults.length,
          ...seasonResults.map(({ competitionId: _c, seasonYear: _y, date: _d, home: _h, away: _a, source: _s, ...result }) => result));
      }
    }
    previousState.competitions[competitionId] = { ...savedCompetition, results: storedResults };
    summary.competitions.push({
      competitionId, matchesSimulated: summary.results.filter(result => result.competitionId === competitionId).length,
      matchesWithResults: storedResults.length
    });
  }
  previousState.updatedAt = toDate;
  previousState.lastProcessedDate = !previousState.lastProcessedDate || toDate > previousState.lastProcessedDate ? toDate : previousState.lastProcessedDate;
  previousState.lastSummary = { fromDate, toDate, simulatedMatches: summary.simulatedMatches, competitions: summary.competitions, results: summary.results.slice(-40) };
  return {
    ok: true,
    career: {
      ...career, globalFootballState: previousState,
      ...(competitionIds.includes(career.competitionId) ? { matchResults: selectedCompetitionResults } : {}),
      season: lastYear, updatedAt: new Date().toISOString()
    },
    summary
  };
}
