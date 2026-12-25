import { createSeasonEngine } from "./season-engine.js";
import { createLiveMatchResult } from "./match-live-result.js";
import { applyMatchFatigue } from "./player-development.js";
import { processMatchDiscipline } from "./player-discipline.js";

export function finalizeLiveMatch({ career, match, state, storage, playerMarketState, now = new Date().toISOString() }) {
  if (!career) return { ok: false, reason: "career-not-found" };
  if (!match?.id) return { ok: false, reason: "match-not-found" };
  if (state?.status !== "finished") return { ok: false, reason: "match-not-finished" };
  const previous = [
    ...(career.globalFootballState?.competitions?.[match.competitionId ?? career.competitionId]?.results ?? []),
    ...(career.competitionId === (match.competitionId ?? career.competitionId) ? career.matchResults ?? [] : [])
  ].find(item => item.matchId === match.id);
  if (previous) return { ok: true, alreadyRecorded: true, career, match, result: previous };
  const input = createLiveMatchResult(state);
  if (!input) return { ok: false, reason: "invalid-live-result" };
  const competitionId = match.competitionId ?? career.competitionId;
  const seasonYear = Number(match.seasonYear ?? String(match.date ?? career.currentDate ?? "").slice(0, 4)) || Number(career.season) || 2027;
  const savedCompetitionResults = career.globalFootballState?.competitions?.[competitionId]?.results ?? [];
  const selectedCompetitionResults = career.competitionId === competitionId ? career.matchResults ?? [] : [];
  const mergedResults = [...new Map([...savedCompetitionResults, ...selectedCompetitionResults].filter(item => item?.matchId).map(item => [item.matchId, item])).values()];
  const season = createSeasonEngine(competitionId, mergedResults, { seasonYear });
  const availableMatch = season.getAvailableMatches().find(item => item.id === match.id);
  if (!availableMatch || availableMatch.status === "played") return { ok: false, reason: "match-not-found" };
  const recorded = season.recordMatchResult(match.id, input);
  if (!recorded.ok) return { ok: false, reason: recorded.reason };
  const careerWithSnapshot = { ...career, ...(playerMarketState ? { playerMarketState } : {}) };
  const fatiguedCareer = applyMatchFatigue(careerWithSnapshot, input.simulation?.playerRatings ?? [], match.id, now);
  const disciplinedCareer = processMatchDiscipline(fatiguedCareer, availableMatch, recorded.result);
  const previousState = disciplinedCareer.globalFootballState ?? {};
  const previousCompetitions = previousState.competitions ?? {};
  const previousCompetition = previousCompetitions[competitionId] ?? {};
  const updatedCareer = {
    ...disciplinedCareer,
    globalFootballState: {
      ...previousState,
      competitions: {
        ...previousCompetitions,
        [competitionId]: { ...previousCompetition, results: recorded.results }
      }
    },
    ...(competitionId === career.competitionId ? { matchResults: recorded.results } : {}),
    lastMatchReport: { matchId: match.id, date: match.date, home: match.home, away: match.away, homeGoals: recorded.result.homeGoals, awayGoals: recorded.result.awayGoals, simulation: recorded.result.simulation },
    updatedAt: now
  };
  const persisted = storage?.save?.(updatedCareer);
  if (!persisted?.ok) return { ok: false, reason: "storage-unavailable" };
  return { ok: true, alreadyRecorded: false, career: persisted.career, match: availableMatch, result: recorded.result };
}
