import { paranaense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "paranaense-2027";
const CLUBS = new Map(paranaense2027Clubs.map(club => [club.id, club]));
const GROUPS = Object.freeze({
  A: ["athletico-pr", "londrina", "sao-joseense", "cianorte", "maringa", "parana-clube"],
  B: ["coritiba", "operario-pr", "azuriz", "foz-do-iguacu", "fc-cascavel", "paranavai"]
});
const RAW = [
  ["2027-01-03","11:00","sao-joseense","fc-cascavel","Vila Olímpica"],
  ["2027-01-03","16:00","parana-clube","paranavai","Vila Capanema"],
  ["2027-01-04","20:00","coritiba","cianorte","Vila Capanema"],
  ["2027-01-05","20:00","athletico-pr","azuriz","Arena da Baixada"],
  ["2027-01-06","19:00","foz-do-iguacu","londrina","Estádio do ABC"],
  ["2027-01-06","20:30","operario-pr","maringa","Germano Krüger"],
  ["2027-01-09",null,"parana-clube","foz-do-iguacu","Vila Capanema"],
  ["2027-01-09","18:30","maringa","azuriz","Willie Davids"],
  ["2027-01-10","16:00","fc-cascavel","cianorte","Olímpico Regional"],
  ["2027-01-10","16:00","londrina","coritiba","Estádio do Café"],
  ["2027-01-10","16:00","athletico-pr","paranavai","Arena da Baixada"],
  ["2027-01-11","20:00","sao-joseense","operario-pr","Arena da Baixada"],
  ["2027-01-13","19:00","paranavai","maringa","José Chiapin"],
  ["2027-01-13","19:00","londrina","fc-cascavel","VGD"],
  ["2027-01-13","20:30","coritiba","parana-clube","Couto Pereira"],
  ["2027-01-13","20:30","foz-do-iguacu","athletico-pr","Estádio do ABC"],
  ["2027-01-14","19:00","azuriz","sao-joseense","Pioneiros"],
  ["2027-01-14","20:00","cianorte","operario-pr","Albino Turbay"],
  ["2027-01-16",null,"athletico-pr","coritiba","Arena da Baixada"],
  ["2027-01-16","18:30","fc-cascavel","parana-clube","Olímpico Regional"],
  ["2027-01-17","16:00","paranavai","sao-joseense","José Chiapin"],
  ["2027-01-17","16:00","foz-do-iguacu","maringa","Estádio do ABC"],
  ["2027-01-17","18:30","operario-pr","londrina","Germano Krüger"],
  ["2027-01-17","18:30","azuriz","cianorte","Pioneiros"],
  ["2027-01-19","20:00","fc-cascavel","athletico-pr","Olímpico Regional"],
  ["2027-01-20","19:00","sao-joseense","foz-do-iguacu",null],
  ["2027-01-20","19:00","cianorte","paranavai","Albino Turbay"],
  ["2027-01-20","20:00","parana-clube","operario-pr","Vila Capanema"],
  ["2027-01-20","20:00","londrina","azuriz","VGD"],
  ["2027-01-20","20:30","maringa","coritiba","Willie Davids"],
  ["2027-01-23","16:00","azuriz","parana-clube","Pioneiros"],
  ["2027-01-23","16:00","operario-pr","athletico-pr","Germano Krüger"],
  ["2027-01-23","16:00","maringa","fc-cascavel","Willie Davids"],
  ["2027-01-23","16:00","coritiba","sao-joseense","Couto Pereira"],
  ["2027-01-23","16:00","cianorte","foz-do-iguacu","Albino Turbay"],
  ["2027-01-23","16:00","paranavai","londrina","José Chiapin"]
];
const emptyRow = club => ({
  clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0,
  goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0
});
const resultMap = results => new Map(results.map(result => [result.matchId, result]));
const validScore = result => Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
const pointsFor = (match, result, clubId) => {
  const home = match.home === clubId;
  const goals = home ? result.homeGoals : result.awayGoals;
  const against = home ? result.awayGoals : result.homeGoals;
  return goals > against ? 3 : goals < against ? 0 : 1;
};
const goalDifferenceFor = (match, result, clubId) =>
  match.home === clubId ? result.homeGoals - result.awayGoals : result.awayGoals - result.homeGoals;
function compareRows(a, b, fixtures = [], results = new Map()) {
  const basic = b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
  if (basic) return basic;
  let aPoints = 0, bPoints = 0;
  for (const match of fixtures) {
    if (!((match.home === a.clubId && match.away === b.clubId) || (match.home === b.clubId && match.away === a.clubId))) continue;
    const result = results.get(match.id);
    if (!validScore(result)) continue;
    aPoints += pointsFor(match, result, a.clubId);
    bPoints += pointsFor(match, result, b.clubId);
  }
  if (aPoints !== bPoints) return bPoints - aPoints;
  return a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR");
}

function makeFixture(id, phase, round, home, away, date, seasonYear, options = {}) {
  const fixture = {
    id: id.replace("2027", String(seasonYear)), competitionId: ID, phase, round, home, away,
    homeName: CLUBS.get(home)?.name ?? home, awayName: CLUBS.get(away)?.name ?? away,
    date: date.replace("2027", String(seasonYear)), status: "scheduled",
    homeGoals: null, awayGoals: null,
    dateSource: options.dateSource ?? "official-detailed-table"
  };
  if (options.time) fixture.time = options.time;
  if (options.venue) fixture.venue = options.venue;
  if (options.leg) fixture.leg = options.leg;
  if (options.allowPenalties) fixture.allowPenalties = true;
  if (options.dateWindow) fixture.dateWindow = options.dateWindow.map(day => day.replace("2027", String(seasonYear)));
  return fixture;
}
const FIRST = RAW.map((item, index) => makeFixture(
  "paranaense-2027-first-" + String(index + 1).padStart(2, "0"),
  "first", Math.floor(index / 6) + 1, item[2], item[3], item[0], 2027,
  { time: item[1], venue: item[4] }
));
function standings(clubIds, fixtures, results) {
  const rows = new Map(clubIds.map(id => [id, emptyRow(CLUBS.get(id))]));
  for (const match of fixtures) {
    const result = results.get(match.id);
    if (!validScore(result)) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (!home || !away) continue;
    home.played++; away.played++;
    home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
    home.yellowCards += Number(result.homeYellowCards ?? 0);
    away.yellowCards += Number(result.awayYellowCards ?? 0);
    home.redCards += Number(result.homeRedCards ?? 0);
    away.redCards += Number(result.awayRedCards ?? 0);
    if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
    else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
    else { home.draws++; away.draws++; home.points++; away.points++; }
  }
  return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst })).sort((a, b) => compareRows(a, b, fixtures, results));
}
function campaignStandings(clubIds, fixtures, results) {
  return standings(clubIds, fixtures.filter(match => validScore(results.get(match.id))), results);
}
function withResults(fixtures, results) {
  return fixtures.map(match => ({
    ...match,
    ...(validScore(results.get(match.id)) ? { ...results.get(match.id), status: "played" } : {})
  }));
}
function phaseState(fixtures, results, complete) {
  if (!fixtures.length) return "pending";
  if (complete) return "completed";
  return fixtures.some(match => validScore(results.get(match.id))) ? "in-progress" : "scheduled";
}
function resolveTie(first, second, results) {
  const a = results.get(first.id), b = results.get(second.id);
  if (!validScore(a) || !validScore(b)) return null;
  const home = pointsFor(first, a, first.home) + pointsFor(second, b, first.home);
  const away = pointsFor(first, a, first.away) + pointsFor(second, b, first.away);
  const homeDiff = goalDifferenceFor(first, a, first.home) + goalDifferenceFor(second, b, first.home);
  const awayDiff = goalDifferenceFor(first, a, first.away) + goalDifferenceFor(second, b, first.away);
  if (home > away || (home === away && homeDiff > awayDiff)) return { winner: first.home, loser: first.away };
  if (away > home || (home === away && awayDiff > homeDiff)) return { winner: first.away, loser: first.home };
  if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
    return b.homePenalties > b.awayPenalties
      ? { winner: second.home, loser: second.away }
      : { winner: second.away, loser: second.home };
  }
  return null;
}
function makeTie(prefix, phase, round, lower, higher, seasonYear, dates) {
  return [
    makeFixture(prefix + "-01", phase, round, lower, higher, dates[0], seasonYear, {
      leg: 1, dateSource: "generated-window", dateWindow: dates.slice(0, 1)
    }),
    makeFixture(prefix + "-02", phase, round + 1, higher, lower, dates[1], seasonYear, {
      leg: 2, allowPenalties: true, dateSource: "generated-window", dateWindow: dates.slice(1, 2)
    })
  ];
}
function orderByCampaign(ids, fixtures, results) {
  const table = campaignStandings(ids, fixtures, results);
  const rank = new Map(table.map((row, index) => [row.clubId, index]));
  return [...ids].sort((a, b) => (rank.get(a) ?? 99) - (rank.get(b) ?? 99));
}

