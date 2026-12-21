const DEFAULTS = Object.freeze({ mentality:"balanced", pressing:"medium", style:"balanced", tempo:"normal", defensiveLine:"normal" });
function cleanPreparation(preparation = {}) {
  return {
    formation: String(preparation.formation ?? "4-3-3"),
    playerIds: Array.isArray(preparation.playerIds) ? [...preparation.playerIds] : [],
    tactics: { ...DEFAULTS, ...(preparation.tactics ?? {}) }
  };
}
export function getCareerMatchPreparation(career, matchId) {
  if (!career || !matchId) return null;
  const matchSpecific = career.matchPreparations?.[matchId];
  if (matchSpecific) return cleanPreparation(matchSpecific);
  return career.defaultMatchPreparation ? cleanPreparation(career.defaultMatchPreparation) : null;
}
export function saveCareerMatchPreparation(career, matchId, preparation, now = new Date().toISOString()) {
  if (!career || !matchId || !preparation) throw new Error("Carreira, partida e escalação são obrigatórias.");
  const confirmed = { ...cleanPreparation(preparation), confirmedAt: preparation.confirmedAt ?? now };
  return {
    ...career,
    matchPreparations: { ...(career.matchPreparations ?? {}), [matchId]: confirmed },
    defaultMatchPreparation: cleanPreparation(preparation),
    updatedAt: now
  };
}
