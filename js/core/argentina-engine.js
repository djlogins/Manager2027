import { createMatchEngine } from "./match-engine.js";

const APERTURA_DATES = ["2027-01-24","2027-01-31","2027-02-07","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-14","2027-03-21","2027-04-04","2027-04-11","2027-04-18","2027-04-25","2027-05-02","2027-05-09"];
const CLAUSURA_DATES = ["2027-07-04","2027-07-11","2027-07-18","2027-07-25","2027-08-01","2027-08-15","2027-08-22","2027-08-29","2027-09-05","2027-09-12","2027-09-19","2027-10-10","2027-10-17","2027-10-31","2027-11-07"];
const PAIRS = [
  ["boca-juniors","river-plate"],["independiente","racing-club"],["huracan","san-lorenzo"],
  ["estudiantes","gimnasia-la-plata"],["rosario-central","newells-old-boys"],["banfield","lanus"],
  ["belgrano","talleres"],["independiente-rivadavia","gimnasia-mendoza"],
  ["argentinos-juniors","platense"],["velez-sarsfield","tigre"],["barracas-central","deportivo-riestra"],
  ["defensa-y-justicia","sarmiento"],["atletico-tucuman","central-cordoba"],
  ["instituto","union-santa-fe"],["godoy-cruz","deportivo-madryn"]
];
function shifted(value, year) { return String(year) + value.slice(4); }
function roundRobin(teams) {
  const byId = new Map(teams.map(team => [team.id, team]));
  const pairedOrder = [...PAIRS.map(pair => pair[0]), ...PAIRS.map(pair => pair[1]).reverse()];
  const rotation = pairedOrder.map(id => byId.get(id).id);
  const rounds = [];
  for (let round = 1; round <= rotation.length - 1; round++) {
    const games = [];
    for (let index = 0; index < rotation.length / 2; index++) {
      let home = rotation[index], away = rotation[rotation.length - 1 - index];
      if ((round + index) % 2 === 0) [home, away] = [away, home];
      games.push({ home, away });
    }
    rounds.push(games);
    rotation.splice(1, 0, rotation.pop());
  }
  return rounds;
}
export function createArgentineSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || teams.length !== 30 ||
      new Set(teams.map(team => team.id)).size !== 30 || teams.some(team => !team?.id || !team?.name)) {
    throw new TypeError("A Liga Argentina exige 30 clubes válidos.");
  }
  const names = new Map(teams.map(team => [team.id, team.name]));
  const rounds = roundRobin(teams);
  const fixtures = [];
  function addRound(games, date, round, phase, label) {
    games.forEach((game, index) => fixtures.push({
      id: `liga-profesional-argentina-${seasonYear}-r${round}-${index + 1}`,
      competitionId: "liga-profesional-argentina-2027", seasonYear, round,
      phase, phaseRound: round <= 15 ? round : round - 15,
      roundName: `${label} — rodada ${round <= 15 ? round : round - 15}`,
      home: game.home, away: game.away, homeName: names.get(game.home),
      awayName: names.get(game.away), date: shifted(date, seasonYear),
      dateSource: "official-afA-2027-round-date; generated-pairings",
      status: "scheduled", homeGoals: null, awayGoals: null
    }));
  }
  const pairGames = rounds[0];
  rounds.slice(1, 15).forEach((games, index) => addRound(games, APERTURA_DATES[index], index + 1, "apertura", "Apertura"));
  addRound(pairGames, APERTURA_DATES[14], 15, "apertura", "Apertura");
  rounds.slice(15, 29).forEach((games, index) => addRound(games, CLAUSURA_DATES[index], index + 16, "clausura", "Clausura"));
  addRound(pairGames.map(game => ({ home: game.away, away: game.home })), CLAUSURA_DATES[14], 30, "clausura", "Clausura");
  const matchEngine = createMatchEngine(savedResults);
  const resultMap = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  function getFixtures() {
    const results = resultMap();
    return fixtures.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) }));
  }
  function getStandings(phase = null) {
    const results = resultMap();
    const selected = fixtures.filter(match => !phase || match.phase === phase);
    const rows = new Map(teams.map(team => [team.id, {
      clubId: team.id, clubName: team.name, played: 0, wins: 0, draws: 0, losses: 0,
      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0
    }]));
    for (const match of selected) {
      const result = results.get(match.id);
      if (!result) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a,b) => b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.clubName.localeCompare(b.clubName,"pt-BR"));
  }
  function getProgress() {
    const results = resultMap();
    const played = fixtures.filter(match => results.has(match.id)).length;
    const phases = ["apertura","clausura"].map(phase => {
      const matches = fixtures.filter(match => match.phase === phase);
      const done = matches.filter(match => results.has(match.id)).length;
      return { id: phase, name: phase === "apertura" ? "Torneo Apertura" : "Torneo Clausura",
        state: done === matches.length ? "completed" : done ? "in-progress" : "scheduled",
        matches: matches.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) })),
        champion: done === matches.length ? getStandings(phase)[0]?.clubId ?? null : null };
    });
    return { competitionId: "liga-profesional-argentina-2027", seasonYear, totalMatches: fixtures.length,
      matchesPlayed: played, competitionComplete: played === fixtures.length,
      champion: played === fixtures.length ? getStandings()[0]?.clubId ?? null : null,
      finalRanking: played === fixtures.length ? getStandings().map(row => row.clubId) : null, phases };
  }
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures,
    recordMatchResult: (matchId, input) => {
      const match = fixtures.find(item => item.id === matchId);
      return match ? matchEngine.record(match, input) : { ok: false, reason: "match-not-available" };
    },
    getResults: () => matchEngine.getResults(), getProgress,
    getStandings: phase => getStandings(phase),
    getGroups: () => [{ id: "geral", name: "Tabela anual", clubIds: teams.map(team => team.id) }],
    getTopScorers: () => [], getStatistics: () => ({ totalMatches: fixtures.length, matchesPlayed: matchEngine.getResults().length }),
    getRules: () => ({ format: "pontos-corridos", tiebreakers: ["points","wins","goalDifference","goalsFor"] }),
    getNationalPlaces: () => ({ status: "pending-official-qualification-rules" }),
    getCoverage: () => "30 rodadas e 450 partidas. Datas-base oficiais da AFA; confrontos gerais gerados pelo Manager2027. Clássicos e pares oficiais preservados."
  });
}