export function createParanaenseSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const first = FIRST.map(match => ({
    ...match,
    date: match.date.replace("2027", String(seasonYear)),
    id: match.id.replace("2027", String(seasonYear))
  }));
  const matchEngine = createMatchEngine(savedResults);
  const getResults = () => matchEngine.getResults();
  const getMap = () => resultMap(getResults());
  const groups = [
    { id: "A", name: "Grupo A", clubIds: [...GROUPS.A] },
    { id: "B", name: "Grupo B", clubIds: [...GROUPS.B] }
  ];

  function getProgress() {
    const results = getMap();
    const firstDone = first.every(match => validScore(results.get(match.id)));
    const tableA = standings(GROUPS.A, first, results);
    const tableB = standings(GROUPS.B, first, results);
    const overall = standings([...GROUPS.A, ...GROUPS.B], first, results);
    const qualifiedA = firstDone ? tableA.slice(0, 4).map(row => row.clubId) : [];
    const qualifiedB = firstDone ? tableB.slice(0, 4).map(row => row.clubId) : [];
    const qualified = [...qualifiedA, ...qualifiedB];
    const lowerFour = firstDone
      ? [...tableA.slice(4), ...tableB.slice(4)].sort((a, b) => compareRows(a, b, first, results)).map(row => row.clubId)
      : [];
    const campaignFixtures = [...first];
    let quarters = [], quarterResults = [], semis = [], semiResults = [], final = [], finalResult = null;
    let descent = [], descentResults = [];

    if (firstDone) {
      const pairs = [
        [qualifiedA[3], qualifiedA[0], "C"],
        [qualifiedA[2], qualifiedA[1], "D"],
        [qualifiedB[3], qualifiedB[0], "E"],
        [qualifiedB[2], qualifiedB[1], "F"]
      ];
      for (const [lower, higher, group] of pairs) {
        quarters.push(...makeTie("paranaense-2027-quarter-" + group, "quarterfinal", 10 + quarters.length, lower, higher, seasonYear, ["2027-01-27", "2027-01-31"]));
      }
      const descentPairs = [[lowerFour[3], lowerFour[0]], [lowerFour[2], lowerFour[1]]];
      descentPairs.forEach((pair, index) => {
        descent.push(...makeTie("paranaense-2027-descent-" + (index + 1), "descent", 30 + index * 2, pair[0], pair[1], seasonYear, ["2027-01-27", "2027-01-31"]));
      });
      quarterResults = Array.from({ length: 4 }, (_, index) =>
        resolveTie(quarters[index * 2], quarters[index * 2 + 1], results));
      descentResults = Array.from({ length: 2 }, (_, index) =>
        resolveTie(descent[index * 2], descent[index * 2 + 1], results));
      const quartersDone = quarterResults.every(Boolean);
      if (quartersDone) {
        const semiPairs = [
          [quarterResults[0].winner, quarterResults[1].winner],
          [quarterResults[2].winner, quarterResults[3].winner]
        ];
        for (let index = 0; index < semiPairs.length; index++) {
          const ordered = orderByCampaign(semiPairs[index], campaignFixtures.concat(quarters), results);
          semis.push(...makeTie("paranaense-2027-semi-" + (index + 1), "semifinal", 20 + index * 2, ordered[1], ordered[0], seasonYear, ["2027-02-14", "2027-02-21"]));
        }
        semiResults = [resolveTie(semis[0], semis[1], results), resolveTie(semis[2], semis[3], results)];
      }
      const semisDone = semiResults.length === 2 && semiResults.every(Boolean);
      if (semisDone) {
        const finalists = semiResults.map(result => result.winner);
        const ordered = orderByCampaign(finalists, campaignFixtures.concat(quarters, semis), results);
        final = makeTie("paranaense-2027-final", "final", 24, ordered[1], ordered[0], seasonYear, ["2027-02-28", "2027-03-07"]);
        finalResult = resolveTie(final[0], final[1], results);
      }
    }

    const descentDone = descentResults.length === 2 && descentResults.every(Boolean);
    const quartersDone = quarterResults.length === 4 && quarterResults.every(Boolean);
    const semisDone = semiResults.length === 2 && semiResults.every(Boolean);
    const competitionComplete = Boolean(finalResult && descentDone);
    const qfLosers = quarterResults.filter(Boolean).map(result => result.loser);
    const semiLosers = semiResults.filter(Boolean).map(result => result.loser);
    const relegated = descentDone ? descentResults.map(result => result.loser) : [];
    const preserved = descentDone ? descentResults.map(result => result.winner) : [];
    const ranking = competitionComplete ? [
      finalResult.winner, finalResult.loser,
      ...orderByCampaign(semiLosers, campaignFixtures.concat(quarters, semis), results),
      ...orderByCampaign(qfLosers, campaignFixtures.concat(quarters), results),
      ...orderByCampaign(preserved, first, results),
      ...orderByCampaign(relegated, first, results)
    ] : null;
    const interiorClubs = new Set(["londrina","cianorte","maringa","operario-pr","azuriz","foz-do-iguacu","fc-cascavel","paranavai"]);
    const interiorChampion = competitionComplete ? ranking.find(clubId => interiorClubs.has(clubId)) ?? null : null;
    const phases = [
      { id: "first", name: "Primeira fase — grupos cruzados", state: phaseState(first, results, firstDone), matches: withResults(first, results), note: "Dois grupos de seis; cada clube enfrenta os seis adversários do grupo oposto, em turno único." },
      { id: "quarterfinal", name: "Quartas de final — ida e volta", state: phaseState(quarters, results, quartersDone), matches: withResults(quarters, results), note: "Dentro de cada grupo: 1º x 4º e 2º x 3º. O melhor colocado decide em casa." },
      { id: "semifinal", name: "Semifinais — ida e volta", state: phaseState(semis, results, semisDone), matches: withResults(semis, results), note: "Vencedor do Grupo C x vencedor do Grupo D; vencedor do Grupo E x vencedor do Grupo F." },
      { id: "final", name: "Final — ida e volta", state: phaseState(final, results, Boolean(finalResult)), matches: withResults(final, results), note: "Decisão em dois jogos; o clube de melhor campanha acumulada decide em casa." },
      { id: "descent", name: "Descenso — permanência na 1ª divisão", state: phaseState(descent, results, descentDone), matches: withResults(descent, results), note: "Os quatro clubes não classificados às quartas são ranqueados pela campanha da primeira fase: 1º x 4º e 2º x 3º. Os vencedores permanecem; os derrotados caem para a 2ª divisão de 2028." }
    ];
    return {
      phases, firstPhaseComplete: firstDone, qualified, relegated,
      champion: finalResult?.winner ?? null, runnerUp: finalResult?.loser ?? null,
      finalRanking: ranking, finalRankingTable: ranking?.map((clubId, index) => ({ clubId, position: index + 1 })) ?? null,
      competitionComplete, interiorChampion, firstPhaseStandings: overall,
      groupStandings: { A: tableA, B: tableB },
      descentRanking: lowerFour,
      quarterFinalWinners: quarterResults.filter(Boolean).map(result => result.winner),
      semifinalWinners: semiResults.filter(Boolean).map(result => result.winner)
    };
  }

  const getAvailableMatches = () => getProgress().phases.flatMap(phase => phase.matches ?? []);
  function recordMatchResult(matchId, input = {}) {
    const match = getAvailableMatches().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = getMap();
    const hasPenalties = Number.isInteger(input.homePenalties) && Number.isInteger(input.awayPenalties);
    if (match.leg === 1 && hasPenalties) return { ok: false, reason: "penalties-only-in-return-leg" };
    if (match.leg === 2) {
      const firstLeg = getAvailableMatches().find(item => item.id === match.id.replace(/-02$/, "-01"));
      const firstResult = firstLeg ? results.get(firstLeg.id) : null;
      if (!validScore(firstResult)) return { ok: false, reason: "first-leg-not-played" };
      const clubsInTie = [firstLeg.home, firstLeg.away];
      const points = clubsInTie.map(clubId => pointsFor(firstLeg, firstResult, clubId) + pointsFor(match, input, clubId));
      const goalDifference = clubsInTie.map(clubId => goalDifferenceFor(firstLeg, firstResult, clubId) + goalDifferenceFor(match, input, clubId));
      const tied = points[0] === points[1] && goalDifference[0] === goalDifference[1];
      if (tied && !hasPenalties) return { ok: false, reason: "aggregate-tie-requires-penalties" };
      if (!tied && hasPenalties) return { ok: false, reason: "penalties-not-required" };
    } else if (hasPenalties) {
      return { ok: false, reason: "penalties-only-in-return-leg" };
    }
    const existing = results.has(matchId);
    if (existing) {
      const laterPhases = {
        first: ["quarterfinal", "semifinal", "final", "descent"],
        quarterfinal: ["semifinal", "final"],
        semifinal: ["final"],
        descent: [],
        final: []
      };
      const later = new Set(laterPhases[match.phase] ?? []);
      if (getAvailableMatches().some(item => later.has(item.phase) && results.has(item.id))) {
        return { ok: false, reason: "dependent-results-exist" };
      }
    }
    return matchEngine.record(match, input);
  }

  return Object.freeze({
    getFixtures: () => withResults(first, getMap()),
    getAvailableMatches, recordMatchResult, getResults, getProgress,
    getGroups: () => groups.map(group => ({ ...group, clubIds: [...group.clubIds] })),
    getStandings: groupId => {
      const progress = getProgress();
      return groupId === "A" || groupId === "B" ? progress.groupStandings[groupId] : progress.firstPhaseStandings;
    },
    getTopScorers: () => [],
    getStatistics: () => ({
      matches: 54, firstPhaseMatches: 36, quarterFinalMatches: 8,
      semiFinalMatches: 4, finalMatches: 2, descentMatches: 4,
      matchesPlayed: getResults().length, matchesRemaining: Math.max(0, 54 - getResults().length), clubs: 12
    }),
    getRules: () => ({
      firstPhase: { groups: 2, clubsPerGroup: 6, rounds: 6, matches: 36, qualifiersPerGroup: 4 },
      quarterFinals: { pairings: ["1º A x 4º A", "2º A x 3º A", "1º B x 4º B", "2º B x 3º B"], legs: 2, higherSeedHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
      semiFinals: { pairings: ["vencedor C x vencedor D", "vencedor E x vencedor F"], legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
      final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
      descent: { clubs: 4, pairings: ["1º do ranking x 4º do ranking", "2º do ranking x 3º do ranking"], legs: 2, winnersRemain: true, losersRelegated: 2 },
      relegation: { places: 2, destination: "paranaense-2-divisao-2028" },
      interiorChampion: { rule: "clube não sediado em Curitiba e Região Metropolitana mais bem colocado na classificação geral" },
      tiebreakers: ["points", "wins", "goalDifference", "goalsFor", "headToHead", "redCards", "yellowCards"]
    }),
    getNationalPlaces: () => ({
      status: "subject-to-final-ranking-and-national-rules",
      note: "O REC da FPF determina que as vagas da Copa do Brasil e da Série D de 2028 dependem das vagas disponibilizadas pela CBF e da classificação final; nenhuma vaga foi presumida."
    }),
    getCoverage: () => "FPF — Regulamento Específico do Paranaense 2027 (23/11/2026) e Tabela Desmembrada da 1ª à 6ª rodada homologada em 17/12/2026. Os 36 confrontos da primeira fase usam datas, mandos, horários e estádios publicados. As datas das fases eliminatórias são janelas geradas pelo Manager2027 dentro da vigência oficial de 06/01 a 07/03/2027, sem inventar horários ou locais."
  });
}
