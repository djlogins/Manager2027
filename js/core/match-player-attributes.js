import { generatePlayerAttributes } from "./player-attributes.js";

const clamp = (value, min = 1, max = 99) => Math.max(min, Math.min(max, value));
const average = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 60;

export function getMatchAttributes(player = {}) {
  if (player.matchAttributes && typeof player.matchAttributes === "object") return player.matchAttributes;
  if (player.attributes && typeof player.attributes === "object") {
    const generated = generatePlayerAttributes({ ...player, attributes: player.attributes });
    if (generated.ok) return generated.attributes;
  }
  const generated = generatePlayerAttributes(player);
  return generated.ok ? generated.attributes : null;
}

export function matchAttribute(player, key, fallback = null) {
  const attributes = getMatchAttributes(player);
  const value = attributes?.[key];
  const rawCondition = Number(player?.physicalCondition ?? 100);
  const condition = Number.isFinite(rawCondition) ? clamp(rawCondition,0,100) : 100;
  const conditionFactor = 0.78 + condition * 0.0022;
  if (Number.isFinite(value) && value >= 1 && value <= 99) return clamp(value * conditionFactor);
  const overall = Number(player?.overall);
  const base = Number.isFinite(fallback) ? fallback : Number.isFinite(overall) ? clamp(overall) : 60;
  return clamp(base * conditionFactor);
}

export function matchAttributeAverage(player, keys, fallback = null) {
  return average(keys.map(key => matchAttribute(player, key, fallback)));
}

export function attachMatchAttributes(player) {
  const attributes = getMatchAttributes(player);
  return attributes ? { ...player, matchAttributes: { ...attributes } } : { ...player };
}

export function teamAttributeAverage(players, keys, fallback = 60) {
  const eligible = (Array.isArray(players) ? players : []).filter(player => player && String(player.position).toUpperCase() !== "GOL");
  return average(eligible.map(player => matchAttributeAverage(player, keys, fallback)));
}
