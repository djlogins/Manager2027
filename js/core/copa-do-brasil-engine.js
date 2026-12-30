import { createMatchEngine } from "./match-engine.js";
import { copaDoBrasil2027Participants, copaDoBrasil2027FirstRound } from "../data/copa-do-brasil-2027.js";

const ID = "copa-do-brasil-2027";
const PHASES = Object.freeze([
  { number: 1, name: "1ª fase", type: "single", direct: 0, date: "2027-01-06" },
  { number: 2, name: "2ª fase", type: "single", direct: 60, date: "2027-01-13" },
  { number: 3, name: "3ª fase", type: "single", direct: 8, date: "2027-01-27" },
  { number: 4, name: "4ª fase", type: "single", direct: 0, date: "2027-02-10" },
  { number: 5, name: "5ª fase", type: "two-legs", direct: 20, dates: ["2027-02-24","2027-03-03","2027-03-17","2027-04-21"] },
  { number: 6, name: "Oitavas de final", type: "two-legs", direct: 0, dates: ["2027-05-12","2027-06-02","2027-06-20","2027-06-23"] },
  { number: 7, name: "Quartas de final", type: "two-legs", direct: 0, dates: ["2027-10-30","2027-11-06"] },
  { number: 8, name: "Semifinal", type: "two-legs", direct: 0, dates: ["2027-11-13","2027-11-20"] },
  { number: 9, name: "Final", type: "single", direct: 0, date: "2027-12-05" }
]);
const participantById = new Map(copaDoBrasil2027Participants.map(club => [club.id, club]));
const entrantsByPhase = phase => copaDoBrasil2027Participants.filter(club => club.entryPhase === phase);
const resultMap = results => new Map(results.map(result => [result.matchId, result]));
const isPlayed = (match, results) => {
  const result = results.get(match.id);
  return !!result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals);
};
const phaseState = (matches, results, complete) => {
  if (!matches.length) return "pending";
  if (complete) return "completed";
  return matches.some(match => isPlayed(match, results)) ? "in-progress" : "scheduled";
};
const clubName = id => participantById.get(id)?.name ?? id;

function fixture(phase, number, home, away, date, extra = {}) {
  return {
    id: `${ID.replace("2027", date.slice(0,4))}-f${phase}-${String(number).padStart(2,"0")}${extra.leg ? `-l${extra.leg}` : ""}`,
    competitionId: ID,
    phase: `phase-${phase}`,
    round: phase,
    home, away,
    homeName: clubName(home),
    awayName: clubName(away),
    date,
    dateSource: phase === 1 ? "official-cbf-detailed-table" : "manager-generated-calendar",
    status: "scheduled",
    homeGoals: null,
    awayGoals: null,
    ...extra
  };
}

function firstPhaseFixtures(seasonYear) {
  return copaDoBrasil2027FirstRound.map(item => fixture(
    1, item.number, item.home, item.away,
    item.date.replace("2027", String(seasonYear)),
    { allowPenalties: true, officialGameNumber: item.number }
  ));
}

function pairEntrants(qualifiers, directEntrants) {
  const qualified = [...qualifiers];
  const direct = [...directEntrants];
  const pairs = [];
  const paired = Math.min(qualified.length, direct.length);
  for (let index = 0; index < paired; index++) pairs.push([direct[index].id, qualified[index]]);
  const remaining = [...direct.slice(paired).map(club => club.id), ...qualified.slice(paired)];
  for (let index = 0; index + 1 < remaining.length; index += 2) pairs.push([remaining[index], remaining[index + 1]]);
  return pairs;
}

