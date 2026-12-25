import { getPlayerDisciplineAvailability } from "./player-discipline.js";
const VALID_STATUSES = new Set(["injured", "suspended"]);
export function getCareerPlayerAvailability(career, playerId, matchDate = null) {
  const record = career?.playerAvailability?.[playerId];
  if (record && VALID_STATUSES.has(record.status) && record.active !== false) {
    if ((!record.fromDate || !matchDate || matchDate >= record.fromDate) && (!record.untilDate || !matchDate || matchDate <= record.untilDate)) {
      return { status: record.status, reason: String(record.reason || (record.status === "injured" ? "Lesão registrada" : "Suspensão registrada")), fromDate: record.fromDate ?? null, untilDate: record.untilDate ?? null };
    }
  }
  return getPlayerDisciplineAvailability(career, playerId);
}
export function getAvailableMatchPlayers(players = [], career, matchDate = null) {
  return (Array.isArray(players) ? players : []).filter(player => player && player.id && !getCareerPlayerAvailability(career, player.id, matchDate));
}
export function getUnavailableStartingPlayers(preparation, players = [], career, matchDate = null) {
  const byId = new Map((Array.isArray(players) ? players : []).map(player => [player.id, player]));
  return (preparation?.playerIds ?? []).map(playerId => {
    const player = byId.get(playerId), availability = getCareerPlayerAvailability(career, playerId, matchDate);
    if (!player || !availability) return null;
    return { id: player.id, name: player.shirtName || player.popularName || player.displayName || player.name || player.fullName || "Jogador", position: player.position || "—", overall: Number.isFinite(Number(player.overall)) ? Number(player.overall) : null, status: availability.status, reason: availability.reason };
  }).filter(Boolean);
}
export function setCareerPlayerAvailability(career, playerId, availability = null) {
  if (!career || !playerId) return { ...career };
  const playerAvailability = { ...(career.playerAvailability ?? {}) };
  if (!availability || !VALID_STATUSES.has(availability.status)) delete playerAvailability[playerId];
  else playerAvailability[playerId] = { status: availability.status, reason: String(availability.reason ?? "").trim(), fromDate: availability.fromDate ?? null, untilDate: availability.untilDate ?? null, active: availability.active !== false };
  return { ...career, playerAvailability };
}
