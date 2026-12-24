// Simulação autônoma dos jogos das competições cadastradas em cada carreira.
// O clube do treinador permanece reservado para partidas jogadas ou simuladas pelo próprio usuário.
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
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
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

export function simulateGlobalFootball(career, {
  fromDate,
  toDate,
  competitionIds = competitionCatalog.map(item => item.id),
  getPlayers = () => [],
  getTeamStrength = () => 70
} = {}) {
  if (!career || typeof career.id !== "string" || !career.id || !career.clubId ||
      !validDate(fromDate) || !validDate(toDate) || toDate < fromDate ||
      !Array.isArray(competitionIds) || typeof getPlayers !== "function" || typeof getTeamStrength !== "function") {
    return { ok: false, reason: "invalid-global-simulation-context" };
  }

  const previousState = career.globalFootballState?.version === 1 && career.globalFootballState.competitions
    ? clone(career.globalFootballState)
    : { version: 1, createdAt: fromDate, updatedAt: fromDate, lastProcessedDate: null, competitions: {}, lastSummary: null };
  const summary = { fromDate, toDate, simulatedMatches: 0, competitions: [], results: [] };
  const selectedCompetitionResults = Array.isArray(career.matchResults) ? [...career.matchResults] : [];

  for (const competitionId of [...new Set(competitionIds)]) {
    const competition = competitionCatalog.find(item => item.id === competitionId);
    if (!competition) continue;

    const savedCompetition = previousState.competitions[competitionId] ?? {};
    const storedResults = normalizeResults(savedCompetition.results);
    const initialById = new Map(storedResults.map(result => [result.matchId, result]));
    if (competitionId === career.competitionId) {
      for (const result of normalizeResults(selectedCompetitionResults)) {
        initialById.set(result.matchId, { ...(initialById.get(result.matchId) ?? {}), ...result });
      }
    }

    const engine = createSeasonEngine(competitionId, [...initialById.values()]);
    const metadataById = new Map();
    for (const result of initialById.values()) {
      metadataById.set(result.matchId, {
        competitionId,
        source: result.source ?? (competitionId === career.competitionId && selectedCompetitionResults.some(item => item.matchId === result.matchId) ? "career-result" : "global-ai")
      });
    }

    let cursor = fromDate;
    while (cursor <= toDate) {
      const dueMatches = engine.getAvailableMatches()
        .filter(match => match.date === cursor && match.status !== "played")
        .sort((a, b) => String(a.id).localeCompare(String(b.id)));

      for (const match of dueMatches) {
        // O treinador nunca perde o controle de uma partida do próprio clube.
        const managerIsDismissed = career.managerJourney?.dismissed === true || career.managerMorale?.dismissed === true;
        if (!managerIsDismissed && (match.home === career.clubId || match.away === career.clubId)) continue;

        const homePlayers = getPlayers(match.home) ?? [];
        const awayPlayers = getPlayers(match.away) ?? [];
        const homeStrength = strengthValue(getTeamStrength(match.home));
        const awayStrength = strengthValue(getTeamStrength(match.away));
        const homeClub = getClubById(match.home);
        const awayClub = getClubById(match.away);
        const simulated = simulateMatch({
          match,
          homeName: homeClub?.name ?? match.home,
          awayName: awayClub?.name ?? match.away,
          homeStrength,
          awayStrength,
          teamStrengths: {
            home: { clubId: match.home, strength: homeStrength },
            away: { clubId: match.away, strength: awayStrength }
          },
          homePlayers,
          awayPlayers,
          seed: career.id + ":" + competitionId + ":" + match.id + ":global-v1"
        });
        if (!simulated.ok) return { ok: false, reason: "global-match-simulation-failed", matchId: match.id };

        const recorded = engine.recordMatchResult(match.id, simulated);
        if (!recorded.ok) return { ok: false, reason: recorded.reason ?? "global-match-record-failed", matchId: match.id };

        const metadata = { competitionId, date: match.date, home: match.home, away: match.away, source: "global-ai" };
        metadataById.set(match.id, metadata);
        summary.simulatedMatches++;
        summary.results.push({
          matchId: match.id,
          competitionId,
          date: match.date,
          home: match.home,
          away: match.away,
          homeGoals: simulated.homeGoals,
          awayGoals: simulated.awayGoals
        });
      }

      cursor = addDay(cursor);
    }

    const results = engine.getResults().map(result => ({
      ...result,
      ...(metadataById.get(result.matchId) ?? { competitionId, source: "career-result" })
    }));
    previousState.competitions[competitionId] = {
      ...savedCompetition,
      results
    };
    summary.competitions.push({
      competitionId,
      matchesSimulated: summary.results.filter(result => result.competitionId === competitionId).length,
      matchesWithResults: results.length
    });

    if (competitionId === career.competitionId) {
      // O motor de temporada existente continua sendo a fonte da tabela do campeonato escolhido.
      selectedCompetitionResults.splice(0, selectedCompetitionResults.length, ...results);
    }
  }

  previousState.updatedAt = toDate;
  previousState.lastProcessedDate = !previousState.lastProcessedDate || toDate > previousState.lastProcessedDate
    ? toDate
    : previousState.lastProcessedDate;
  previousState.lastSummary = {
    fromDate,
    toDate,
    simulatedMatches: summary.simulatedMatches,
    competitions: summary.competitions,
    results: summary.results.slice(-40)
  };

  return {
    ok: true,
    career: {
      ...career,
      globalFootballState: previousState,
      ...(competitionIds.includes(career.competitionId) ? { matchResults: selectedCompetitionResults } : {}),
      updatedAt: new Date().toISOString()
    },
    summary
  };
}
