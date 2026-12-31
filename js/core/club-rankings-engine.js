// Motoress de pontuação dos rankings oficiais CBF e CONMEBOL.
// A base oficial de 2027 é fornecida separadamente; este módulo nunca inventa posições ou pontos iniciais.

const CBF_WEIGHTS = Object.freeze([5, 4, 3, 2, 1]);
const CONMEBOL_YEAR_WEIGHT = year => Math.min(1, Math.max(0, 1 - (2026 - year) * 0.1));

function finite(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

export function calculateCbfLeaguePoints({ division, position, participantCount }) {
  const champions = { A: 800, B: 400, C: 200, D: 100 };
  const championPoints = champions[String(division).toUpperCase()];
  const place = Math.floor(finite(position));
  const total = Math.floor(finite(participantCount));
  if (!championPoints || place < 1 || total < place) return 0;
  if (place === 1) return championPoints;
  if (place === 2) return championPoints * 0.8;
  if (place === 3) return championPoints * 0.75;
  if (place === 4) return championPoints * 0.7;
  if (place >= 24) return championPoints * 0.51;
  if (place >= 5 && place <= 23) return championPoints * (0.69 - (place - 5) * 0.01);
  return 0;
}

export function calculateCbfCupPoints(stage) {
  const points = {
    champion: 600, runnerUp: 480, semifinal: 450, fourthPlace: 400,
    quarterfinal: 400, roundOf16: 300, round5: 200, round4: 100,
    round3: 50, round2: 25, round1: 10,
    "phase-1": 10, "phase-2": 25, "phase-3": 50,
    "phase-4": 100, "phase-5": 200, "phase-6": 300,
    "phase-7": 400, "phase-8": 450
  };
  return finite(points[stage]);
}

export function calculateCbfRankingPoints(seasonRecords, currentYear) {
  const records = Array.isArray(seasonRecords) ? seasonRecords : [];
  return records.reduce((total, record) => {
    const age = currentYear - Number(record.year);
    if (!Number.isInteger(age) || age < 0 || age > 4) return total;
    const weight = CBF_WEIGHTS[age];
    return total + weight * finite(record.points);
  }, 0);
}

export function calculateConmebolCompetitionPoints({ competition, achievement, wins = 0, draws = 0, groupParticipation = false, preliminaryParticipation = false }) {
  const lib = {
    champion: 1000, runnerUp: 500, semifinal: 300, quarterfinal: 200, roundOf16: 100,
    win: 80, draw: 40, groupParticipation: 100, preliminaryParticipation: 25
  };
  const sud = {
    champion: 600, runnerUp: 300, semifinal: 180, quarterfinal: 120, playoff: 60,
    win: 48, draw: 24, groupParticipation: 60, preliminaryParticipation: 15
  };
  const table = competition === "sudamericana" ? sud : competition === "libertadores" ? lib : null;
  if (!table) return 0;
  return finite(table[achievement]) + finite(wins) * table.win + finite(draws) * table.draw
    + (groupParticipation ? table.groupParticipation : 0)
    + (preliminaryParticipation ? table.preliminaryParticipation : 0);
}

export function applyConmebolYearDepreciation(points, seasonYear, currentYear = 2027) {
  const year = Math.floor(finite(seasonYear));
  const current = Math.floor(finite(currentYear));
  if (year < 2017 || year > current || current < year) return 0;
  return finite(points) * Math.max(0, 1 - (current - year) * 0.1);
}

export function calculateConmebolSeasonPoints({ libertadores = 0, sudamericana = 0, domesticLeagueChampion = false, seasonYear }) {
  const multiplier = CONMEBOL_YEAR_WEIGHT(Math.floor(finite(seasonYear)));
  const domesticBonus = domesticLeagueChampion ? 50 : 0;
  return (finite(libertadores) + finite(sudamericana) + domesticBonus) * multiplier;
}

// Cada save mantém sua própria fotografia e seus registros anuais.
export function createCareerRankingsState(official2027Base = {}) {
  return {
    baselineYear: 2027,
    cbf: structuredCloneSafe(official2027Base.cbf ?? []),
    conmebol: structuredCloneSafe(official2027Base.conmebol ?? []),
    cbfSeasonRecords: [],
    conmebolSeasonRecords: []
  };
}

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

export function recordCareerRankingSeason(state, { year, cbfRecords = [], conmebolRecords = [] }) {
  if (!state || !Number.isInteger(year) || year < 2027) return { ok: false, reason: "invalid-season" };
  const next = structuredCloneSafe(state);
  next.cbfSeasonRecords = next.cbfSeasonRecords.filter(record => record.year !== year);
  next.conmebolSeasonRecords = next.conmebolSeasonRecords.filter(record => record.year !== year);
  next.cbfSeasonRecords.push(...cbfRecords.map(record => ({ ...record, year })));
  next.conmebolSeasonRecords.push(...conmebolRecords.map(record => ({ ...record, year })));
  return { ok: true, state: next };
}

export function getCareerCbfPoints(state, clubId, currentYear) {
  const baseline = state?.cbf?.find(row => row.clubId === clubId)?.points ?? 0;
  const records = (state?.cbfSeasonRecords ?? []).filter(row => row.clubId === clubId);
  return finite(baseline) + calculateCbfRankingPoints(records, currentYear);
}

export function getCareerConmebolPoints(state, clubId, currentYear) {
  const baseline = state?.conmebol?.find(row => row.clubId === clubId)?.total ?? 0;
  const records = (state?.conmebolSeasonRecords ?? []).filter(row => row.clubId === clubId);
  const newSeasonPoints = records.reduce((sum, row) => sum + applyConmebolYearDepreciation(row.points, row.year, currentYear), 0);
  return finite(baseline) + newSeasonPoints;
}