function phaseFixtures(phase, qualifiers, seasonYear) {
  const config = PHASES[phase - 1];
  const direct = entrantsByPhase(phase);
  const pairs = pairEntrants(qualifiers, direct);
  const fixtures = [];
  pairs.forEach(([first, second], index) => {
    if (config.type === "single") {
      const date = config.date.replace("2027", String(seasonYear));
      fixtures.push(fixture(phase, index + 1, first, second, date, { allowPenalties: true }));
      return;
    }
    const dates = config.dates.map(date => date.replace("2027", String(seasonYear)));
    const firstLegDate = dates.length === 4 ? dates[index < Math.ceil(pairs.length / 2) ? 0 : 1] : dates[0];
    const secondLegDate = dates.length === 4 ? dates[index < Math.ceil(pairs.length / 2) ? 2 : 3] : dates[1];
    fixtures.push(
      fixture(phase, index + 1, first, second, firstLegDate, { leg: 1, tieId: `${ID.replace("2027", String(seasonYear))}-f${phase}-tie-${index + 1}` }),
      fixture(phase, index + 1, second, first, secondLegDate, { leg: 2, tieId: `${ID}-f${phase}-tie-${index + 1}`, allowPenalties: true })
    );
  });
  return fixtures;
}

function resolveTie(matches, results, type) {
  if (type === "single") {
    const match = matches[0];
    const result = results.get(match.id);
    if (!result) return null;
    if (result.homeGoals !== result.awayGoals) return result.homeGoals > result.awayGoals ? match.home : match.away;
    if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
      return result.homePenalties > result.awayPenalties ? match.home : match.away;
    }
    return null;
  }
  const first = results.get(matches[0].id);
  const second = results.get(matches[1].id);
  if (!first || !second) return null;
  const firstTeamGoals = first.homeGoals + second.awayGoals;
  const secondTeamGoals = first.awayGoals + second.homeGoals;
  if (firstTeamGoals !== secondTeamGoals) return firstTeamGoals > secondTeamGoals ? matches[0].home : matches[0].away;
  if (Number.isInteger(second.homePenalties) && Number.isInteger(second.awayPenalties) && second.homePenalties !== second.awayPenalties) {
    return second.homePenalties > second.awayPenalties ? matches[1].home : matches[1].away;
  }
  return null;
}

function getTies(matches, phase) {
  if (phase.type === "single") return matches.map(match => [match]);
  const ties = new Map();
  for (const match of matches) {
    if (!ties.has(match.tieId)) ties.set(match.tieId, []);
    ties.get(match.tieId).push(match);
  }
  return [...ties.values()].map(tie => tie.sort((a,b) => a.leg - b.leg));
}

