// Estrutura de consulta e validação dos elencos do Manager2027.
// Jogadores sem confirmação no BID ficam pendentes e não são considerados aptos.
const VALID_POSITIONS = new Set(["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"]);
const VALID_STATUSES = new Set(["registered","pending-bid","loaned-out","released","youth"]);

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00Z");
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function isOfficialBidUrl(value) {
  try { return new URL(value).hostname === "bid.cbf.com.br" && new URL(value).protocol === "https:"; }
  catch { return false; }
}

function validateRoster(roster) {
  if (!roster || typeof roster.clubId !== "string" || !roster.clubId.trim()) return "invalid-club";
  if (!isValidDate(roster.asOf)) return "invalid-snapshot-date";
  if (!Array.isArray(roster.players)) return "invalid-players";
  if (!Array.isArray(roster.sources) || roster.sources.some(source => typeof source !== "string" || !source.trim())) return "invalid-sources";
  const ids = new Set();
  for (const player of roster.players) {
    if (!player || typeof player.id !== "string" || !player.id.trim() || ids.has(player.id)) return "invalid-player-id";
    ids.add(player.id);
    if (typeof player.name !== "string" || !player.name.trim()) return "invalid-player-name";
    if (player.age !== null && (!Number.isInteger(player.age) || player.age < 15 || player.age > 50)) return "invalid-player-age";
    if (!VALID_POSITIONS.has(player.position)) return "invalid-player-position";
    if (player.overall !== null && (!Number.isInteger(player.overall) || player.overall < 1 || player.overall > 100)) return "invalid-player-overall";
    if (!VALID_STATUSES.has(player.status)) return "invalid-player-status";
    if (player.shirtNumber !== null && (!Number.isInteger(player.shirtNumber) || player.shirtNumber < 1 || player.shirtNumber > 99)) return "invalid-shirt-number";
    if (player.bid !== null && player.bid !== undefined) {
      if (typeof player.bid !== "object" || player.bid.status !== "confirmed" || !isValidDate(player.bid.checkedAt) || !isOfficialBidUrl(player.bid.sourceUrl)) return "invalid-bid-evidence";
      if (player.bid.publicationDate !== undefined && player.bid.publicationDate !== null && !isValidDate(player.bid.publicationDate)) return "invalid-bid-publication-date";
      if (player.bid.publicationDate && player.bid.checkedAt < player.bid.publicationDate) return "invalid-bid-date-order";
      if (player.bid.clubName !== undefined && player.bid.clubName !== null && (typeof player.bid.clubName !== "string" || !player.bid.clubName.trim())) return "invalid-bid-club";
    }
    if (player.status === "registered" && (!player.bid || player.bid.status !== "confirmed" || !player.bid.publicationDate || !player.bid.clubName)) return "missing-bid-proof";
  }
  return null;
}

export function createRosterEngine(initialRosters = []) {
  const rosters = new Map();
  const errors = [];
  for (const roster of Array.isArray(initialRosters) ? initialRosters : []) {
    const error = validateRoster(roster);
    if (error) { errors.push({ clubId: roster?.clubId ?? null, reason: error }); continue; }
    if (rosters.has(roster.clubId)) { errors.push({ clubId: roster.clubId, reason: "duplicate-club-roster" }); continue; }
    rosters.set(roster.clubId, { ...roster, players: roster.players.map(player => ({ ...player, bid: player.bid ? { ...player.bid } : null })), sources: [...roster.sources] });
  }
  function copyRoster(roster) {
    return roster ? { ...roster, players: roster.players.map(player => ({ ...player, bid: player.bid ? { ...player.bid } : null })), sources: [...roster.sources] } : null;
  }
  function getRoster(clubId) { return copyRoster(rosters.get(clubId)); }
  function getPlayer(clubId, playerId) {
    const player = rosters.get(clubId)?.players.find(item => item.id === playerId);
    return player ? { ...player, bid: player.bid ? { ...player.bid } : null } : null;
  }
  function getSquadSummary(clubId) {
    const roster = rosters.get(clubId);
    if (!roster) return null;
    const byPosition = Object.fromEntries([...VALID_POSITIONS].map(position => [position, 0]));
    for (const player of roster.players) byPosition[player.position] += 1;
    const rated = roster.players.filter(player => player.status === "registered" && Number.isInteger(player.overall));
    return { clubId, asOf: roster.asOf, playerCount: roster.players.filter(p => p.status === "registered").length,
      pendingBidCount: roster.players.filter(p => p.status === "pending-bid").length,
      loanedOutCount: roster.players.filter(p => p.status === "loaned-out").length,
      releasedCount: roster.players.filter(p => p.status === "released").length,
      youthCount: roster.players.filter(p => p.status === "youth").length,
      ratedPlayerCount: rated.length, averageOverall: rated.length ? Math.round(rated.reduce((sum,p) => sum+p.overall,0)/rated.length) : null, byPosition };
  }
  return Object.freeze({ getRoster, getPlayer, getSquadSummary,
    getEligiblePlayers(clubId) { return (rosters.get(clubId)?.players ?? []).filter(p => p.status === "registered").map(p => ({ ...p, bid: p.bid ? { ...p.bid } : null })); },
    getPendingPlayers(clubId) { return (rosters.get(clubId)?.players ?? []).filter(p => p.status === "pending-bid").map(p => ({ ...p })); },
    listClubIds() { return [...rosters.keys()]; },
    getValidationErrors() { return errors.map(error => ({ ...error })); }
  });
}
export const rosterPositions = Object.freeze([...VALID_POSITIONS]);
