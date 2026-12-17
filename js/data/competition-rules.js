// Critérios oficiais resumidos dos regulamentos específicos 2027.
// Datas e intervalos do calendário são decisões do Manager2027, não datas oficiais.
export const competitionRules = Object.freeze({
  "carioca-2027": {
    source: "FERJ — REC Estadual Série A 2027",
    firstPhase: { type: "cross-groups", rounds: 6, qualifiersPerGroup: 4, relegationPerGroup: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","fairPlayYellowPoints","redCards","draw"],
    discipline: { redCardYellowEquivalent: 3 },
    knockout: { quarterFinal: "single", semiFinal: "two-legs", final: "single", extraTime: false, penaltiesOnDraw: true },
    relegation: { group: "X", clubs: 4, rounds: 6, format: "double-round-robin", relegated: 1 },
    nationalQualification: {
      serieD: { places: 2, excludeNationalSeries: ["A","B","C"], season: 2028 },
      copaDoBrasil: { pendingValidation: true, note: "O art. 31, II, do REC 2027 remete às colocações do Estadual de 2026; não automatizar vagas de 2028 sem confirmação formal da FERJ/CBF." }
    }
  },
  "paulista-a1-2027": {
    source: "FPF — REC Paulistão Série A1 2027",
    firstPhase: { type: "single-table", matchesPerClub: 8, qualifiers: 8, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards","draw"],
    knockout: { quarterFinal: "single", semiFinal: "single", final: "configurable-single-or-two-legs", extraTime: false, penaltiesOnDraw: true },
    finalDefault: "two-legs",
    nationalQualification: {
      serieD: { places: 3, excludeNationalSeries: ["A","B","C","D"], season: 2028, pendingFinalStateRule: true },
      copaDoBrasil: { places: 5, excludeSerieA: true, season: 2028, pendingFinalStateRule: true }
    }
  }
});

export function getCompetitionRules(competitionId) {
  return competitionRules[competitionId] ?? null;
}
