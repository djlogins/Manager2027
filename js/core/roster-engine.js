// Estrutura de consulta e validação dos elencos do Manager2027.
// Dados incompletos podem ser cadastrados sem inventar idade, posição ou nota.
// "UNK" identifica posição ainda não confirmada; null indica dado pendente.

const VALID_POSITIONS = new Set(["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"]);

function isValidDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00Z");
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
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
    if (player.status !== "registered") return "unconfirmed-player-status";
    if (player.shirtNumber !== null && (!Number.isInteger(player.shirtNumber) || player.shirtNumber < 1 || player.shirtNumber > 99)) return "invalid-shirt-number";
  }
  return null;
}

export function createRosterEngine(initialRosters = []) {
  const rosters = new Map();
  const errors = [];
  for (const roster of Array.isArray(initialRosters) ? initialRosters : []) {
    const error = validateRoster(roster);
    if (error) {
      errors.push({ clubId: roster?.clubId ?? null, reason: error });
      continue;
    }
    if (rosters.has(roster.clubId)) {
      errors.push({ clubId: roster.clubId, reason: "duplicate-club-roster" });
      continue;
    }
    rosters.set(roster.clubId, {
      ...roster,
      players: roster.players.map(player => ({ ...player })),
      sources: [...roster.sources]
    });
  }

  function getRoster(clubId) {
    const roster = rosters.get(clubId);
    return roster ? {
      ...roster,
      players: roster.players.map(player => ({ ...player })),
      sources: [...roster.sources]
    } : null;
  }

  function getPlayer(clubId, playerId) {
    const player = rosters.get(clubId)?.players.find(item => item.id === playerId);
    return player ? { ...player } : null;
  }

  function getSquadSummary(clubId) {
    const roster = rosters.get(clubId);
    if (!roster) return null;
    const byPosition = Object.fromEntries([...VALID_POSITIONS].map(position => [position, 0]));
    for (const player of roster.players) byPosition[player.position] += 1;
    const ratedPlayers = roster.players.filter(player => Number.isInteger(player.overall));
    const averageOverall = ratedPlayers.length
      ? Math.round(ratedPlayers.reduce((sum, player) => sum + player.overall, 0) / ratedPlayers.length)
      : null;
    return {
      clubId,
      asOf: roster.asOf,
      playerCount: roster.players.length,
      ratedPlayerCount: ratedPlayers.length,
      averageOverall,
      byPosition
    };
  }

  return Object.freeze({
    getRoster,
    getPlayer,
    getSquadSummary,
    listClubIds() { return [...rosters.keys()]; },
    getValidationErrors() { return errors.map(error => ({ ...error })); }
  });
}

export const rosterPositions = Object.freeze([...VALID_POSITIONS]);
