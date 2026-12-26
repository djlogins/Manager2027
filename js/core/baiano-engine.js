import { baiano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "baiano-2027";
const CLUBS = new Map(baiano2027Clubs.map(club => [club.id, club]));
const clone = value => JSON.parse(JSON.stringify(value));
const shiftYear = (date, year) => String(year) + date.slice(4);
const addDays = (date, days) => {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
const ROUNDS = [
  [["vitoria","feira-forte"],["fluminense-de-feira","juazeirense"],["jequie","galicia"],["bahia","ssa"],["porto-ba","jacuipense"]],
  [["feira-forte","jequie"],["jacuipense","bahia"],["ssa","fluminense-de-feira"],["galicia","porto-ba"],["juazeirense","vitoria"]],
  [["jequie","bahia"],["jacuipense","ssa"],["fluminense-de-feira","galicia"],["vitoria","porto-ba"],["juazeirense","feira-forte"]],
  [["jequie","ssa"],["porto-ba","fluminense-de-feira"],["vitoria","jacuipense"],["galicia","feira-forte"],["bahia","juazeirense"]],
  [["fluminense-de-feira","jequie"],["bahia","vitoria"],["feira-forte","porto-ba"],["jacuipense","juazeirense"],["ssa","galicia"]],
  [["feira-forte","fluminense-de-feira"],["porto-ba","bahia"],["juazeirense","ssa"],["galicia","jacuipense"],["vitoria","jequie"]],
  [["fluminense-de-feira","vitoria"],["bahia","galicia"],["jacuipense","feira-forte"],["jequie","juazeirense"],["ssa","porto-ba"]],
  [["feira-forte","bahia"],["jacuipense","fluminense-de-feira"],["porto-ba","jequie"],["juazeirense","galicia"],["vitoria","ssa"]],
  [["bahia","fluminense-de-feira"],["jequie","jacuipense"],["juazeirense","porto-ba"],["ssa","feira-forte"],["galicia","vitoria"]]
];
const ROUND_WINDOWS = [
  ["2027-01-09","2027-01-10"],
  ["2027-01-12","2027-01-14"],
  ["2027-01-16","2027-01-17"],
  ["2027-01-19","2027-01-21"],
  ["2027-01-23","2027-01-24"],
  ["2027-01-30","2027-01-31"],
  ["2027-02-06","2027-02-07"],
  ["2027-02-13","2027-02-14"],
  ["2027-02-21","2027-02-21"]
];
const EXACT_DATES = [
  ["2027-01-09","2027-01-09","2027-01-09","2027-01-10","2027-01-10"],
  ["2027-01-12","2027-01-13","2027-01-13","2027-01-14","2027-01-14"],
  ["2027-01-16","2027-01-16","2027-01-17","2027-01-17","2027-01-17"],
  ["2027-01-19","2027-01-20","2027-01-20","2027-01-20","2027-01-21"],
  null,null,null,null,
  ["2027-02-21","2027-02-21","2027-02-21","2027-02-21","2027-02-21"]
];
function makeFixture(id, phase, round, home, away, date, seasonYear, extra = {}) {
  return {
    id: id.replaceAll("2027", String(seasonYear)),
    competitionId: COMPETITION_ID,
    phase, round, home, away,
    homeName: CLUBS.get(home)?.name ?? home,
    awayName: CLUBS.get(away)?.name ?? away,
    date: shiftYear(date, seasonYear),
    status: "scheduled",
    homeGoals: null, awayGoals: null,
    dateSource: extra.dateSource ?? "official-base",
    ...(extra.dateWindow ? { dateWindow: extra.dateWindow.map(value => shiftYear(value, seasonYear)) } : {}),
    ...(extra.venue ? { venue: extra.venue } : {}),
    ...(extra.city ? { city: extra.city } : {}),
    ...(extra.allowPenalties ? { allowPenalties: true } : {})
  };
}
function firstPhaseFixtures(seasonYear) {
  return ROUNDS.flatMap((games, roundIndex) => games.map(([home, away], matchIndex) => {
    const window = ROUND_WINDOWS[roundIndex];
    const exact = EXACT_DATES[roundIndex]?.[matchIndex];
    const round = roundIndex + 1;
    return makeFixture(
      `baiano-2027-r${round}-${matchIndex + 1}`, "first", round, home, away,
      exact ?? window[0], seasonYear,
      { dateSource: exact ? "official-detailed" : "official-window", dateWindow: window }
    );
  }));
}
function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 };
}
function resultMap(results) { return new Map(results.map(item => [item.matchId, item])); }
function hasScore(results, match) {
  const result = results.get(match.id);
  return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
}
function singleWinner(match, results) {
  const result = results.get(match.id);
  if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) return null;
  if (result.homeGoals > result.awayGoals) return { winner: match.home, loser: match.away };
  if (result.awayGoals > result.homeGoals) return { winner: match.away, loser: match.home };
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
    return result.homePenalties > result.awayPenalties
      ? { winner: match.home, loser: match.away, decidedBy: "penalties" }
      : { winner: match.away, loser: match.home, decidedBy: "penalties" };
  }
  return null;
}
function stateOf(matches, results, resolver = null) {
  if (!matches.length) return "pending";
  if (!matches.every(match => hasScore(results, match))) return matches.some(match => hasScore(results, match)) ? "in-progress" : "scheduled";
  return resolver && !resolver() ? "awaiting-tiebreak" : "completed";
}
function directStats(aId, bId, fixtures, results) {
  const matches = fixtures.filter(match => [match.home, match.away].includes(aId) && [match.home, match.away].includes(bId) && hasScore(results, match));
  let aPoints = 0, bPoints = 0, aGoals = 0, bGoals = 0;
  for (const match of matches) {
    const result = results.get(match.id);
    const aHome = match.home === aId;
    const aFor = aHome ? result.homeGoals : result.awayGoals;
    const bFor = aHome ? result.awayGoals : result.homeGoals;
    aGoals += aFor; bGoals += bFor;
    if (aFor > bFor) aPoints += 3;
    else if (aFor < bFor) bPoints += 3;
    else { aPoints++; bPoints++; }
  }
  return { points: aPoints - bPoints, goalDifference: aGoals - bGoals };
}
function compareRows(a, b, fixtures, results, includeDirect = true) {
  const primary = b.points - a.points || b.wins - a.wins || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
  if (primary) return primary;
  if (includeDirect) {
    const direct = directStats(a.clubId, b.clubId, fixtures, results);
    if (direct.points || direct.goalDifference) return direct.points ? -direct.points : -direct.goalDifference;
  }
  return a.redCards - b.redCards || a.yellowCards - b.yellowCards || a.clubName.localeCompare(b.clubName, "pt-BR");
}
function buildTable(clubIds, fixtures, results) {
  const rows = new Map(clubIds.map(id => [id, emptyRow(CLUBS.get(id))]));
  for (const match of fixtures) {
    const result = results.get(match.id);
    if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (!home || !away) continue;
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
    .sort((a, b) => compareRows(a, b, fixtures, results));
}
function campaignTable(firstTable, semiMatches, results) {
  const rows = new Map(firstTable.map(row => [row.clubId, { ...row }]));
  for (const match of semiMatches) {
    const result = results.get(match.id);
    if (!result) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    for (const [row, gf, ga, yellow, red] of [
      [home, result.homeGoals, result.awayGoals, result.homeYellowCards, result.homeRedCards],
      [away, result.awayGoals, result.homeGoals, result.awayYellowCards, result.awayRedCards]
    ]) {
      row.played++; row.goalsFor += gf; row.goalsAgainst += ga;
      row.yellowCards += Number(yellow ?? 0); row.redCards += Number(red ?? 0);
      if (gf > ga) { row.wins++; row.points += 3; }
      else if (gf < ga) row.losses++;
      else { row.draws++; row.points++; }
      row.goalDifference = row.goalsFor - row.goalsAgainst;
    }
  }
  return [...rows.values()].sort((a,b) => compareRows(a,b,[],new Map(),false));
}
function makeKnockoutFixture(id, phase, round, home, away, date, seasonYear, window) {
  return makeFixture(id, phase, round, home, away, date, seasonYear, { dateSource: "official-window", dateWindow: window, allowPenalties: true });
}
export function createBaianoSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const first = firstPhaseFixtures(seasonYear);
  const matchEngine = createMatchEngine(savedResults);
  const getResults = () => matchEngine.getResults();
  function getProgress() {
    const results = resultMap(getResults());
    const firstTable = buildTable(baiano2027Clubs.map(club => club.id), first, results);
    const firstComplete = first.every(match => hasScore(results, match));
    const qualifiers = firstComplete ? firstTable.slice(0,4).map(row => row.clubId) : [];
    const relegated = firstComplete ? firstTable.slice(-2).map(row => row.clubId) : null;
    const semi = firstComplete ? [
      makeKnockoutFixture("baiano-2027-semi-1", "semifinal", 10, qualifiers[0], qualifiers[3], "2027-02-27", seasonYear, ["2027-02-27","2027-02-28"]),
      makeKnockoutFixture("baiano-2027-semi-2", "semifinal", 10, qualifiers[1], qualifiers[2], "2027-02-27", seasonYear, ["2027-02-27","2027-02-28"])
    ] : [];
    const semiWinners = semi.map(match => singleWinner(match, results));
    const semiComplete = semi.length === 2 && semiWinners.every(Boolean);
    const semiPlayed = semi.length === 2 && semi.every(match => hasScore(results, match));
    const campaign = semiPlayed ? campaignTable(firstTable, semi, results) : firstTable;
    let final = [];
    if (semiComplete) {
      const ordered = [...semiWinners].map(item => item.winner);
      const host = campaign.find(row => ordered.includes(row.clubId))?.clubId ?? ordered[0];
      const away = ordered.find(id => id !== host);
      final = [makeKnockoutFixture("baiano-2027-final", "final", 11, host, away, "2027-03-06", seasonYear, ["2027-03-06","2027-03-07"])];
    }
    const finalWinner = final.length ? singleWinner(final[0], results) : null;
    const semiLosers = semiWinners.filter(Boolean).map(item => item.loser);
    const semiLoserOrder = campaign.filter(row => semiLosers.includes(row.clubId)).map(row => row.clubId);
    const finalRanking = finalWinner ? [
      finalWinner.winner, finalWinner.loser, ...semiLoserOrder,
      ...firstTable.filter(row => !qualifiers.includes(row.clubId)).map(row => row.clubId)
    ] : null;
    const finalComplete = Boolean(finalWinner);
    const firstPhaseState = stateOf(first, results);
    const semiState = stateOf(semi, results, () => semiComplete);
    const finalState = stateOf(final, results, () => finalComplete);
    const fixturesWithResults = matches => matches.map(match => ({
      ...match,
      ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {})
    }));
    const phases = [
      { id: "first", name: "1ª fase — turno único", state: firstPhaseState, matches: fixturesWithResults(first), note: "Dez clubes, nove rodadas e 45 partidas. Os quatro primeiros avançam; os dois últimos são rebaixados." },
      { id: "semifinal", name: "Semifinais — jogo único", state: semiState, matches: fixturesWithResults(semi), note: firstComplete ? "1º x 4º e 2º x 3º, com mando dos dois melhores da primeira fase. Empate decidido nos pênaltis." : "Aguardando a conclusão da primeira fase." },
      { id: "final", name: "Final — jogo único", state: finalState, matches: fixturesWithResults(final), note: semiComplete ? "Final em jogo único, com mando do clube de melhor campanha somando primeira fase e semifinal. Empate decidido nos pênaltis." : "Aguardando a definição dos finalistas." }
    ];
    return {
      phases, firstPhaseComplete: firstComplete, qualified: qualifiers,
      relegated, champion: finalWinner?.winner ?? null, runnerUp: finalWinner?.loser ?? null,
      finalRanking, competitionComplete: finalComplete,
      firstPhaseStandings: firstTable, finalRankingTable: finalRanking?.map((clubId,index)=>({clubId,position:index+1})) ?? null,
      semifinalWinners: semiWinners.filter(Boolean).map(item=>item.winner)
    };
  }
  function getAvailableMatches() {
    const progress = getProgress();
    const phases = progress.phases.flatMap(phase => phase.matches ?? []);
    const results = resultMap(getResults());
    return phases.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) }));
  }
  function recordMatchResult(matchId, input) {
    const available = getAvailableMatches();
    const match = available.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = resultMap(getResults());
    if (results.has(matchId)) {
      const laterPhases = match.phase === "first" ? ["semifinal","final"] : match.phase === "semifinal" ? ["final"] : [];
      if (getAvailableMatches().some(item => laterPhases.includes(item.phase) && results.has(item.id))) {
        return { ok: false, reason: "dependent-results-exist" };
      }
    }
    return matchEngine.record(match, input);
  }
  function getNationalPlaces(options = {}) {
    const progress = getProgress();
    if (!progress.competitionComplete || !progress.finalRanking) return { status: "awaiting-final-ranking", places: {} };
    const ranking = progress.finalRanking;
    const statusByClub = options.nationalStatusByClub ?? {};
    const hasStatus = Object.keys(statusByClub).length > 0;
    const excluded = ["A","B","C","D"];
    const serieD = ranking.filter(id => {
      const status = statusByClub[id] ?? {};
      const series = status.series2027 ?? status.brazilianSeries ?? [];
      return !series.some(item => excluded.includes(item));
    }).slice(0,3);
    const rncCandidate = baiano2027Clubs
      .map(club => ({ clubId: club.id, rank: Number(statusByClub[club.id]?.rnc2027) }))
      .filter(item => Number.isFinite(item.rank) && item.rank > 0)
      .sort((a,b) => a.rank - b.rank)[0]?.clubId ?? null;
    const top = ranking.slice(0,4);
    return {
      status: hasStatus ? "provisional-with-national-status" : "provisional-awaiting-national-status",
      places: {
        copaDoNordeste2028: { clubs: ranking.slice(0,2), thirdByRNC: rncCandidate, thirdPlaceStatus: rncCandidate ? "determined-from-rnc-2027" : "awaiting-rnc-2027", required: 3, status: rncCandidate ? "partially-determined" : "awaiting-rnc-2027", source: "FBF REC Baianão 2027, arts. 11 a 13: campeão, vice e clube baiano mais bem colocado no Ranking Nacional de Clubes CBF 2027." },
        copaDoBrasil2028: { clubs: top.slice(0,3), required: 3, status: "determined", conditionalFourth: top[3] ?? null, source: "FBF REC Baianão 2027, arts. 11, 12, 14 e 15: campeão, vice e terceiro; quarto se a Copa Governador 2027 não for realizada." },
        brasileiraoSerieD2028: { clubs: serieD, required: 3, status: hasStatus ? "determined" : "provisional-awaiting-national-status", source: "FBF REC Baianão 2027, arts. 16 e 17: três melhores elegíveis, excluídos clubes de outras séries nacionais." }
      }
    };
  }
  const initialProgress = getProgress();
  return Object.freeze({
    getFixtures: () => first.map(match => ({ ...match })),
    getAvailableMatches,
    recordMatchResult,
    getResults,
    getProgress,
    getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: baiano2027Clubs.map(club => club.id) }],
    getStandings: () => getProgress().firstPhaseStandings,
    getTopScorers: () => [],
    getStatistics: () => ({ matches: 48, firstPhaseMatches: 45, matchesPlayed: getResults().length, matchesRemaining: Math.max(0,48-getResults().length), clubs: 10 }),
    getRules: () => ({
      firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2 },
      semifinal: { type: "single-match", ties: 2, pairing: "1º x 4º; 2º x 3º", penaltiesOnDraw: true },
      final: { type: "single-match", penaltiesOnDraw: true, homeAdvantage: "best-campaign-across-first-phase-and-semifinal" },
      tiebreakers: ["wins","goalDifference","goalsFor","headToHeadPoints","headToHeadGoalDifference","redCards","yellowCards","draw"]
    }),
    getNationalPlaces,
    getCoverage: () => "Tabela oficial da FBF atualizada em 20/12/2026: rodadas 1 a 4 com datas detalhadas; demais rodadas com janelas oficiais. Semifinais em 27/28 de fevereiro e final em 6/7 de março de 2027."
  });
}
