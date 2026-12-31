import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "italy-supercoppa-2026-27";
const PARTICIPANTS = Object.freeze([
  { id: "inter", name: "Inter" },
  { id: "lazio", name: "Lazio" }
]);

export function createItalianSupercoppaSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (seasonYear !== 2027) throw new Error("O formato e os participantes das próximas edições aguardam confirmação oficial da Lega Serie A.");
  const [home, away] = PARTICIPANTS;
  const match = Object.freeze({
    id: "italy-supercoppa-2026-27-final",
    competitionId: COMPETITION_ID,
    phase: "final",
    round: 1,
    final: true,
    home: home.id,
    away: away.id,
    homeName: home.name,
    awayName: away.name,
    date: "2026-12-22",
    dateSource: "official-lega-serie-a-calendar",
    venue: "Stadio Giuseppe Meazza, Milano",
    neutralVenue: true,
    extraTimeAllowed: true,
    allowPenalties: true,
    status: "scheduled"
  });
  const resultsEngine = createMatchEngine(savedResults);
  const getResults = () => resultsEngine.getResults();
  const getResult = () => getResults().find(item => item.matchId === match.id) ?? null;
  const getFixtures = () => [{ ...match, ...(getResult() ? { ...getResult(), status: "played" } : {}) }];
  function recordMatchResult(matchId, input) {
    if (matchId !== match.id) return { ok: false, reason: "match-not-available" };
    const tied = input?.homeGoals === input?.awayGoals;
    const hasExtraTime = Number.isInteger(input?.extraTimeHomeGoals) && Number.isInteger(input?.extraTimeAwayGoals);
    const hasPenalties = Number.isInteger(input?.homePenalties) && Number.isInteger(input?.awayPenalties);
    if (tied && !hasExtraTime) return { ok: false, reason: "draw-requires-extra-time" };
    if (tied && hasExtraTime && input.extraTimeHomeGoals === input.extraTimeAwayGoals && !hasPenalties) return { ok: false, reason: "draw-after-extra-time-requires-penalties" };
    if (tied && hasExtraTime && input.extraTimeHomeGoals !== input.extraTimeAwayGoals && hasPenalties) return { ok: false, reason: "penalties-not-required" };
    if (!tied && (hasExtraTime || hasPenalties)) return { ok: false, reason: "extra-time-requires-draw" };
    if (hasPenalties && input.homePenalties === input.awayPenalties) return { ok: false, reason: "invalid-penalty-decision" };
    return resultsEngine.record(match, input);
  }
  function getProgress() {
    const result = getResult();
    let champion = null, runnerUp = null;
    if (result) {
      const homeGoals = result.homeGoals + Number(result.extraTimeHomeGoals ?? 0);
      const awayGoals = result.awayGoals + Number(result.extraTimeAwayGoals ?? 0);
      if (homeGoals !== awayGoals) champion = homeGoals > awayGoals ? match.home : match.away;
      else if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties)) champion = result.homePenalties > result.awayPenalties ? match.home : match.away;
      runnerUp = champion ? (champion === match.home ? match.away : match.home) : null;
    }
    return {
      phases: [{ id: "final", name: "Final", state: champion ? "completed" : result ? "in-progress" : "scheduled", matches: getFixtures(),
        note: "Partida única em Milão. Empate após 90 minutos: prorrogação; persistindo o empate, pênaltis." }],
      champion, runnerUp, competitionComplete: Boolean(champion),
      finalRanking: champion ? [champion, runnerUp] : null,
      matchesPlayed: result ? 1 : 0, matchesTotal: 1, clubs: 2
    };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getGroups: () => [], getStandings: () => [],
    getTopScorers: () => [], getStatistics: () => ({ matchesPlayed: getProgress().matchesPlayed, matchesRemaining: getProgress().competitionComplete ? 0 : 1 }),
    getRules: () => ({ format: "single-match", neutralVenue: true, extraTimeOnDraw: true, penaltiesAfterExtraTime: true }),
    getNationalPlaces: () => ({ status: "not-applicable" }),
    getCoverage: () => "Final única entre Inter e Lazio, em 22/12/2026, no Stadio Giuseppe Meazza."
  });
}
