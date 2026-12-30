import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "supercopa-do-brasil-2027";
const OFFICIAL_2027 = Object.freeze([
  { id: "flamengo", name: "Flamengo" },
  { id: "palmeiras", name: "Palmeiras" }
]);

export function getSupercopaParticipants(globalFootballState, seasonYear) {
  if (seasonYear === 2027) return OFFICIAL_2027.map(club => ({ ...club }));
  if (!Number.isInteger(seasonYear) || seasonYear < 2028 || seasonYear > 2100) return null;
  const previous = globalFootballState?.seasons?.[String(seasonYear - 1)]?.competitions ?? {};
  const league = previous["brasileirao-serie-a-2027"];
  const cup = previous["copa-do-brasil-2027"];
  if (league?.competitionComplete !== true || !Array.isArray(league.finalRanking) ||
      cup?.competitionComplete !== true || !Array.isArray(cup.finalRanking)) return null;
  const leagueChampion = league.finalRanking[0];
  const cupChampion = cup.finalRanking[0];
  const qualifiedLeagueClub = leagueChampion === cupChampion ? league.finalRanking[1] : leagueChampion;
  if (!qualifiedLeagueClub || !cupChampion || qualifiedLeagueClub === cupChampion) return null;
  return [qualifiedLeagueClub, cupChampion];
}

function normalizeParticipants(value) {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const clubs = value.map(item => typeof item === "string" ? { id: item, name: item } : item);
  if (clubs.some(club => !club?.id) || clubs[0].id === clubs[1].id) return null;
  return clubs;
}

export function createSupercopaSeasonEngine({ seasonYear = 2027, savedResults = [], participants = null } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const clubs = seasonYear === 2027 ? OFFICIAL_2027 : normalizeParticipants(participants);
  if (!clubs) throw new Error("A Supercopa aguarda a conclusão do Brasileirão e da Copa do Brasil da temporada anterior.");
  const names = new Map(clubs.map(club => [club.id, club.name ?? club.id]));
  const match = Object.freeze({
    id: `supercopa-do-brasil-${seasonYear}-final`,
    competitionId: COMPETITION_ID,
    phase: "final",
    round: 1,
    final: true,
    home: clubs[0].id,
    away: clubs[1].id,
    homeName: names.get(clubs[0].id),
    awayName: names.get(clubs[1].id),
    date: `${seasonYear}-01-24`,
    dateSource: seasonYear === 2027 ? "official-cbf-calendar" : "manager-generated-calendar",
    venue: seasonYear === 2027 ? "Arena Elo Mané Garrincha" : "Campo neutro",
    neutralVenue: true,
    allowPenalties: true,
    status: "scheduled"
  });
  const resultsEngine = createMatchEngine(savedResults);
  const getResults = () => resultsEngine.getResults();
  const getResult = () => getResults().find(item => item.matchId === match.id) ?? null;
  const getFixtures = () => [{ ...match, ...(getResult() ? { ...getResult(), status: "played" } : {}) }];
  function recordMatchResult(matchId, input) {
    if (matchId !== match.id) return { ok: false, reason: "match-not-available" };
    const hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
    if (input?.homeGoals === input?.awayGoals && !hasPenalties) return { ok: false, reason: "draw-requires-penalties" };
    if (input?.homeGoals !== input?.awayGoals && hasPenalties) return { ok: false, reason: "penalties-require-draw" };
    if (hasPenalties && Number(input.homePenalties) === Number(input.awayPenalties)) return { ok: false, reason: "invalid-penalty-decision" };
    return resultsEngine.record(match, input);
  }
  function getProgress() {
    const result = getResult();
    let champion = null, runnerUp = null;
    if (result) {
      if (result.homeGoals !== result.awayGoals) {
        champion = result.homeGoals > result.awayGoals ? match.home : match.away;
      } else {
        champion = result.homePenalties > result.awayPenalties ? match.home : match.away;
      }
      runnerUp = champion === match.home ? match.away : match.home;
    }
    return {
      phases: [{ id: "final", name: "Final", state: result ? "completed" : "scheduled", matches: getFixtures(),
        note: "Partida única em campo neutro; empate decidido nos pênaltis." }],
      champion, runnerUp, competitionComplete: Boolean(champion),
      finalRanking: champion ? [champion, runnerUp] : null,
      matchesPlayed: result ? 1 : 0, matchesTotal: 1, clubs: 2
    };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getGroups: () => [], getStandings: () => [],
    getTopScorers: () => [], getStatistics: () => ({ matchesPlayed: getProgress().matchesPlayed, matchesRemaining: getProgress().competitionComplete ? 0 : 1 }),
    getRules: () => ({ format: "single-match", neutralVenue: true, penaltiesOnDraw: true }),
    getNationalPlaces: () => ({ status: "not-applicable" }),
    getCoverage: () => "Final única da Supercopa do Brasil."
  });
}
