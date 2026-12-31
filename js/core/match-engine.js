// Registro validado de resultados do Manager2027.
// A simulação jogável em campo será integrada em etapa própria; este módulo
// recebe placares concluídos e mantém um histórico consistente por partida.
function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

export function createMatchEngine(initialResults = []) {
  let results = Array.isArray(initialResults) ? initialResults.map(item => ({ ...item })) : [];

  function record(match, input) {
    if (!match?.id || !match.home || !match.away || match.home === match.away) {
      return { ok: false, reason: "invalid-match" };
    }
    const { homeGoals, awayGoals, homePenalties, awayPenalties,
      extraTimeHomeGoals, extraTimeAwayGoals } = input ?? {};
    if (!isNonNegativeInteger(homeGoals) || !isNonNegativeInteger(awayGoals)) {
      return { ok: false, reason: "invalid-score" };
    }
    const hasExtraTimeHome = extraTimeHomeGoals !== undefined && extraTimeHomeGoals !== null && extraTimeHomeGoals !== "";
    const hasExtraTimeAway = extraTimeAwayGoals !== undefined && extraTimeAwayGoals !== null && extraTimeAwayGoals !== "";
    if (hasExtraTimeHome !== hasExtraTimeAway) return { ok: false, reason: "incomplete-extra-time" };
    const hasExtraTime = hasExtraTimeHome && hasExtraTimeAway;
    if (hasExtraTime && (match.allowExtraTime !== true ||
        (homeGoals !== awayGoals && match.allowExtraTimeOnAggregateTie !== true) ||
        !isNonNegativeInteger(Number(extraTimeHomeGoals)) || !isNonNegativeInteger(Number(extraTimeAwayGoals)))) {
      return { ok: false, reason: "invalid-extra-time" };
    }
    const hasHomePenalties = homePenalties !== undefined && homePenalties !== null && homePenalties !== "";
    const hasAwayPenalties = awayPenalties !== undefined && awayPenalties !== null && awayPenalties !== "";
    if (hasHomePenalties !== hasAwayPenalties) return { ok: false, reason: "incomplete-penalties" };
    if (hasHomePenalties && (!isNonNegativeInteger(Number(homePenalties)) || !isNonNegativeInteger(Number(awayPenalties)))) {
      return { ok: false, reason: "invalid-penalties" };
    }
    const penaltyPhases = ["quartas", "semifinal", "final", "taca-rio", "taca-rio-final"];
    if (hasHomePenalties && !penaltyPhases.includes(match.phase) && match.allowPenalties !== true) return { ok: false, reason: "penalties-not-allowed" };
    if (hasHomePenalties && ((match.allowPenalties !== true && homeGoals !== awayGoals) || Number(homePenalties) === Number(awayPenalties))) {
      return { ok: false, reason: "invalid-penalty-decision" };
    }
    if (match.allowExtraTime === true && hasHomePenalties &&
        (!hasExtraTime || Number(extraTimeHomeGoals) !== Number(extraTimeAwayGoals))) {
      return { ok: false, reason: "invalid-penalty-decision" };
    }
    if (match.allowExtraTime === true && hasExtraTime &&
        Number(extraTimeHomeGoals) !== Number(extraTimeAwayGoals) && hasHomePenalties) {
      return { ok: false, reason: "invalid-penalty-decision" };
    }
    const cardFields = ["homeYellowCards","awayYellowCards","homeRedCards","awayRedCards"];
    const cards = {};
    for (const field of cardFields) {
      const value = input?.[field] ?? 0;
      if (!isNonNegativeInteger(value)) return { ok: false, reason: "invalid-cards" };
      cards[field] = value;
    }
    if (input?.simulation && (input.simulation.duration !== 90 || !Array.isArray(input.simulation.events) || !input.simulation.stats)) {
      return { ok: false, reason: "invalid-simulation" };
    }
    const result = {
      matchId: match.id, homeGoals, awayGoals, ...cards,
      ...(input?.simulation ? { simulation: input.simulation } : {}),
      ...(hasExtraTime ? { extraTimeHomeGoals: Number(extraTimeHomeGoals), extraTimeAwayGoals: Number(extraTimeAwayGoals) } : {}),
      ...(hasHomePenalties ? { homePenalties: Number(homePenalties), awayPenalties: Number(awayPenalties) } : {}),
      recordedAt: new Date().toISOString()
    };
    const index = results.findIndex(item => item.matchId === match.id);
    if (index >= 0) results[index] = result;
    else results.push(result);
    return { ok: true, result, results: getResults() };
  }

  function getResults() {
    return results.map(item => ({ ...item }));
  }

  return Object.freeze({ record, getResults });
}
