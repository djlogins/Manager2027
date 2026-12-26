import { createCopaNorteSeasonEngine } from "./copa-norte-engine.js";
import { createCopaCentroOesteSeasonEngine } from "./copa-centro-oeste-engine.js";
import { createMatchEngine } from "./match-engine.js";
import { getClubById } from "../data/clubs.js";

const ID = "copa-verde-2027";
const FIRST_LEG = "2027-06-03";
const SECOND_LEG = "2027-06-07";

function validScore(result) {
  return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
}

function makeFixture(id, home, away, date, seasonYear, leg) {
  return {
    id: id.replaceAll("2027", String(seasonYear)),
    competitionId: ID,
    phase: "final",
    round: leg,
    leg,
    home,
    away,
    homeName: getClubById(home)?.name ?? home,
    awayName: getClubById(away)?.name ?? away,
    date: String(seasonYear) + date.slice(4),
    dateSource: "manager-generated-window",
    status: "scheduled",
    homeGoals: null,
    awayGoals: null,
    ...(leg === 2 ? { allowPenalties: true } : {})
  };
}

function decide(first, second, results) {
  const a = results.get(first.id);
  const b = results.get(second.id);
  if (!validScore(a) || !validScore(b)) return null;
  const clubs = [first.home, first.away];
  const points = new Map(clubs.map(id => [id, 0]));
  const goals = new Map(clubs.map(id => [id, 0]));
  for (const [match, result] of [[first, a], [second, b]]) {
    goals.set(match.home, goals.get(match.home) + result.homeGoals);
    goals.set(match.away, goals.get(match.away) + result.awayGoals);
    if (result.homeGoals > result.awayGoals) points.set(match.home, points.get(match.home) + 3);
    else if (result.awayGoals > result.homeGoals) points.set(match.away, points.get(match.away) + 3);
    else {
      points.set(match.home, points.get(match.home) + 1);
      points.set(match.away, points.get(match.away) + 1);
    }
  }
  if (points.get(clubs[0]) !== points.get(clubs[1])) {
    const winner = points.get(clubs[0]) > points.get(clubs[1]) ? clubs[0] : clubs[1];
    return { winner, loser: clubs.find(id => id !== winner), decidedBy: "points" };
  }
  if (goals.get(clubs[0]) !== goals.get(clubs[1])) {
    const winner = goals.get(clubs[0]) > goals.get(clubs[1]) ? clubs[0] : clubs[1];
    return { winner, loser: clubs.find(id => id !== winner), decidedBy: "goal-difference" };
  }
  if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
    const winner = b.homePenalties > b.awayPenalties ? second.home : second.away;
    return { winner, loser: clubs.find(id => id !== winner), decidedBy: "penalties" };
  }
  return null;
}