export function createCopaDoBrasilSeasonEngine({ seasonYear = 2027, savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const engine = createMatchEngine(savedResults);
  const getResults = () => engine.getResults();
  const getResultMap = () => resultMap(getResults());
  const generated = new Map([[1, firstPhaseFixtures(seasonYear)]]);

  function buildProgress() {
    const results = getResultMap();
    const phases = [];
    let qualifiers = [];
    let champion = null;
    let runnerUp = null;
    for (const config of PHASES) {
      const number = config.number;
      const matches = generated.get(number) ?? [];
      const ties = getTies(matches, config);
      const winners = ties.map(tie => resolveTie(tie, results, config.type));
      const complete = ties.length > 0 && winners.every(Boolean);
      phases.push({
        id: `phase-${number}`,
        name: config.name,
        state: phaseState(matches, results, complete),
        matches: matches.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) })),
        note: number === 1
          ? "40 clubes em 20 jogos únicos; empate decidido nos pênaltis. Confrontos e mandos conforme a tabela detalhada da CBF."
          : config.type === "two-legs"
            ? "Confrontos de ida e volta; classificação pelo placar agregado e pênaltis se persistir o empate."
            : "Jogo único; empate decidido nos pênaltis."
      });
      if (!complete) break;
      qualifiers = winners;
      if (number === 9) {
        champion = winners[0];
        const finalMatch = matches[0];
        runnerUp = champion === finalMatch.home ? finalMatch.away : finalMatch.home;
        break;
      }
      const next = number + 1;
      if (!generated.has(next)) generated.set(next, phaseFixtures(next, qualifiers, seasonYear));
    }
    return {
      phases,
      champion,
      runnerUp,
      competitionComplete: !!champion,
      finalRanking: champion ? [champion, runnerUp] : null,
      matchesPlayed: results.size,
      matchesTotal: 157,
      clubs: 128
    };
  }

  const getAvailableMatches = () => {
    buildProgress();
    return [...generated.values()].flat().map(match => ({
    ...match,
    ...(getResultMap().has(match.id) ? { ...getResultMap().get(match.id), status: "played" } : {})
    }));
  };

  function recordMatchResult(matchId, input) {
    const available = getAvailableMatches();
    const match = available.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = getResultMap();
    const old = results.get(matchId);
    if (old) {
      const laterResultsExist = available.some(item => {
        if (!results.has(item.id) || item.id === matchId) return false;
        if (item.round > match.round) return true;
        return item.tieId && item.tieId === match.tieId && item.leg > (match.leg ?? 0);
      });
      if (laterResultsExist) return { ok: false, reason: "dependent-results-exist" };
    }
    const hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
    if (match.leg === 1 && hasPenalties) return { ok: false, reason: "penalties-not-allowed" };
    if (match.leg === 2) {
      const firstLeg = available.find(item => item.tieId === match.tieId && item.leg === 1);
      const firstResult = firstLeg ? results.get(firstLeg.id) : null;
      if (!firstResult) return { ok: false, reason: "first-leg-required" };
      const totalHome = firstResult.homeGoals + Number(input?.awayGoals);
      const totalAway = firstResult.awayGoals + Number(input?.homeGoals);
      if (totalHome === totalAway && !hasPenalties) return { ok: false, reason: "aggregate-tie-requires-penalties" };
      if (totalHome !== totalAway && hasPenalties) return { ok: false, reason: "penalties-require-aggregate-tie" };
    } else if (match.allowPenalties) {
      if (input?.homeGoals === input?.awayGoals && !hasPenalties) return { ok: false, reason: "draw-requires-penalties" };
      if (input?.homeGoals !== input?.awayGoals && hasPenalties) return { ok: false, reason: "penalties-require-draw" };
    }
    return engine.record(match, input);
  }

  function getProgress() {
    return buildProgress();
  }

  return Object.freeze({
    getFixtures: () => firstPhaseFixtures(seasonYear),
    getAvailableMatches,
    recordMatchResult,
    getResults,
    getProgress,
    getGroups: () => [],
    getStandings: () => [],
    getTopScorers: () => [],
    getStatistics: () => {
      const played = getResults().length;
      return { clubs: 128, phases: 9, matches: 157, matchesPlayed: played, matchesRemaining: Math.max(0, 157 - played) };
    },
    getRules: () => ({
      participants: 128,
      phases: 9,
      entryByPhase: { 1: 40, 2: 60, 3: 8, 5: 20 },
      singleMatchPhases: [1,2,3,4,9],
      twoLegPhases: [5,6,7,8],
      final: "single-match",
      tiebreakers: "Pênaltis nos jogos únicos; placar agregado e pênaltis no segundo jogo dos confrontos de ida e volta."
    }),
    getNationalPlaces: () => {
      const progress = getProgress();
      return progress.competitionComplete
        ? { status: "determined", places: { copaLibertadores2028: { clubs: [progress.champion, progress.runnerUp].filter(Boolean), required: 2, status: "champion-and-runner-up-qualified", source: "REC CBF Copa do Brasil 2027, art. 4º: campeão na fase de grupos e vice-campeão na fase preliminar; repasses conforme elegibilidade na Série A." } } }
        : { status: "awaiting-champion", places: {} };
    },
    getCoverage: () => "128 participantes e fases de entrada conforme relação oficial da CBF publicada em 07/12/2026. Os 20 confrontos, mandos e datas da primeira fase seguem a tabela detalhada da CBF. Sorteios das fases seguintes e datas-base ainda não importadas: confrontos posteriores são gerados pelo Manager2027 e devem ser substituídos quando a CBF publicar/confirmar os respectivos sorteios e tabela."
  });
}
