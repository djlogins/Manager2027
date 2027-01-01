import { getCompetitionRules } from "../data/competition-rules.js";
const DEFAULT_RULES = Object.freeze({
  "carioca-2027": { yellowCardsToSuspend: 3, yellowResetAfterRound: 5, redCardSuspensionMatches: 1 },
  "paulista-a1-2027": { yellowCardsToSuspend: 3, yellowResetAfterRound: 8, redCardSuspensionMatches: 1 }
});

function clone(value) { return value == null ? value : structuredClone(value); }
function cardEvents(result) {
  return (result?.simulation?.events ?? []).filter(event =>
    event?.playerId && ["cartao-amarelo", "yellow-card", "cartao-vermelho", "red-card"].includes(event.type)
  );
}
function emptyCompetitionState(season) {
  return { season, players: {}, processedMatchIds: [] };
}
export function getPlayerDisciplineRecord(career, competitionId, playerId) {
  if (!career || !competitionId || !playerId) return null;
  const state = career.playerDiscipline?.[competitionId];
  if (!state) return null;
  const record = state.players?.[playerId];
  const sameSeason = Number(state.season) === Number(career.season ?? 2027);
  const carryOver = getCompetitionRules(competitionId)?.discipline?.redCardCarryOverToNextSeason === true &&
    Number(state.season) < Number(career.season ?? 2027) &&
    Number(record?.suspendedMatches ?? 0) > 0 &&
    /Expulsão/.test(String(record?.suspensionReason ?? ""));
  return record && (sameSeason || carryOver) ? clone(record) : null;
}
export function getPlayerDisciplineAvailability(career, playerId, competitionId = career?.competitionId) {
  const record = getPlayerDisciplineRecord(career, competitionId, playerId);
  if (!record || Number(record.suspendedMatches ?? 0) <= 0) return null;
  return {
    status: "suspended",
    reason: record.suspensionReason || "Suspensão automática por cartões",
    fromDate: record.suspensionFromDate ?? null,
    untilDate: null,
    competitionId,
    suspendedMatches: Number(record.suspendedMatches)
  };
}
export function processMatchDiscipline(career, match, result, options = {}) {
  if (!career || !match?.id || !result) return { ...career };
  const competitionId = options.competitionId ?? career.competitionId;
  const season = Number(options.season ?? career.season ?? 2027);
  if (!competitionId || !Number.isInteger(season)) return { ...career };
  const rules = { ...(DEFAULT_RULES[competitionId] ?? {}), ...(getCompetitionRules(competitionId)?.discipline ?? {}), ...(options.rules ?? {}) };
  const root = { ...(career.playerDiscipline ?? {}) };
  const previous = root[competitionId];
  const carriedPlayers = rules.redCardCarryOverToNextSeason && previous && Number(previous.season) < season
    ? Object.fromEntries(Object.entries(previous.players ?? {}).filter(([, record]) =>
        Number(record.suspendedMatches ?? 0) > 0 && /Expulsão/.test(String(record.suspensionReason ?? ""))
      ).map(([playerId, record]) => [playerId, { ...record, yellowCards: 0 }]))
    : {};
  const state = previous && Number(previous.season) === season
    ? { ...previous, players: { ...(previous.players ?? {}) }, processedMatchIds: [...(previous.processedMatchIds ?? [])] }
    : { ...emptyCompetitionState(season), players: carriedPlayers };
  if (state.processedMatchIds.includes(match.id)) return { ...career };
  const participatingClubs = new Set([match.home, match.away]);
  for (const [playerId, oldRecord] of Object.entries(state.players)) {
    if (!participatingClubs.has(oldRecord.clubId)) continue;
    if (Number(oldRecord.suspendedMatches ?? 0) > 0) {
      state.players[playerId] = { ...oldRecord, suspendedMatches: Number(oldRecord.suspendedMatches) - 1 };
    }
  }
  const grouped = new Map();
  for (const event of cardEvents(result)) {
    const record = grouped.get(event.playerId) ?? { playerId: event.playerId, clubId: event.teamId ?? null, yellow: 0, red: false, secondYellow: false };
    if (["cartao-amarelo", "yellow-card"].includes(event.type)) record.yellow++;
    else {
      record.red = true;
      if (/segundo amarelo/i.test(String(event.description ?? ""))) record.secondYellow = true;
    }
    if (event.teamId) record.clubId = event.teamId;
    grouped.set(event.playerId, record);
  }
  for (const item of grouped.values()) {
    const oldRecord = state.players[item.playerId] ?? { yellowCards: 0, redCards: 0, suspendedMatches: 0 };
    let yellowCards = Number(oldRecord.yellowCards ?? 0) + item.yellow;
    let redCards = Number(oldRecord.redCards ?? 0) + (item.red ? 1 : 0);
    let suspendedMatches = Number(oldRecord.suspendedMatches ?? 0);
    let suspensionReason = oldRecord.suspensionReason ?? null;
    let suspensionFromDate = oldRecord.suspensionFromDate ?? null;
    if (item.red) {
      suspendedMatches = Math.max(suspendedMatches, Number(rules.redCardSuspensionMatches ?? 1));
      suspensionReason = item.secondYellow ? "Expulsão por segundo cartão amarelo" : "Expulsão por cartão vermelho direto";
      suspensionFromDate = match.date ?? result.recordedAt ?? null;
    } else if (Number(rules.yellowCardsToSuspend) > 0 && yellowCards >= Number(rules.yellowCardsToSuspend)) {
      suspendedMatches = Math.max(suspendedMatches, 1);
      suspensionReason = "Suspensão automática por acúmulo de cartões amarelos";
      suspensionFromDate = match.date ?? result.recordedAt ?? null;
      yellowCards = 0;
    }
    state.players[item.playerId] = {
      ...oldRecord,
      playerId: item.playerId,
      clubId: item.clubId ?? oldRecord.clubId ?? null,
      yellowCards,
      redCards,
      suspendedMatches,
      suspensionReason,
      suspensionFromDate,
      lastCardMatchId: match.id,
      history: [...(oldRecord.history ?? []), {
        matchId: match.id,
        date: match.date ?? result.recordedAt ?? null,
        yellowCards: item.yellow,
        redCard: item.red,
        redCardType: item.red ? (item.secondYellow ? "second-yellow" : "direct") : null
      }].slice(-12)
    };
  }
  const resetRound = Number(rules.yellowResetAfterRound);
  if (resetRound > 0 && Number(match.round) === resetRound) {
    for (const [playerId, record] of Object.entries(state.players)) {
      if (participatingClubs.has(record.clubId)) state.players[playerId] = { ...record, yellowCards: 0 };
    }
  }
  state.processedMatchIds.push(match.id);
  root[competitionId] = state;
  return { ...career, playerDiscipline: root };
}

export function rebuildCareerDiscipline(career, matches = []) {
  if (!career?.competitionId) return { ...career };
  const matchById = new Map((Array.isArray(matches) ? matches : []).map(match => [match.id, match]));
  const orderedResults = (career.matchResults ?? [])
    .map(result => ({ result, match: matchById.get(result.matchId) }))
    .filter(item => item.match)
    .sort((a, b) => String(a.match.date ?? a.result.recordedAt ?? "").localeCompare(String(b.match.date ?? b.result.recordedAt ?? "")) || String(a.match.id).localeCompare(String(b.match.id)));
  let rebuilt = { ...career, playerDiscipline: {} };
  for (const item of orderedResults) rebuilt = processMatchDiscipline(rebuilt, item.match, item.result);
  return { ...rebuilt, disciplineVersion: 1 };
}