export function createCopaVerdeSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) {
    throw new RangeError("Temporada inválida.");
  }
  const linkedRegionalResults = Array.isArray(savedResults) ? savedResults.map(result => ({ ...result })) : [];
  const matchEngine = createMatchEngine(linkedRegionalResults.filter(result => result.matchId?.startsWith(ID + "-")));
  const getResults = () => matchEngine.getResults();
  const resultMap = () => new Map(getResults().map(result => [result.matchId, result]));

  function regionalChampions() {
    const north = createCopaNorteSeasonEngine({ seasonYear, savedResults: linkedRegionalResults }).getProgress();
    const center = createCopaCentroOesteSeasonEngine({ seasonYear, savedResults: linkedRegionalResults }).getProgress();
    return {
      north: north.competitionComplete ? north.champion : null,
      center: center.competitionComplete ? center.champion : null
    };
  }

  function fixtures() {
    const champions = regionalChampions();
    if (!champions.north || !champions.center) return [];
    return [
      makeFixture(ID + "-final-01", champions.north, champions.center, FIRST_LEG, seasonYear, 1),
      makeFixture(ID + "-final-02", champions.center, champions.north, SECOND_LEG, seasonYear, 2)
    ];
  }

  function progress() {
    const matches = fixtures();
    const results = resultMap();
    const champion = matches.length === 2 ? decide(matches[0], matches[1], results) : null;
    const played = matches.filter(match => validScore(results.get(match.id))).length;
    const shown = matches.map(match => ({
      ...match,
      ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {})
    }));
    return {
      phases: [{
        id: "final",
        name: "Final da Copa Verde — ida e volta",
        state: matches.length === 0 ? "pending" : played === 2 ? (champion ? "completed" : "awaiting-tiebreak") : played ? "in-progress" : "scheduled",
        matches: shown,
        note: matches.length === 0
          ? "Aguardando a definição dos campeões da Copa Norte e da Copa Centro-Oeste."
          : "Campeões regionais decidem o título geral em dois jogos; critérios: pontos ganhos, saldo de gols e pênaltis."
      }],
      regionalChampions: regionalChampions(),
      champion: champion?.winner ?? null,
      runnerUp: champion?.loser ?? null,
      finalRanking: champion ? [champion.winner, champion.loser] : null,
      competitionComplete: Boolean(champion)
    };
  }

  function recordMatchResult(matchId, input) {
    const match = fixtures().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = resultMap();
    const hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
    if (hasPenalties && match.leg !== 2) return { ok: false, reason: "penalties-not-allowed" };
    if (match.leg === 2) {
      const first = fixtures()[0];
      const firstResult = results.get(first.id);
      if (hasPenalties) {
        if (!validScore(firstResult)) return { ok: false, reason: "first-leg-required" };
        const provisional = new Map(results);
        provisional.set(match.id, { ...input });
        const a = firstResult, b = input;
        const points = {
          [first.home]: (a.homeGoals > a.awayGoals ? 3 : a.homeGoals === a.awayGoals ? 1 : 0) + (b.awayGoals > b.homeGoals ? 3 : b.awayGoals === b.homeGoals ? 1 : 0),
          [first.away]: (a.awayGoals > a.homeGoals ? 3 : a.awayGoals === a.homeGoals ? 1 : 0) + (b.homeGoals > b.awayGoals ? 3 : b.homeGoals === b.awayGoals ? 1 : 0)
        };
        const goalDiff = (a.homeGoals - a.awayGoals) + (b.awayGoals - b.homeGoals);
        if (points[first.home] !== points[first.away] || goalDiff !== 0) {
          return { ok: false, reason: "penalties-require-tied-points-and-goal-difference" };
        }
      } else if (validScore(firstResult)) {
        const a = firstResult, b = input;
        const points = {
          [first.home]: (a.homeGoals > a.awayGoals ? 3 : a.homeGoals === a.awayGoals ? 1 : 0) + (b.awayGoals > b.homeGoals ? 3 : b.awayGoals === b.homeGoals ? 1 : 0),
          [first.away]: (a.awayGoals > a.homeGoals ? 3 : a.awayGoals === a.homeGoals ? 1 : 0) + (b.homeGoals > b.awayGoals ? 3 : b.homeGoals === b.awayGoals ? 1 : 0)
        };
        const goalDiff = (a.homeGoals - a.awayGoals) + (b.awayGoals - b.homeGoals);
        if (points[first.home] === points[first.away] && goalDiff === 0) {
          return { ok: false, reason: "tied-points-and-goal-difference-require-penalties" };
        }
      }
    }
    return matchEngine.record(match, input);
  }

  function standings() {
    const matches = fixtures(), results = resultMap();
    const ids = matches.length ? [matches[0].home, matches[0].away] : [];
    const rows = new Map(ids.map(clubId => [clubId, {
      clubId, clubName: getClubById(clubId)?.name ?? clubId, played: 0, wins: 0, draws: 0, losses: 0,
      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0
    }]));
    for (const match of matches) {
      const result = results.get(match.id);
      if (!validScore(result)) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.awayGoals > result.homeGoals) { away.wins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || a.clubName.localeCompare(b.clubName, "pt-BR"));
  }

  return Object.freeze({
    getFixtures: () => fixtures().map(match => ({ ...match })),
    getAvailableMatches: () => progress().phases.flatMap(phase => phase.matches),
    recordMatchResult,
    getResults,
    getProgress: progress,
    getGroups: () => {
      const matches = fixtures();
      return matches.length ? [{ id: "final", name: "Final da Copa Verde", clubIds: [matches[0].home, matches[0].away] }] : [];
    },
    getStandings: standings,
    getTopScorers: () => [],
    getStatistics: () => ({
      matches: 2,
      matchesPlayed: fixtures().filter(match => validScore(resultMap().get(match.id))).length,
      matchesRemaining: Math.max(0, 2 - fixtures().filter(match => validScore(resultMap().get(match.id))).length),
      clubs: fixtures().length ? 2 : 0
    }),
    getRules: () => ({
      format: "two-legs",
      participants: "Campeões da Copa Norte e da Copa Centro-Oeste",
      tiebreakers: ["points", "goalDifference", "penalties"],
      finalMatches: 2
    }),
    getNationalPlaces: () => ({ status: "regional-champions-already-qualified", places: {} }),
    getCoverage: () => "Decisão geral entre os campeões regionais; formato de referência do REC da Copa Verde 2026. Regulamento, participantes e tabela oficial de 2027 ainda pendentes."
  });
}
