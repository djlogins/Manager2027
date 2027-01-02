function validTeams(teams) {
  return Array.isArray(teams) && teams.length === 18 &&
    teams.every(team => team?.id && team?.name) &&
    new Set(teams.map(team => team.id)).size === 18;
}
function validScore(value) { return Number.isInteger(value) && value >= 0; }
function datePlus(value, days) {
  const date = new Date(value + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function match(id, phase, round, home, away, date, leg = 1) {
  return { id, phase, round, home, away, date, leg, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" };
}
export function createTurkeyCupSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!validTeams(teams)) throw new RangeError("A adaptação da Copa da Turquia exige os 18 clubes da Süper Lig.");
  const id = "turkey-cup-2026-27";
  const results = new Map();
  const fixtures = [];
  const dates = { preliminary: "2026-09-15", roundOf16: "2026-10-28", quarterFinal: "2027-01-13", semiFinal: "2027-03-03", final: "2027-05-20" };
  const seeded = [...teams];
  const pair = (phase, round, clubs, date, legs = 1) => {
    const games = [];
    for (let i = 0; i < clubs.length; i += 2) {
      for (let leg = 1; leg <= legs; leg++) {
        const home = leg === 1 ? clubs[i] : clubs[i + 1];
        const away = leg === 1 ? clubs[i + 1] : clubs[i];
        games.push(match(`${id}-${seasonYear}-${phase}-${i / 2 + 1}-${leg}`, phase, round, home, away, datePlus(date, (leg - 1) * 7), leg));
      }
    }
    return games;
  };
  // Adaptação limitada aos clubes cadastrados da primeira divisão: quatro disputam a fase preliminar; 14 recebem bye.
  fixtures.push(...pair("preliminary", 1, seeded.slice(0, 4).map(team => team.id), dates.preliminary));
  function winner(home, away, phase) {
    const games = fixtures.filter(item => item.phase === phase && ((item.home === home && item.away === away) || (item.home === away && item.away === home))).sort((a,b) => a.leg - b.leg);
    if (!games.length || games.some(game => !results.has(game.id))) return null;
    let homeTotal = 0, awayTotal = 0;
    for (const game of games) {
      const result = results.get(game.id);
      if (game.home === home) { homeTotal += result.homeGoals; awayTotal += result.awayGoals; }
      else { awayTotal += result.homeGoals; homeTotal += result.awayGoals; }
    }
    if (homeTotal !== awayTotal) return homeTotal > awayTotal ? home : away;
    const last = games[games.length - 1], result = results.get(last.id);
    if (!Number.isInteger(result.homePenalties) || !Number.isInteger(result.awayPenalties) || result.homePenalties === result.awayPenalties) return null;
    const winnerId = result.homePenalties > result.awayPenalties ? last.home : last.away;
    return winnerId === home || winnerId === away ? winnerId : null;
  }
  function ensureNext() {
    const prelim = [winner(seeded[0].id, seeded[1].id, "preliminary"), winner(seeded[2].id, seeded[3].id, "preliminary")];
    if (prelim.every(Boolean) && !fixtures.some(item => item.phase === "round-of-16")) {
      const entrants = [...seeded.slice(4).map(team => team.id), ...prelim];
      fixtures.push(...pair("round-of-16", 2, entrants, dates.roundOf16));
    }
    const r16 = fixtures.filter(item => item.phase === "round-of-16" && item.leg === 1);
    if (r16.length === 8 && r16.every(game => winner(game.home, game.away, "round-of-16")) && !fixtures.some(item => item.phase === "quarter-final")) {
      fixtures.push(...pair("quarter-final", 3, r16.map(game => winner(game.home, game.away, "round-of-16")), dates.quarterFinal));
    }
    const qf = fixtures.filter(item => item.phase === "quarter-final" && item.leg === 1);
    if (qf.length === 4 && qf.every(game => winner(game.home, game.away, "quarter-final")) && !fixtures.some(item => item.phase === "semi-final")) {
      fixtures.push(...pair("semi-final", 4, qf.map(game => winner(game.home, game.away, "quarter-final")), dates.semiFinal, 2));
    }
    const sf = fixtures.filter(item => item.phase === "semi-final" && item.leg === 1);
    if (sf.length === 2 && sf.every(game => winner(game.home, game.away, "semi-final")) && !fixtures.some(item => item.phase === "final")) {
      const finalists = sf.map(game => winner(game.home, game.away, "semi-final"));
      fixtures.push(match(`${id}-${seasonYear}-final-1`, "final", 5, finalists[0], finalists[1], dates.final));
    }
  }
  for (const result of savedResults) {
    if (result?.matchId && validScore(result.homeGoals) && validScore(result.awayGoals)) results.set(result.matchId, { ...result });
  }
  function allFixtures() { ensureNext(); return fixtures; }
  function getFixtures() { return allFixtures().map(game => results.has(game.id) ? { ...game, ...results.get(game.id), status: "played" } : { ...game }); }
  function recordMatchResult(matchId, input) {
    const game = allFixtures().find(item => item.id === matchId);
    if (!game) return { ok: false, reason: "match-not-found" };
    if (results.has(matchId)) return { ok: false, reason: "result-already-recorded" };
    if (!validScore(input?.homeGoals) || !validScore(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    if (game.phase === "semi-final" && game.leg === 2) {
      const first = fixtures.find(item => item.phase === "semi-final" && item.leg === 1 && item.home === game.away && item.away === game.home);
      const prior = first && results.get(first.id);
      if (prior) {
        const homeAggregate = input.homeGoals + prior.awayGoals;
        const awayAggregate = input.awayGoals + prior.homeGoals;
        if (homeAggregate === awayAggregate && (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "penalties-required" };
      }
    }
    if (["preliminary","round-of-16","quarter-final","final"].includes(game.phase) && input.homeGoals === input.awayGoals &&
        (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "penalties-required" };
    results.set(matchId, { matchId, homeGoals: input.homeGoals, awayGoals: input.awayGoals,
      ...(Number.isInteger(input.homePenalties) ? { homePenalties: input.homePenalties } : {}),
      ...(Number.isInteger(input.awayPenalties) ? { awayPenalties: input.awayPenalties } : {}) });
    ensureNext();
    return { ok: true, result: { ...results.get(matchId) }, results: getResults() };
  }
  function getResults() { return [...results.values()].map(result => ({ ...result })); }
  function getProgress() {
    const list = allFixtures(), final = list.find(game => game.phase === "final"), complete = !!final && results.has(final.id);
    const result = complete ? results.get(final.id) : null;
    let champion = null;
    if (result) champion = result.homeGoals === result.awayGoals ? (result.homePenalties > result.awayPenalties ? final.home : final.away) : (result.homeGoals > result.awayGoals ? final.home : final.away);
    return { competitionId: id, seasonYear, totalMatches: list.length, matchesPlayed: results.size, competitionComplete: complete, champion, relegated: [], finalRanking: null };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getStandings: () => [], getTopScorers: () => [], getStatistics: () => ({ totalMatches: allFixtures().length, matchesPlayed: results.size }),
    getGroups: () => null,
    getRules: () => ({ adaptation: "Somente os 18 clubes da Süper Lig cadastrados no Manager2027; os 146 participantes oficiais completos da TFF não estão representados nesta adaptação.", semiFinals: "Ida e volta; sem regra de gol fora." })
  });
}
