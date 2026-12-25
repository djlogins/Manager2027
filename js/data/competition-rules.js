// Critérios oficiais resumidos dos regulamentos específicos 2027.
// Datas-base oficiais são preservadas; datas sem tabela oficial permanecem identificadas como simulação.
export const competitionRules = Object.freeze({
  "carioca-2027": {
    source: "FERJ — REC Estadual Série A 2027",
    firstPhase: { type: "cross-groups", rounds: 6, qualifiersPerGroup: 4, relegationPerGroup: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","fairPlayYellowPoints","redCards","draw"],
    discipline: { redCardYellowEquivalent: 3, yellowCardsToSuspend: 3, yellowResetAfterRound: 5, redCardSuspensionMatches: 1 },
    knockout: { quarterFinal: "single", semiFinal: "two-legs", final: "single", penaltiesOnDraw: true },
    relegation: { group: "X", clubs: 4, rounds: 6, format: "double-round-robin", relegated: 1 },
    nationalQualification: {
      serieD: { places: 2, excludeNationalSeries: ["A","B","C"], season: 2028, ranking: "classificacao-geral-do-estadual" },
      copaDoBrasil: { places: 5, rankingSeason: 2027, season: 2028, rule: "quatro melhores da classificação final do Carioca 2027 e campeão da Taça Rio 2027", deduplicateIfSameClub: true }
    }
  },
  "paulista-a1-2027": {
    source: "FPF — REC Paulistão Série A1 2027",
    firstPhase: { type: "single-table", matchesPerClub: 8, qualifiers: 8, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards","draw"],
    discipline: { yellowCardsToSuspend: 3, yellowResetAfterRound: 8, redCardSuspensionMatches: 1 },
    knockout: { quarterFinal: "single", semiFinal: "single", final: "configurable-single-or-two-legs", penaltiesOnDraw: true },
    finalDefault: null,
    nationalQualification: {
      serieD: { places: 3, excludeNationalSeries: ["A","B","C","D"], excludeSeason: 2027, season: 2028, fillFromA1WithoutNationalPlace: true, fallbackToA2: true },
      copaDoBrasil: { places: 5, excludeNationalSeries: ["A"], season: 2028, fallbackToA2WhenAllA1Qualified: true }
    }
  }
});

export function getCompetitionRules(competitionId) {
  return competitionRules[competitionId] ?? null;
}
