import { createMatchEngine } from "./match-engine.js";
const COMPETITION_ID = "italy-supercoppa-2026-27";
const INITIAL_PARTICIPANTS = Object.freeze([{ id: "inter", name: "Inter" }, { id: "lazio", name: "Lazio" }]);
export function createItalianSupercoppaSeasonEngine({ seasonYear = 2027, savedResults = [], participants = null } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const selected = seasonYear === 2027 ? INITIAL_PARTICIPANTS : participants;
  if (!Array.isArray(selected) || selected.length !== 2) throw new Error("Participantes da Supercoppa Italiana aguardam a conclusão da Serie A e da Coppa Italia da temporada anterior.");
  const normalized = selected.map(item => typeof item === "string" ? { id: item, name: item } : item);
  if (normalized.some(item => !item?.id) || normalized[0].id === normalized[1].id) throw new Error("Participantes inválidos para a Supercoppa Italiana.");
  const [home, away] = normalized;
  const match = Object.freeze({
    id: "italy-supercoppa-" + seasonYear + "-final", competitionId: COMPETITION_ID, phase: "final", round: 1, final: true,
    home: home.id, away: away.id, homeName: home.name ?? home.id, awayName: away.name ?? away.id,
    date: seasonYear === 2027 ? "2026-12-22" : seasonYear + "-12-22",
    dateSource: seasonYear === 2027 ? "official-lega-serie-a-calendar" : "manager-career-season-calendar",
    venue: seasonYear === 2027 ? "Stadio Giuseppe Meazza, Milano" : "Sede definida para a edição da carreira",
    neutralVenue: true, allowExtraTime: true, allowPenalties: true, status: "scheduled"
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
    const result = getResult(); let champion = null, runnerUp = null;
    if (result) {
      const hg = result.homeGoals + Number(result.extraTimeHomeGoals ?? 0), ag = result.awayGoals + Number(result.extraTimeAwayGoals ?? 0);
      if (hg !== ag) champion = hg > ag ? match.home : match.away;
      else if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties)) champion = result.homePenalties > result.awayPenalties ? match.home : match.away;
      runnerUp = champion ? (champion === match.home ? match.away : match.home) : null;
    }
    return { phases: [{ id: "final", name: "Final", state: champion ? "completed" : result ? "in-progress" : "scheduled", matches: getFixtures(), note: "Partida única. Empate após 90 minutos: prorrogação; persistindo o empate, pênaltis." }], champion, runnerUp, competitionComplete: Boolean(champion), finalRanking: champion ? [champion, runnerUp] : null, matchesPlayed: result ? 1 : 0, matchesTotal: 1, clubs: 2 };
  }
  return Object.freeze({ getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress, getGroups: () => [], getStandings: () => [], getTopScorers: () => [], getStatistics: () => ({ matchesPlayed: getProgress().matchesPlayed, matchesRemaining: getProgress().competitionComplete ? 0 : 1 }), getRules: () => ({ format: "single-match", neutralVenue: true, extraTimeOnDraw: true, penaltiesAfterExtraTime: true }), getNationalPlaces: () => ({ status: "not-applicable" }), getCoverage: () => seasonYear === 2027 ? "Edição oficial 2026/27: Inter x Lazio, em 22/12/2026." : "Participantes definidos pelos campeões da Serie A e da Coppa Italia da temporada anterior; se o mesmo clube vencer ambas, entra o vice-campeão da Coppa Italia." });
}
