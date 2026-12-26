import { getClubsForCompetition } from "../data/clubs.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "copa-do-nordeste-2027";
const GROUPS = {
  A: ["crb", "vitoria", "fortaleza", "sport", "iape"],
  B: ["asa", "jacuipense", "ceara", "nautico", "maranhao"],
  C: ["botafogo-pb", "piaui", "america-rn", "sergipe", "floresta"],
  D: ["sousa", "atletico-pi", "abc", "confianca", "juazeirense"]
};
const CLUBS = new Map(getClubsForCompetition(ID).map(club => [club.id, club]));
const DATES = {
  group: ["2027-03-24", "2027-03-31", "2027-04-07", "2027-04-14", "2027-04-21"],
  quarter: "2027-04-28",
  semi: ["2027-05-12", "2027-05-19"],
  final: ["2027-06-02", "2027-06-09"]
};
const resultsMap = results => new Map(results.map(result => [result.matchId, result]));
const played = (match, results) => {
  const result = results.get(match.id);
  return !!result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals);
};
const row = club => ({ clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 });
function fixture(key, phase, round, home, away, date, year, extra = {}) {
  return { id: (ID + "-" + key).replaceAll("2027", String(year)), competitionId: ID, phase, round, home, away, homeName: CLUBS.get(home)?.name ?? home, awayName: CLUBS.get(away)?.name ?? away, date: String(year) + date.slice(4), dateSource: "manager-generated-window", status: "scheduled", homeGoals: null, awayGoals: null, ...extra };
}
function makeGroupFixtures(year) {
  const matches = [];
  for (const [left, right] of [["A", "B"], ["C", "D"]]) {
    for (let round = 0; round < 5; round++) {
      for (let index = 0; index < 5; index++) {
        let home = GROUPS[left][index], away = GROUPS[right][(index + round) % 5];
        if ((round + index) % 2) [home, away] = [away, home];
        matches.push(fixture("group-" + left + right + "-" + (round + 1) + "-" + (index + 1), "group", round + 1, home, away, DATES.group[round], year, { groupPair: left + right }));
      }
    }
  }
  return matches;
}
function standings(matches, results, clubIds) {
  const rows = new Map(clubIds.map(id => [id, row(CLUBS.get(id))]));
  for (const match of matches) {
    const result = results.get(match.id);
    if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (home) {
      home.played++; home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      home.yellowCards += Number(result.homeYellowCards ?? 0); home.redCards += Number(result.homeRedCards ?? 0);
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; }
      else if (result.homeGoals < result.awayGoals) home.losses++;
      else { home.draws++; home.points++; }
    }
    if (away) {
      away.played++; away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      away.yellowCards += Number(result.awayYellowCards ?? 0); away.redCards += Number(result.awayRedCards ?? 0);
      if (result.awayGoals > result.homeGoals) { away.wins++; away.points += 3; }
      else if (result.awayGoals < result.homeGoals) away.losses++;
      else { away.draws++; away.points++; }
    }
  }
  return [...rows.values()].map(item => ({ ...item, goalDifference: item.goalsFor - item.goalsAgainst }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR"));
}
function phaseState(matches, results, complete) {
  if (!matches.length) return "pending";
  if (matches.every(match => played(match, results))) return complete ? "completed" : "awaiting-tiebreak";
  return matches.some(match => played(match, results)) ? "in-progress" : "scheduled";
}
function withResults(matches, results) {
  return matches.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) }));
}
function winner(match, results) {
  const result = results.get(match.id);
  if (!result) return null;
  if (result.homeGoals !== result.awayGoals) return result.homeGoals > result.awayGoals ? { winner: match.home, loser: match.away } : { winner: match.away, loser: match.home };
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) return result.homePenalties > result.awayPenalties ? { winner: match.home, loser: match.away } : { winner: match.away, loser: match.home };
  return null;
}
function aggregateWinner(first, second, results) {
  const a = results.get(first.id), b = results.get(second.id);
  if (!a || !b) return null;
  const homeGoals = a.homeGoals + b.awayGoals, awayGoals = a.awayGoals + b.homeGoals;
  if (homeGoals !== awayGoals) return homeGoals > awayGoals ? { winner: first.home, loser: first.away } : { winner: first.away, loser: first.home };
  if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) return b.homePenalties > b.awayPenalties ? { winner: second.home, loser: second.away } : { winner: second.away, loser: second.home };
  return null;
}
function campaignOrder(groups) {
  return Object.values(groups).flat().sort((a, b) => b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR"));
}
export function createCopaDoNordesteSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const groupMatches = makeGroupFixtures(seasonYear), engine = createMatchEngine(savedResults);
  const getResults = () => engine.getResults(), map = () => resultsMap(getResults());
  const date = (value) => String(seasonYear) + value.slice(4);
  function progress() {
    const results = map();
    const tables = Object.fromEntries(Object.entries(GROUPS).map(([group, ids]) => [group, standings(groupMatches.filter(match => match.groupPair.includes(group)), results, ids)]));
    const groupsDone = groupMatches.every(match => played(match, results));
    const quarterMatches = groupsDone ? [["A", "B"], ["B", "A"], ["C", "D"], ["D", "C"]].map(([a, b], index) => fixture("quarter-" + (index + 1), "quarterfinal", 6, tables[a][0].clubId, tables[b][1].clubId, DATES.quarter, seasonYear, { allowPenalties: true })) : [];
    const quarterWinners = quarterMatches.map(match => winner(match, results));
    const quartersDone = quarterMatches.length === 4 && quarterWinners.every(Boolean);
    const campaign = campaignOrder(tables);
    const seed = new Map(campaign.map((item, index) => [item.clubId, index]));
    const semiPairs = quartersDone ? [[quarterWinners[0].winner, quarterWinners[3].winner], [quarterWinners[1].winner, quarterWinners[2].winner]] : [];
    const semiMatches = semiPairs.flatMap(([one, two], index) => {
      const better = seed.get(one) < seed.get(two) ? one : two, other = better === one ? two : one;
      return [
        fixture("semi-" + (index + 1) + "-1", "semifinal", 7, other, better, DATES.semi[0], seasonYear, { leg: 1 }),
        fixture("semi-" + (index + 1) + "-2", "semifinal", 8, better, other, DATES.semi[1], seasonYear, { leg: 2, allowPenalties: true })
      ];
    });
    const semiWinners = semiMatches.length ? [aggregateWinner(semiMatches[0], semiMatches[1], results), aggregateWinner(semiMatches[2], semiMatches[3], results)] : [];
    const semisDone = semiWinners.length === 2 && semiWinners.every(Boolean);
    const finalMatches = semisDone ? (() => {
      const [one, two] = semiWinners.map(item => item.winner), better = seed.get(one) < seed.get(two) ? one : two, other = better === one ? two : one;
      return [
        fixture("final-1", "final", 9, other, better, DATES.final[0], seasonYear, { leg: 1 }),
        fixture("final-2", "final", 10, better, other, DATES.final[1], seasonYear, { leg: 2, allowPenalties: true })
      ];
    })() : [];
    const champion = finalMatches.length ? aggregateWinner(finalMatches[0], finalMatches[1], results) : null;
    const phases = [
      { id: "group", name: "Fase de grupos — cruzamento entre chaves", state: phaseState(groupMatches, results, groupsDone), matches: withResults(groupMatches, results), note: "Quatro grupos de cinco; A x B e C x D, turno único, cinco rodadas." },
      { id: "quarterfinal", name: "Quartas de final — jogo único", state: phaseState(quarterMatches, results, quartersDone), matches: withResults(quarterMatches, results), note: "1º de cada grupo enfrenta o 2º do grupo cruzado; mando dos líderes; empate nos pênaltis." },
      { id: "semifinal", name: "Semifinais — ida e volta", state: phaseState(semiMatches, results, semisDone), matches: withResults(semiMatches, results), note: "Cruzamento: vencedor QF1 x vencedor QF4; vencedor QF2 x vencedor QF3. Melhor campanha decide em casa." },
      { id: "final", name: "Final — ida e volta", state: phaseState(finalMatches, results, !!champion), matches: withResults(finalMatches, results), note: "Melhor campanha decide o segundo jogo; empate no agregado vai aos pênaltis." }
    ];
    const finalRanking = champion ? [champion.winner, champion.loser, ...semiWinners.map(item => item.loser), ...quarterWinners.map(item => item.loser), ...Object.values(tables).flatMap(table => table.slice(2).map(item => item.clubId))] : null;
    return { phases, groups: tables, firstPhaseComplete: groupsDone, qualified: groupsDone ? Object.values(tables).flatMap(table => table.slice(0, 2).map(item => item.clubId)) : [], champion: champion?.winner ?? null, runnerUp: champion?.loser ?? null, finalRanking, competitionComplete: !!champion };
  }
  const available = () => progress().phases.flatMap(phase => phase.matches);
  function recordMatchResult(matchId, input) {
    const match = available().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = map(), hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
    if (hasPenalties && !match.allowPenalties) return { ok: false, reason: "penalties-not-allowed" };
    if (hasPenalties && match.phase === "quarterfinal" && input.homeGoals !== input.awayGoals) return { ok: false, reason: "penalties-require-draw" };
    if (match.phase === "semifinal" || match.phase === "final") {
      if (match.leg === 2) {
        const firstLeg = results.get((ID + "-" + match.phase + "-" + match.id.split("-").slice(-2, -1)[0] + "-1").replaceAll("2027", String(seasonYear))) ||
          results.get((ID + "-" + match.phase + "-" + match.id.split("-").at(-2) + "-1").replaceAll("2027", String(seasonYear)));
        const firstId = match.id.replace(/-2$/, "-1");
        const first = results.get(firstId);
        if (!first) return { ok: false, reason: "first-leg-required" };
        const aggregateHome = first.homeGoals + input.awayGoals, aggregateAway = first.awayGoals + input.homeGoals;
        if (hasPenalties && aggregateHome !== aggregateAway) return { ok: false, reason: "penalties-require-aggregate-draw" };
        if (!hasPenalties && aggregateHome === aggregateAway) return { ok: false, reason: "aggregate-draw-requires-penalties" };
      } else if (hasPenalties) return { ok: false, reason: "penalties-not-allowed-first-leg" };
    }
    return engine.record(match, input);
  }
  return Object.freeze({
    getFixtures: () => groupMatches.map(match => ({ ...match })),
    getAvailableMatches: available,
    recordMatchResult,
    getResults,
    getProgress: progress,
    getGroups: () => Object.entries(GROUPS).map(([id, clubIds]) => ({ id, name: "Grupo " + id, clubIds: [...clubIds] })),
    getStandings: group => { const tables = progress().groups; return group ? tables[group] ?? [] : Object.values(tables).flat(); },
    getTopScorers: () => [],
    getStatistics: () => ({ matches: 60, groupMatches: 50, quarterfinalMatches: 4, semifinalMatches: 4, finalMatches: 2, matchesPlayed: getResults().length, matchesRemaining: Math.max(0, 60 - getResults().length), clubs: 20 }),
    getRules: () => ({ firstPhase: { type: "four-crossed-groups-single-round-robin", clubs: 20, groups: 4, clubsPerGroup: 5, rounds: 5, matches: 50, qualifiersPerGroup: 2 }, quarterfinal: { type: "single-match", pairings: "1º A x 2º B; 1º B x 2º A; 1º C x 2º D; 1º D x 2º C", higherSeedHome: true, tie: "penalties" }, semifinal: { type: "two-legs", tie: "aggregate-goals-then-penalties", higherSeedHomeSecondLeg: true }, final: { type: "two-legs", tie: "aggregate-goals-then-penalties", higherSeedHomeSecondLeg: true }, totalMatches: 60 }),
    getNationalPlaces: () => { const state = progress(); return state.competitionComplete ? { status: "determined", places: { copaDoBrasil2028: { clubs: [state.champion], required: 1, status: "champion-direct-qualification-to-third-stage", basis: "2026 competition reference; 2027 REC pending" } } } : { status: "awaiting-champion", places: {} }; },
    getCoverage: () => "20 participantes reportados para 2027; relação e REC ainda aguardam homologação da CBF. Grupos e confrontos provisórios gerados pelo Manager2027. Calendário oficial: 24/03 a 13/06/2027. Formato de referência: REC Copa do Nordeste 2026 (CBF)."
  });
}
