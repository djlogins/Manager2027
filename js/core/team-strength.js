import { playerMarketEngine } from "../data/rosters/index.js";

export const DEFAULT_TEAM_STRENGTH = 70;
export const UNRATED_PLAYER_BASELINE = 70;
const STARTING_SLOTS = Object.freeze({ goalkeeper: 1, defense: 4, midfield: 3, attack: 3 });

function groupFor(position) {
  if (position === "GOL") return "goalkeeper";
  if (["ZAG", "LE", "LD"].includes(position)) return "defense";
  if (["VOL", "MC", "MEI"].includes(position)) return "midfield";
  if (["PE", "PD", "ATA"].includes(position)) return "attack";
  return "other";
}

function ratingFor(player) {
  return Number.isInteger(player.overall) ? player.overall : UNRATED_PLAYER_BASELINE;
}

export function calculateTeamStrength(clubId, source = playerMarketEngine) {
  const available = source?.getSelectablePlayers?.(clubId) ?? [];
  const hasRoster = typeof source?.hasRoster === "function" ? source.hasRoster(clubId) : true;
  if (!hasRoster || !available.length) {
    return { clubId, strength: DEFAULT_TEAM_STRENGTH, playersUsed: 0, ratedPlayers: 0, estimatedPlayers: 0, source: "neutral-fallback" };
  }

  const pools = {
    goalkeeper: [], defense: [], midfield: [], attack: [], other: []
  };
  for (const player of available) pools[groupFor(player.position)].push(player);
  for (const pool of Object.values(pools)) pool.sort((a, b) => ratingFor(b) - ratingFor(a));

  const selected = [];
  const selectedIds = new Set();
  function take(pool, count) {
    for (const player of pool) {
      if (selected.length >= 11 || count <= 0) break;
      if (selectedIds.has(player.id)) continue;
      selected.push(player);
      selectedIds.add(player.id);
      count -= 1;
    }
  }

  take(pools.goalkeeper, STARTING_SLOTS.goalkeeper);
  take(pools.defense, STARTING_SLOTS.defense);
  take(pools.midfield, STARTING_SLOTS.midfield);
  take(pools.attack, STARTING_SLOTS.attack);

  if (selected.length < 11) {
    const remaining = available.filter(player => !selectedIds.has(player.id)).sort((a, b) => ratingFor(b) - ratingFor(a));
    take(remaining, 11 - selected.length);
  }

  const ratings = selected.map(ratingFor);
  const strength = Math.round(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length);
  return {
    clubId,
    strength,
    playersUsed: selected.length,
    ratedPlayers: selected.filter(player => Number.isInteger(player.overall)).length,
    estimatedPlayers: selected.filter(player => !Number.isInteger(player.overall)).length,
    source: "roster"
  };
}
