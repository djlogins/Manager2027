import { createMatchEngine } from "./match-engine.js";

function runnerUp(progress) {
  const finalMatch = progress?.phases?.find(phase => phase.id === "final")?.matches?.[0];
  if (!progress?.champion || !finalMatch) return null;
  return finalMatch.home === progress.champion ? finalMatch.away : finalMatch.home;
}

export function getChilePlayoffSetup({ leagueProgress, copaLigaProgress, copaChileProgress, teams = [] } = {}) {
  if (!leagueProgress?.competitionComplete || !copaLigaProgress?.competitionComplete || !copaChileProgress?.competitionComplete) {
    return { status: "awaiting-national-competitions", participants: [] };
  }
  const ranking = (leagueProgress.finalRanking ?? []).filter(Boolean);
  const relegated = new Set(leagueProgress.relegated ?? []);
  const eligible = new Set(teams.map(team => team.id).filter(id => !relegated.has(id)));
  if (ranking.length < 8) return { status: "insufficient-league-ranking", participants: [] };
  const firstTwo = ranking.slice(0, 2);
  const ligaRunnerUp = runnerUp(copaLigaProgress);
  const ligaFinalists = [copaLigaProgress.champion, ligaRunnerUp].filter(Boolean);
  const ligaChampion = copaLigaProgress.champion;
  const chile3 = !firstTwo.includes(ligaChampion) && eligible.has(ligaChampion)
    ? ligaChampion
    : ligaRunnerUp && !firstTwo.includes(ligaRunnerUp) && eligible.has(ligaRunnerUp)
      ? ligaRunnerUp
      : ranking.find(id => !firstTwo.includes(id) && eligible.has(id));
  const baseLibertadores = [...new Set([...firstTwo, chile3])];
  if (baseLibertadores.length !== 3) return { status: "insufficient-liga-cup-data", participants: [] };

  // Se os dois finalistas da Copa de la Liga já ocupam Chile 1 e Chile 2,
  // a ANFP entrega Chile 3 ao terceiro da liga e Chile 4 ao quarto colocado.
  if (ligaFinalists.length === 2 && ligaFinalists.every(id => firstTwo.includes(id))) {
    return { status: "direct-chile4", participants: [], baseLibertadores, directChile4: ranking[3], ranking };
  }

  const cupChileRunnerUp = runnerUp(copaChileProgress);
  const cupCandidates = [copaChileProgress.champion, cupChileRunnerUp];
  let opponent = cupCandidates.find(id => id && eligible.has(id) && !baseLibertadores.includes(id));
  if (!opponent) opponent = ranking.find(id => id !== ranking[2] && !baseLibertadores.includes(id) && eligible.has(id));
  if (!opponent) return { status: "insufficient-copa-chile-candidate", participants: [], baseLibertadores, ranking };
  const leagueThird = ranking[2];
  if (opponent === leagueThird) {
    opponent = ranking.find(id => id !== leagueThird && !baseLibertadores.includes(id) && eligible.has(id));
  }
  if (!opponent) return { status: "insufficient-playoff-participants", participants: [], baseLibertadores, ranking };
  return { status: "playoff-required", participants: [leagueThird, opponent], baseLibertadores, ranking };
}

export function getChileContinentalPlaces({ leagueProgress, copaLigaProgress, copaChileProgress, playoffProgress, teams = [] } = {}) {
  const setup = getChilePlayoffSetup({ leagueProgress, copaLigaProgress, copaChileProgress, teams });
  if (setup.status === "awaiting-national-competitions" || setup.status.startsWith("insufficient")) {
    return { status: setup.status, places: {} };
  }
  if (setup.status === "direct-chile4") {
    const libertadores = [...setup.baseLibertadores, setup.directChile4].filter(Boolean);
    const sudamericana = setup.ranking.filter(id => !libertadores.includes(id)).slice(0, 4);
    return { status: libertadores.length === 4 && sudamericana.length === 4 ? "completed" : "insufficient-qualification-data",
      places: {
        copaLibertadores2028: { clubs: libertadores, required: 4, status: "allocated", source: "Chile 1 e 2 da tabela, Chile 3 pela regra de duplicidade da Copa de la Liga e Chile 4 ao quarto colocado." },
        copaSulAmericana2028: { clubs: sudamericana, required: 4, status: "allocated", source: "Quatro melhores posições da liga não classificadas à Libertadores." }
      } };
  }
  if (!playoffProgress?.competitionComplete || !playoffProgress.champion || !playoffProgress.runnerUp) {
    return { status: "awaiting-chile4-playoff", places: {} };
  }
  const libertadores = [...setup.baseLibertadores, playoffProgress.champion];
  const sudamericana = [playoffProgress.runnerUp, ...setup.ranking.filter(id => !libertadores.includes(id) && id !== playoffProgress.runnerUp)]
    .filter((id, index, list) => Boolean(id) && list.indexOf(id) === index).slice(0, 4);
  return { status: libertadores.length === 4 && sudamericana.length === 4 ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: { clubs: libertadores, required: 4, status: "allocated", source: "Chile 1 e 2 da tabela, campeão da Copa de la Liga como Chile 3 e vencedor do confronto Chile 4." },
      copaSulAmericana2028: { clubs: sudamericana, required: 4, status: "allocated", source: "4º, 5º e 6º elegíveis da liga e perdedor do confronto Chile 4; duplicidades são repassadas pela tabela." }
    } };
}

