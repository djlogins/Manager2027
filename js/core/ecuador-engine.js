/** Consolida as oito vagas equatorianas para as competições CONMEBOL de 2028. */
export function getEcuadorContinentalPlaces({
  leagueProgress, copaEcuadorProgress, copaIntermediaProgress, teams = []
} = {}) {
  if (!leagueProgress?.competitionComplete || !copaEcuadorProgress?.competitionComplete ||
      !copaIntermediaProgress?.competitionComplete || !leagueProgress.champion ||
      !leagueProgress.runnerUp || !copaEcuadorProgress.champion || !copaIntermediaProgress.champion) {
    return { status: "awaiting-national-competitions", places: {} };
  }
  const rankingSource = leagueProgress.regularRanking ?? leagueProgress.regularStandings ?? leagueProgress.finalRanking ?? [];
  const ranking = rankingSource.map(row => typeof row === "string" ? row : row?.clubId).filter(Boolean);
  const knownClubs = new Set(teams.map(team => team.id));
  const relegated = new Set(leagueProgress.relegated ?? []);
  const eligible = id => Boolean(id && knownClubs.has(id) && !relegated.has(id));
  if (ranking.length < 4) return { status: "insufficient-regular-ranking", places: {} };

  const allocate = (priority, count, excluded = new Set()) => {
    const chosen = [];
    const add = id => {
      if (chosen.length < count && eligible(id) && !excluded.has(id) && !chosen.includes(id)) chosen.push(id);
    };
    priority.forEach(add);
    ranking.forEach(add);
    return chosen;
  };

  // Libertadores: campeão dos playoffs, líder da fase regular, vice e campeão da Copa Ecuador.
  const libertadores = allocate([
    leagueProgress.champion,
    ranking[0],
    leagueProgress.runnerUp,
    copaEcuadorProgress.champion
  ], 4);

  // Sul-Americana: 2º, 3º e 4º da tabela regular e campeão da Copa de la Liga.
  // Se o campeão da Copa de la Liga já estiver na Libertadores, o vice recebe prioridade.
  const excludedFromSudamericana = new Set(libertadores);
  const leagueSudamericana = [];
  const addLeaguePlace = id => {
    if (leagueSudamericana.length < 3 && eligible(id) && !excludedFromSudamericana.has(id) && !leagueSudamericana.includes(id)) {
      leagueSudamericana.push(id);
    }
  };
  [ranking[1], ranking[2], ranking[3]].forEach(addLeaguePlace);
  ranking.forEach(addLeaguePlace);

  const copaLigaRunnerUp = copaIntermediaProgress.runnerUp ??
    copaIntermediaProgress.finalRanking?.[1] ??
    copaIntermediaProgress.podium?.[1] ?? null;
  const copaLigaWinner = [copaIntermediaProgress.champion, copaLigaRunnerUp, ...ranking]
    .find(id => eligible(id) && !excludedFromSudamericana.has(id) && !leagueSudamericana.includes(id));
  const sudamericana = [...leagueSudamericana, ...(copaLigaWinner ? [copaLigaWinner] : [])];

  const completed = libertadores.length === 4 && sudamericana.length === 4;
  return {
    status: completed ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: {
        clubs: libertadores, required: 4,
        status: libertadores.length === 4 ? "allocated" : "incomplete",
        source: "Campeão e vice dos playoffs da LigaPro, líder da fase regular e campeão da Copa Ecuador; vagas duplicadas são repassadas pela tabela acumulada."
      },
      copaSulAmericana2028: {
        clubs: sudamericana, required: 4,
        status: sudamericana.length === 4 ? "allocated" : "incomplete",
        source: "2º, 3º e 4º da tabela acumulada e campeão da Copa de la Liga; se já classificado, a vaga passa ao vice e depois à tabela."
      }
    }
  };
}
