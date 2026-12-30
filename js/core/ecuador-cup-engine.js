import { createMatchEngine } from "./match-engine.js";

const GROUPS = {
  A: [0, 1, 2, 3],
  B: [4, 5, 6, 7],
  C: [8, 9, 10, 11],
  D: [12, 13, 14, 15]
};
const GROUP_ROUNDS = [
  [[0, 3], [1, 2]],
  [[0, 2], [3, 1]],
  [[0, 1], [2, 3]]
];
const scoreOk = value => Number.isInteger(value) && value >= 0;
const addDays = (date, days) => {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
const clone = value => JSON.parse(JSON.stringify(value));

export function createEcuadorCopaDeLaLigaEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || !Array.isArray(teams) ||
      teams.length !== 16 || teams.some(team => !team?.id || !team?.name) ||
      new Set(teams.map(team => team.id)).size !== 16) {
    throw new TypeError("A Copa de la Liga do Equador exige 16 clubes únicos da LigaPro.");
  }
  const competitionId = "copa-intermedia-ecuador-2027";
  const groups = Object.fromEntries(Object.entries(GROUPS).map(([key, indexes]) => [key, indexes.map(index => teams[index].id)]));
  const byId = new Map(teams.map(team => [team.id, team]));
  const fixtures = [];
  for (const [group, ids] of Object.entries(groups)) {
    GROUP_ROUNDS.forEach((pairs, roundIndex) => pairs.forEach(([homeIndex, awayIndex], matchIndex) => {
      const home = ids[homeIndex], away = ids[awayIndex];
      fixtures.push({
        id: `${competitionId}-${seasonYear}-grupo-${group.toLowerCase()}-r${roundIndex + 1}-${matchIndex + 1}`,
        competitionId, seasonYear, phase: "fase-de-grupos", group, round: roundIndex + 1,
        home, away, homeName: byId.get(home).name, awayName: byId.get(away).name,
        date: addDays(`${seasonYear}-05-24`, roundIndex * 7),
        dateSource: "Janela prevista da LigaPro; datas individuais geradas pelo Manager2027",
        status: "scheduled"
      });
    }));
  }
  const matchEngine = createMatchEngine(savedResults);
  const resultMap = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  const tableFor = (ids, results) => {
    const rows = new Map(ids.map(id => [id, {
      clubId: id, clubName: byId.get(id).name, played: 0, wins: 0, draws: 0, losses: 0,
      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0
    }]));
    for (const match of fixtures.filter(item => item.phase === "fase-de-grupos" && ids.includes(item.home))) {
      const result = results.get(match.id);
      if (!result) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      home.yellowCards += Number(result.homeYellowCards ?? 0); away.yellowCards += Number(result.awayYellowCards ?? 0);
      home.redCards += Number(result.homeRedCards ?? 0); away.redCards += Number(result.awayRedCards ?? 0);
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor || a.redCards - b.redCards ||
        a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR"));
  };
  const winner = (match, results) => {
    const result = results.get(match.id);
    if (!result) return null;
    if (result.homeGoals !== result.awayGoals) return result.homeGoals > result.awayGoals ? match.home : match.away;
    if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
      return result.homePenalties > result.awayPenalties ? match.home : match.away;
    }
    return null;
  };
  const tieWinner = (first, second, results) => {
    const a = results.get(first.id), b = results.get(second.id);
    if (!a || !b) return null;
    const aggregate = {
      [first.home]: a.homeGoals + b.awayGoals,
      [first.away]: a.awayGoals + b.homeGoals
    };
    if (aggregate[first.home] !== aggregate[first.away]) return aggregate[first.home] > aggregate[first.away] ? first.home : first.away;
    if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
      return b.homePenalties > b.awayPenalties ? second.home : second.away;
    }
    return null;
  };
  const groupMatches = fixtures.length;
  const phaseConfigs = [
    { id: "quartas", name: "Quartas de final", ties: 4, first: `${seasonYear}-06-30`, second: `${seasonYear}-07-04` },
    { id: "semifinal", name: "Semifinais", ties: 2, first: `${seasonYear}-07-11`, second: `${seasonYear}-07-18` },
    { id: "final", name: "Final", ties: 1, first: `${seasonYear}-07-25`, second: `${seasonYear}-08-01` }
  ];
  function buildKnockout(results = resultMap()) {
    if (!fixtures.every(match => results.has(match.id))) return [];
    const ranked = Object.fromEntries(Object.entries(groups).map(([group, ids]) => [group, tableFor(ids, results)]));
    let pairings = [
      [ranked.A[0].clubId, ranked.B[1].clubId], [ranked.B[0].clubId, ranked.A[1].clubId],
      [ranked.C[0].clubId, ranked.D[1].clubId], [ranked.D[0].clubId, ranked.C[1].clubId]
    ];
    const rounds = [];
    for (let index = 0; index < phaseConfigs.length; index++) {
      const config = phaseConfigs[index];
      const matches = [];
      pairings.forEach(([home, away], tieIndex) => {
        const tie = tieIndex + 1;
        matches.push({
          id: `${competitionId}-${seasonYear}-${config.id}-${tie}-1`,
          competitionId, seasonYear, phase: config.id, round: index + 2, tie, leg: 1,
          home, away, homeName: byId.get(home).name, awayName: byId.get(away).name,
          date: config.first, dateSource: "Calendário provisório da Copa de la Liga 2027", status: "scheduled"
        });
        matches.push({
          id: `${competitionId}-${seasonYear}-${config.id}-${tie}-2`,
          competitionId, seasonYear, phase: config.id, round: index + 2, tie, leg: 2,
          home: away, away: home, homeName: byId.get(away).name, awayName: byId.get(home).name,
          date: config.second, dateSource: "Calendário provisório da Copa de la Liga 2027",
          allowPenalties: true, status: "scheduled"
        });
      });
      rounds.push(matches);
      if (!matches.every(match => results.has(match.id))) return rounds;
      const winners = [];
      for (let tie = 1; tie <= config.ties; tie++) {
        const first = matches.find(match => match.tie === tie && match.leg === 1);
        const second = matches.find(match => match.tie === tie && match.leg === 2);
        const qualified = tieWinner(first, second, results);
        if (!qualified) return rounds;
        winners.push(qualified);
      }
      pairings = [];
      for (let i = 0; i < winners.length; i += 2) pairings.push([winners[i], winners[i + 1]]);
    }
    return rounds;
  }
  const allFixtures = () => {
    const results = resultMap();
    return [...fixtures, ...buildKnockout(results).flat()].map(match =>
      results.has(match.id) ? { ...match, ...clone(results.get(match.id)), status: "played" } : { ...match });
  };
  const getProgress = () => {
    const results = resultMap(), knockout = buildKnockout(results);
    const all = [...fixtures, ...knockout.flat()];
    const finalMatches = knockout.at(-1) ?? [];
    const finalMatch = finalMatches[0];
    const champion = finalMatches.length === 2 ? tieWinner(finalMatches[0], finalMatches[1], results) : null;
    const runnerUp = champion && finalMatch ? (champion === finalMatch.home ? finalMatch.away : finalMatch.home) : null;
    const phases = [
      { id: "fase-de-grupos", name: "Fase de grupos", state: fixtures.every(match => results.has(match.id)) ? "completed" : results.size ? "in-progress" : "scheduled", matches: fixtures.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) })) },
      ...phaseConfigs.map((config, index) => {
        const matches = knockout[index] ?? [];
        const complete = matches.length === config.ties * 2 && matches.every(match => results.has(match.id)) &&
          (index < phaseConfigs.length - 1 || Boolean(champion));
        return { id: config.id, name: config.name, state: !matches.length ? "pending" : complete ? "completed" : matches.some(match => results.has(match.id)) ? "in-progress" : "scheduled", matches };
      })
    ];
    return {
      competitionId, seasonYear, totalMatches: groupMatches + phaseConfigs.reduce((sum, config) => sum + config.ties * 2, 0),
      matchesPlayed: results.size, competitionComplete: Boolean(champion), champion, runnerUp,
      finalRanking: champion ? [champion, runnerUp] : null, phases
    };
  };
  const recordMatchResult = (matchId, input) => {
    const match = allFixtures().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    if (!scoreOk(input?.homeGoals) || !scoreOk(input?.awayGoals)) return { ok: false, reason: "invalid-score" };
    if (match.allowPenalties) {
      const first = resultMap().get(match.id.replace(/-2$/, "-1"));
      const tied = first && first.homeGoals + input.awayGoals === first.awayGoals + input.homeGoals;
      const hasPenalties = Number.isInteger(input.homePenalties) || Number.isInteger(input.awayPenalties);
      if (tied && (!Number.isInteger(input.homePenalties) || !Number.isInteger(input.awayPenalties) || input.homePenalties === input.awayPenalties)) return { ok: false, reason: "aggregate-tie-requires-penalties" };
      if (!tied && hasPenalties) return { ok: false, reason: "penalties-require-aggregate-tie" };
    }
    return matchEngine.record(match, input);
  };
  const getGroups = () => Object.entries(groups).map(([id, clubIds]) => ({ id, name: `Grupo ${id}`, clubIds }));
  const getStandings = groupId => {
    if (!groups[groupId]) return [];
    return tableFor(groups[groupId], resultMap());
  };
  return Object.freeze({
    getFixtures: allFixtures, getAvailableMatches: allFixtures, recordMatchResult,
    getResults: () => matchEngine.getResults(), getProgress,
    getGroups, getStandings, getTopScorers: () => [],
    getStatistics: () => ({ totalMatches: allFixtures().length, matchesPlayed: matchEngine.getResults().length }),
    getRules: () => ({ participants: 16, groups: "Quatro grupos de quatro; os dois primeiros avançam às quartas.", knockout: "Quartas, semifinais e final em ida e volta.", continentalPlaces: "Campeão classificado à Copa Sul-Americana 2028; se já classificado à Libertadores, vaga repassada ao vice e depois à tabela." }),
    getNationalPlaces: () => ({ status: getProgress().competitionComplete ? "awaiting-national-consolidation" : "pending", places: {} }),
    getCoverage: () => "16 clubes da LigaPro; quatro grupos de quatro; mata-mata em ida e volta. Datas provisórias geradas pelo Manager2027."
  });
}