export function createChile4PlayoffEngine({ seasonYear = 2027, participants = [], savedResults = [] } = {}) {
  if (!Array.isArray(participants) || participants.length !== 2 || new Set(participants).size !== 2) {
    throw new TypeError("O confronto Chile 4 exige dois clubes elegíveis distintos.");
  }
  const matchEngine = createMatchEngine(savedResults);
  const match = { id: `chile4-playoff-${seasonYear}-final`, competitionId: "chile4-playoff-2027", seasonYear,
    phase: "chile4-playoff", round: 1, home: participants[0], away: participants[1],
    date: `${seasonYear}-12-12`, dateSource: "Bases ANFP 2026: partido único de definição Chile 4; data gerada pelo Manager2027",
    status: "scheduled", requiresWinner: true, allowPenalties: true };
  const result = () => matchEngine.getResults().find(item => item.matchId === match.id) ?? null;
  const winner = () => {
    const r = result();
    if (!r) return null;
    if (r.homeGoals !== r.awayGoals) return r.homeGoals > r.awayGoals ? match.home : match.away;
    if (Number.isInteger(r.homePenalties) && Number.isInteger(r.awayPenalties) && r.homePenalties !== r.awayPenalties) return r.homePenalties > r.awayPenalties ? match.home : match.away;
    return null;
  };
  const progress = () => {
    const champion = winner();
    return { competitionId: match.competitionId, seasonYear, totalMatches: 1, matchesPlayed: result() ? 1 : 0,
      competitionComplete: Boolean(champion), champion, runnerUp: champion ? (champion === match.home ? match.away : match.home) : null,
      finalRanking: champion ? [champion, champion === match.home ? match.away : match.home] : null,
      phases: [{ id: "chile4-playoff", name: "Definição Chile 4", state: champion ? "completed" : result() ? "in-progress" : "scheduled", matches: [{ ...match, ...(result() ? { ...result(), status: "played" } : {}) }] }] };
  };
  return Object.freeze({
    getFixtures: () => [{ ...match }],
    getAvailableMatches: () => [{ ...match, ...(result() ? { ...result(), status: "played" } : {}) }],
    recordMatchResult: (id, input) => {
      if (id !== match.id) return { ok: false, reason: "match-not-available" };
      if (!Number.isInteger(input?.homeGoals) || input.homeGoals < 0 || !Number.isInteger(input?.awayGoals) || input.awayGoals < 0) return { ok: false, reason: "invalid-score" };
      if (input.homeGoals === input.awayGoals && (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "penalties-required" };
      if (input.homeGoals !== input.awayGoals && (input.homePenalties !== undefined || input.awayPenalties !== undefined)) return { ok: false, reason: "penalties-not-required" };
      return matchEngine.record(match, input);
    },
    getResults: () => matchEngine.getResults(), getProgress: progress,
    getGroups: () => [{ id: "final", name: "Confronto Chile 4", clubIds: participants }],
    getStandings: () => [], getTopScorers: () => [], getStatistics: () => ({ totalMatches: 1, matchesPlayed: result() ? 1 : 0 }),
    getRules: () => ({ format: "Partida única; o vencedor recebe Chile 4 da Libertadores 2028 e o perdedor Chile 4 da Sul-Americana 2028.", tiebreaker: "Empate decidido nos pênaltis." }),
    getNationalPlaces: () => ({ status: progress().competitionComplete ? "completed" : "awaiting-playoff", places: {
      chile4Playoff2028: { clubs: winner() ? [winner()] : [], runnerUp: progress().runnerUp ? [progress().runnerUp] : [], required: 1, status: progress().competitionComplete ? "determined" : "pending" }
    } }),
    getCoverage: () => "Confronto único entre o terceiro colocado da Liga de Primera e o campeão elegível da Copa Chile, com substituição por finalista ou clube da tabela conforme as bases ANFP."
  });
}
