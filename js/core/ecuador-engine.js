/** Consolida as oito vagas equatorianas conforme o formato aprovado para 2027. */
export function getEcuadorContinentalPlaces({
  leagueProgress, copaEcuadorProgress, copaIntermediaProgress, teams = []
} = {}) {
  if (!leagueProgress?.competitionComplete || !copaEcuadorProgress?.competitionComplete ||
      !copaIntermediaProgress?.competitionComplete || !leagueProgress.champion || !leagueProgress.runnerUp ||
      !copaEcuadorProgress.champion || !copaIntermediaProgress.champion) {
    return { status: "awaiting-national-competitions", places: {} };
  }
  const ranking = (leagueProgress.regularRanking ?? leagueProgress.regularStandings ?? [])
    .map(row => typeof row === "string" ? row : row?.clubId).filter(Boolean);
  const relegated = new Set(leagueProgress.relegated ?? []);
  const eligible = new Set(teams.map(team => team.id).filter(id => !relegated.has(id)));
  if (ranking.length < 8) return { status: "insufficient-regular-ranking", places: {} };
  const add = (list, id) => {
    if (id && eligible.has(id) && !relegated.has(id) && !list.includes(id)) list.push(id);
  };

  // Ordem oficial: campeão dos playoffs, líder da fase regular, vice e campeão da Copa Ecuador.
  const libertadores = [];
  [leagueProgress.champion, ranking[0], leagueProgress.runnerUp, copaEcuadorProgress.champion]
    .forEach(id => add(libertadores, id));
  for (const id of ranking) { if (libertadores.length >= 4) break; add(libertadores, id); }

  // A Copa Intermedia entrega Ecuador 4 da Sul-Americana; duplicidades são repassadas.
  const sudamericana = [];
  [ranking[1], ranking[2], ranking[3], copaIntermediaProgress.champion].forEach(id => {
    if (id && eligible.has(id) && !libertadores.includes(id) && !sudamericana.includes(id)) sudamericana.push(id);
  });
  for (const id of ranking.slice(4)) {
    if (sudamericana.length >= 4) break;
    if (eligible.has(id) && !libertadores.includes(id) && !sudamericana.includes(id)) sudamericana.push(id);
  }
  const completed = libertadores.length === 4 && sudamericana.length === 4;
  return {
    status: completed ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: { clubs: libertadores, required: 4, status: libertadores.length === 4 ? "allocated" : "incomplete",
        source: "Campeão e vice da LigaPro, líder da fase regular e campeão elegível da Copa Ecuador; duplicidades ou clubes rebaixados são repassados pela tabela." },
      copaSulAmericana2028: { clubs: sudamericana, required: 4, status: sudamericana.length === 4 ? "allocated" : "incomplete",
        source: "2º, 3º e 4º da fase regular e campeão da Copa Intermedia; duplicidades ou clubes rebaixados são repassados pela tabela." }
    }
  };
}
