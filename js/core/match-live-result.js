// Converte o estado encerrado do motor ao vivo para o formato oficial do histórico da competição.
export function createLiveMatchResult(state) {
  if (!state || state.status !== "finished" || !state.score || !state.stats || !Array.isArray(state.events)) return null;
  const home = state.stats.home ?? {};
  const away = state.stats.away ?? {};
  const number = value => Number.isInteger(value) && value >= 0 ? value : 0;
  const stats = {
    homeShots: number(home.shots), awayShots: number(away.shots),
    homeShotsOnTarget: number(home.shotsOnTarget), awayShotsOnTarget: number(away.shotsOnTarget),
    homeGoals: number(state.score.home), awayGoals: number(state.score.away),
    homePasses: number(home.passes), awayPasses: number(away.passes),
    homeTackles: number(home.tackles), awayTackles: number(away.tackles),
    homeFouls: number(home.fouls), awayFouls: number(away.fouls),
    homeYellowCards: number(home.yellowCards), awayYellowCards: number(away.yellowCards),
    homeRedCards: number(home.redCards), awayRedCards: number(away.redCards)
  };
  return {
    homeGoals: stats.homeGoals,
    awayGoals: stats.awayGoals,
    homeYellowCards: stats.homeYellowCards,
    awayYellowCards: stats.awayYellowCards,
    homeRedCards: stats.homeRedCards,
    awayRedCards: stats.awayRedCards,
    simulation: { duration: 90, events: state.events.map(event => ({ ...event })), matchHighlights: (state.matchHighlights ?? []).map(event => ({ ...event })), stats }
  };
}
