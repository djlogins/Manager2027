// Critérios oficiais resumidos dos regulamentos específicos 2027.
// Datas-base oficiais são preservadas; datas sem tabela oficial permanecem identificadas como simulação.
export const competitionRules = Object.freeze({

  "england-championship-2026-27": {source:"EFL — Sky Bet Championship 2026/27",tiebreakers:["goalDifference","goalsFor","wins"],firstPhase:{type:"single-round-robin-home-away",clubs:24,rounds:46,matches:552},promotion:{directPlaces:2,playoffPositions:[3,4,5,6],playoffFinal:"Wembley"},relegation:{directPlaces:3}},
  "england-league-one-2026-27": {source:"EFL — Sky Bet League One 2026/27",tiebreakers:["goalDifference","goalsFor","wins"],firstPhase:{type:"single-round-robin-home-away",clubs:24,rounds:46,matches:552},promotion:{directPlaces:2,playoffPositions:[3,4,5,6],playoffFinal:"Wembley"},relegation:{directPlaces:4}},
  "england-league-two-2026-27": {source:"EFL — Sky Bet League Two 2026/27",tiebreakers:["goalDifference","goalsFor","wins"],firstPhase:{type:"single-round-robin-home-away",clubs:24,rounds:46,matches:552},promotion:{directPlaces:3,playoffPositions:[4,5,6,7],playoffFinal:"Wembley"},relegation:{directPlaces:2}},
  "england-fa-cup-2026-27": {source:"The FA — Emirates FA Cup 2026/27",knockout:{participants:124,format:"single-elimination",matches:123,extraTime:true,penaltiesAfterExtraTime:true,entryRounds:{premierLeague:"third-round-proper",championship:"third-round-proper",leagueOne:"first-round-proper",leagueTwo:"first-round-proper",nonLeague32:"first-round-proper"}},calendar:{extraPreliminary:"2026-08-08",preliminary:"2026-08-22",firstQualifying:"2026-09-05",secondQualifying:"2026-09-19",thirdQualifying:"2026-10-03",fourthQualifying:"2026-10-17",firstRoundProper:"2026-11-07",secondRoundProper:"2026-12-05",thirdRoundProper:"2027-01-09",fourthRoundProper:"2027-02-13",fifthRoundProper:"2027-03-06",quarterFinal:"2027-04-03",semiFinal:"2027-04-24",final:"2027-05-22"}},
  "england-efl-cup-2026-27": {source:"EFL — Carabao Cup 2026/27",knockout:{participants:92,format:"single-elimination",matches:93,preliminary:{matches:2,clubs:4},roundOne:{clubs:70,matches:35,regionalized:true},roundTwo:{clubs:46,matches:23,premierLeagueEntrants:11,regionalized:true},roundThree:{clubs:32,matches:16,premierLeagueEntrants:9,openDraw:true},semiFinalLegs:2,extraTimeFromSemiFinal:true,penaltiesAfterExtraTime:true,penaltiesDirectlyThroughQuarterFinals:true},calendar:{roundOne:"2026-08-07",roundTwo:"2026-08-24",roundThree:["2026-09-07","2026-09-14"],roundFour:"2026-10-26",roundFive:"2026-12-14",semiFinalFirstLeg:"2027-01-11",semiFinalSecondLeg:"2027-02-01",final:"2027-03-21"}},

  "netherlands-eredivisie-2026-27": {source:"KNVB — Eredivisie 2026/27",tiebreakers:["goalDifference","goalsFor","wins","headToHead"],firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},relegation:{directPlaces:2,playoffPosition:16,playoffAgainst:"netherlands-promotion-playoff-2026-27"},europeanQualification:{associationRank:6,championsLeagueLeaguePhase:1,championsLeagueQualifyingPosition:2,europaLeagueQualifyingPosition:3,cupWinnerEuropaLeagueLeaguePhase:true,conferenceLeaguePlayoffPositions:[4,5,6,7],totalPlaces:5}},
  "netherlands-eerste-divisie-2026-27": {source:"KNVB — Eerste Divisie 2026/27; regra personalizada do Manager2027",tiebreakers:["goalDifference","goalsFor","wins","headToHead"],firstPhase:{type:"single-round-robin-home-away",clubs:20,rounds:38,matches:380},promotion:{directPlaces:2,periodChampions:4,playoffBestAdditionalClubs:2,playoffPlaces:6,reserveTeamsCannotPromote:true},relegation:{directPlaces:0,policy:"no-relegation-by-project-decision"}},
  "netherlands-promotion-playoff-2026-27": {source:"KNVB — nacompetitie 2026/27",participants:{eredivisiePosition:16,eersteDivisieEligiblePlaces:6},knockout:{legs:"official-stage-dependent",extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true,awayGoals:false}},
  "netherlands-knvb-beker-2026-27": {source:"KNVB/VI — Eurojackpot KNVB Beker 2026/27; adaptação do Manager2027",knockout:{participants:34,format:"single-elimination",extraTime:"2x15",penaltiesAfterExtraTime:true},adaptation:{amateurClubs:false,lowerDivisions:false,reserveTeams:false,officialFormat:false}},
  "portugal-liga-1-2026-27": {source:"Liga Portugal — Primeira Liga 2026/27",tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","wins","goalsFor","playoff"],tieBreakResolution:{twoClubs:"jogo de desempate em campo neutro, com 30 minutos de prorrogação e pênaltis se necessário",threeOrMore:"mini-torneio a uma volta em campo neutro"},firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},relegation:{directPlaces:2,playoffPosition:16,playoffAgainst:"portugal-promotion-playoff-2026-27",legs:2,dates:["2027-05-29","2027-06-06"]},europeanQualification:{associationRank:6,championsLeagueLeaguePhase:2,championsLeagueQualifyingPosition:3,europaLeague:"Taça de Portugal winner and league redistribution",conferenceLeague:"league redistribution",totalPlaces:5}},
  "portugal-liga-2-2026-27": {source:"Liga Portugal 2 2026/27; regra personalizada do Manager2027",tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","wins","goalsFor"],firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},promotion:{directPlaces:2,playoffPosition:"best-next-eligible-club",playoffAgainst:"16º da Primeira Liga",reserveTeamsCannotPromote:true},relegation:{directPlaces:0,policy:"no-relegation-by-project-decision"}},
  "portugal-promotion-playoff-2026-27": {source:"Liga Portugal — Play-off de acesso 2026/27",knockout:{legs:2,dates:["2027-05-29","2027-06-06"],extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true,awayGoals:false},promotion:{challenger:"melhor clube elegível seguinte da Liga Portugal 2",incumbent:"16º da Primeira Liga"}},
  "portugal-taca-de-portugal-2026-27": {source:"FPF — Taça de Portugal 2026/27; formato adaptado do Manager2027",knockout:{participants:33,entryOrder:["15 clubes elegíveis da Liga 2: sete jogos e uma folga","18 clubes da Primeira Liga entram na segunda fase; 26 clubes disputam dez jogos e seis folgas","oitavas, quartas, semifinais em ida e volta e final única"],singleMatch:true,semiFinalLegs:2,extraTime:"2x15",penaltiesAfterExtraTime:true},adaptation:{amateurClubs:false,lowerDivisions:false,reserveTeams:false,officialFormat:false}},
  "france-ligue-1-2026-27": {source:"LFP — Ligue 1 2026/27",firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},relegation:{directPlaces:2,playoffPosition:16,playoffAgainst:"france-ligue-2-2026-27-promotion-playoff-winner",legs:2,dates:["2027-06-03","2027-06-06"]},europeanQualification:{associationRank:5,championsLeagueLeaguePhase:3,championsLeagueQualifyingPosition:4,europaLeague:"coupe-de-france-winner-and-league-redistribution",conferenceLeague:"league-redistribution",totalPlaces:7}},
  "france-ligue-2-2026-27": {source:"LFP — Ligue 2 BKT 2026/27",firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},promotion:{directPlaces:2,playoffSequence:["4º x 5º em jogo único","Vencedor x 3º em jogo único","Vencedor x 16º da Ligue 1 em ida e volta"],playoffPositions:[3,4,5],playoffWinnerVsLigue1Position:16,playoffDates:["2027-05-25","2027-05-28"],barrageDates:["2027-06-03","2027-06-06"]},relegation:{directPlaces:2,playoffPosition:16,playoffAgainst:"france-ligue-3-2026-27-promotion-playoff-winner",legs:2,dates:["2027-06-01","2027-06-06"]}},
  "france-ligue-3-2026-27": {source:"FFF — Ligue 3 2026/27; regra customizada do Manager2027",firstPhase:{type:"single-round-robin-home-away",clubs:18,rounds:34,matches:306},promotion:{directPlaces:2,playoffSequence:["3º x 6º","4º x 5º","Final entre vencedores","Vencedor x 16º da Ligue 2 em ida e volta"],playoffPositions:[3,4,5,6],playoffDates:["2027-05-25","2027-05-28"],barrageDates:["2027-06-01","2027-06-06"],playoffWinnerVsLigue2Position:16},relegation:{directPlaces:0,policy:"no-relegation-to-lower-division-by-project-decision"}},
  "france-ligue-3-ligue-2-barrage-2026-27": {source:"FFF/LFP — barragem 2026/27",knockout:{legs:2,dates:["2027-06-01","2027-06-06"],extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},promotion:{challenger:"Vencedor dos playoffs da Ligue 3",incumbent:"16º da Ligue 2"}},
  "france-coupe-de-france-2026-27": {source:"FFF — regulamento 2026/27; formato adaptado do Manager2027",knockout:{participants:54,entryOrder:["Ligue 3 na fase preliminar","Ligue 2 na fase seguinte","repescagem de 16 para 14 classificados inferiores","os 18 clubes da Ligue 1 entram nos 16 avos de final"],singleMatch:true,extraTime:"2x15",penaltiesAfterExtraTime:true},adaptation:{amateurClubs:false,officialFormat:false}},
  "germany-dfb-pokal-2026-27": {
    source: "DFB — DFB-Pokal 2026/27, modo de disputa e regulamento disciplinar",
    knockout: { allRounds: "single-match", extraTime: "2x15", penaltiesAfterExtraTime: true },
    discipline: { yellowCardsToSuspend: 5, redCardSuspensionMatches: 1, redCardCarryOverToNextSeason: true },
    videoAssistantReferee: { fromRound: 2 }
  },
  "brasileirao-serie-d-2027": { source: "REC Série D 2026 como referência; REC 2027 pendente", firstPhase: { groups: 16, clubsPerGroup: 6, rounds: 10, matchesPerGroup: 30, qualifiersPerGroup: 4, totalMatches: 480 }, secondPhase: { clubs: 64, ties: 32, format: "two-legs" }, thirdPhase: { clubs: 32, ties: 16, format: "two-legs", guaranteedSerieD2028: true }, fourthPhase: { clubs: 16, ties: 8, format: "two-legs" }, fifthPhase: { clubs: 8, ties: 4, format: "two-legs" }, playoffs: { clubs: 4, ties: 2, format: "two-legs", promotionPlaces: 2 }, sixthPhase: { clubs: 4, ties: 2, format: "two-legs", promotionPlaces: 4 }, seventhPhase: { clubs: 2, ties: 1, format: "two-legs" }, promotionPlaces: 6, championCopaDoBrasil2028: "third-phase-provisional", calendar: { startDate: "2027-04-04", endDate: "2027-09-12", pauseStart: "2027-06-19", pauseEnd: "2027-07-10" } },
  "brasileirao-serie-c-2027": {
    source: "CBF — comunicado de manutenção do formato em 2027 + REC Série C 2026 como referência provisória; REC 2027 detalhado pendente",
    firstPhase: { type: "single-round-robin", clubs: 24, rounds: 23, matches: 276, qualifiers: 8, relegated: 2 },
    secondPhase: { type: "two-groups", groups: 2, clubsPerGroup: 4, format: "double-round-robin", matchesPerGroup: 12, matchesPerClub: 6, promotionPerGroup: 2, tiebreakers: ["wins", "goalDifference", "goalsFor", "headToHead", "redCards", "yellowCards"] },
    final: { type: "two-legs", firstLegDate: "2027-10-25", secondLegDate: "2027-10-31", tiebreakers: ["points", "aggregateGoalDifference", "penalties"] },
    promotion: { places: 4, destination: "brasileirao-serie-b-2028" },
    relegation: { places: 2, destination: "brasileirao-serie-d-2028" },
    calendar: { startDate: "2027-04-04", endDate: "2027-10-31", pauseStart: "2027-06-19", pauseEnd: "2027-07-10" },
    tiebreakers: ["wins", "goalDifference", "goalsFor", "redCards", "yellowCards"]
  },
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
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards","lot"],
    discipline: { yellowCardsToSuspend: 3, yellowResetAfterRound: 8, redCardSuspensionMatches: 1 },
    knockout: { quarterFinal: "single", semiFinal: "single", final: "configurable-single-or-two-legs", penaltiesOnDraw: true },
    finalDefault: null,
    nationalQualification: {
      serieD: { places: 3, excludeNationalSeries: ["A","B","C","D"], excludeSeason: 2027, season: 2028, fillFromA1WithoutNationalPlace: true, fallbackToA2: true },
      copaDoBrasil: { places: 5, excludeNationalSeries: ["A"], season: 2028, fallbackToA2WhenAllA1Qualified: true }
    }
  }
  ,"amapaense-2027": {
    source: "FAF — Regulamento Específico do Amapazão Série A 2027",
    firstPhase: { type: "single-table", rounds: 7, matchesPerClub: 7, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead"],
    knockout: { semiFinal: "two-legs-seed-advantage", final: "single", finalPenaltiesOnDraw: true },
    semiFinalAdvantage: "Os dois clubes mais bem classificados fazem o segundo jogo em casa e avançam em caso de empate no placar agregado.",
    relegation: { places: 2, season: 2028 },
    nationalQualification: {
      serieD: { championAndRunnerUp: true, season: 2028 },
      copaDoBrasil: { championRunnerUpAndThird: true, season: 2028 },
      copaNorte: { champion: true, season: 2028 }
    }
  },
  "amazonense-2027": {
    source: "FAF — Barezão Sicredi 2027; Conselho Técnico de 10/11/2026 e tabela detalhada publicada em 25/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, directSemiFinalists: 2, playoffPlaces: [3,6], preservedPlace: 7, relegated: 1 },
    playoffs: { pairings: "3º x 6º; 4º x 5º", legs: 2, higherSeedAdvantageOnAggregateTie: true },
    semiFinals: { pairings: "1º x vencedor de 4º x 5º; 2º x vencedor de 3º x 6º", legs: 2, higherSeedAdvantage: false, penaltiesOnAggregateTie: true },
    final: { legs: 1, neutralVenue: "Arena da Amazônia", penaltiesOnDraw: true, dateWindow: ["2027-03-20","2027-03-21"] },
    relegation: { places: 1, destination: "amazonense-serie-b-2028" },
    calendar: {
      startDate: "2027-01-09", endDate: "2027-03-21",
      roundDates: ["2027-01-09/2027-01-10","2027-01-13/2027-01-14","2027-01-16/2027-01-18","2027-01-22/2027-01-24","2027-01-30/2027-01-31","2027-02-12/2027-02-15","2027-02-20"],
      playoffDates: ["2027-02-27/2027-02-28","2027-03-06/2027-03-07"],
      semiFinalDates: ["2027-03-10/2027-03-11","2027-03-13/2027-03-14"],
      finalDates: ["2027-03-20","2027-03-21"]
    },
    var: { knockoutPhases: "FAF-funded", firstPhase: "club-request-and-cost" }
  },
  "tocantinense-2027": {
    source: "FTF — Regulamento e tabela do Campeonato Tocantinense 2027, divulgados em 13/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, matchesPerClub: 7, qualifiers: 4, relegated: 2 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","draw"],
    semiFinal: { type: "two-legs", pairings: ["1º x 4º","2º x 3º"], matches: 4, higherCampaignReturnLegHome: true, tiebreakers: ["points","goalDifference","penalties"] },
    final: { type: "two-legs", matches: 2, higherCampaignReturnLegHome: true, tiebreakers: ["points","goalDifference","penalties"] },
    relegation: { places: 2, criteria: "7º e 8º colocados na primeira fase", destination: "tocantinense-segunda-divisao-2028" },
    nationalQualification: { copaDoBrasil: { places: 3, ranking: ["champion","runnerUp","thirdPlace"], season: 2028 }, serieD: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, copaVerde: { status: "pending-cbf-confirmation", season: 2028 } },
    calendar: { startDate: "2027-01-16", endDate: "2027-03-20", firstPhaseDates: ["2027-01-16","2027-01-23","2027-01-30","2027-02-06","2027-02-09","2027-02-13","2027-02-20"], semiFinalDates: ["2027-02-27","2027-03-06"], finalDates: ["2027-03-13","2027-03-20"], knockoutDatesEstimated: true }
  },
  "sergipano-2027": {
    source: "FSF — Regulamento Específico do Campeonato Sergipano Série A1 2027 e tabela revisada em 21/12/2026",
    firstPhase: { type: "cross-group-double-round-robin", groups: 2, clubsPerGroup: 5, rounds: 10, matches: 50, matchesPerClub: 10, directQualifiers: 2, playoffQualifiers: 4 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"],
    playoff: { type: "single-match-within-group", pairings: ["2º A x 3º A","2º B x 3º B"], matches: 2, penaltiesOnDraw: true },
    semiFinal: { type: "two-legs", pairings: ["1º x 4º","2º x 3º"], matches: 4, higherCampaignReturnLegHome: true, tiebreakers: ["points","goalDifference","penalties"] },
    final: { type: "two-legs", matches: 2, higherCampaignReturnLegHome: true, tiebreakers: ["points","goalDifference","penalties"] },
    relegation: { places: 2, criteria: "9º e 10º na classificação geral da primeira fase", destination: "sergipano-serie-a2-2028" },
    nationalQualification: { copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, copaDoNordeste: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, serieD: { places: 2, ranking: ["champion","runnerUp"], season: 2028 } },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-20", firstPhaseDates: ["2027-01-09/2027-01-10","2027-01-13/2027-01-14","2027-01-16/2027-01-17","2027-01-20/2027-01-21","2027-01-23/2027-01-24","2027-01-30/2027-01-31","2027-02-06/2027-02-07","2027-02-13/2027-02-14","2027-02-17/2027-02-18","2027-02-20/2027-02-21"], playoffDates: ["2027-02-27/2027-02-28"], semiFinalDates: ["2027-03-06/2027-03-07","2027-03-10/2027-03-11"], finalDates: ["2027-03-13","2027-03-20"] }
  },
  "roraimense-2027": {
    source: "FRF — apresentação, regulamento e tabela detalhada do Campeonato Roraimense 2027; tabela divulgada em dezembro de 2026",
    firstPhase: { type: "single-round-robin", clubs: 7, rounds: 6, matches: 21, matchesPerClub: 6, qualifiers: 4 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    semiFinal: { type: "single-match", pairings: ["1º x 4º","2º x 3º"], matches: 2, date: "2027-02-27", higherCampaignHome: true, penaltiesOnDraw: true },
    final: { type: "single-match", matches: 1, date: "2027-03-06", higherCampaignHome: true, penaltiesOnDraw: true },
    nationalQualification: { copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, copaNorte: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, serieD: { places: 2, ranking: ["champion","runnerUp"], season: 2028 } },
    calendar: { startDate: "2027-01-16", endDate: "2027-03-06", firstPhaseDatesPublished: true, semiFinals: "2027-02-27", final: "2027-03-06", venue: "Estádio Canarinho" }
  },
  "rondoniense-2027": {
    source: "FFER — Regulamento Específico do Rondoniense Sicredi 2027 e congresso técnico",
    firstPhase: { type: "two-regional-groups-double-round-robin", groups: 2, clubsPerGroup: 4, rounds: 6, matches: 24, directSemiFinalists: 2 },
    playoff: { type: "single-match-cross-group", pairings: ["2º Capital x 3º Interior", "2º Interior x 3º Capital"], homeAdvantage: "second-place", drawAdvantage: "second-place", matches: 2 },
    semiFinal: { type: "two-legs", clubs: 4, matches: 4 },
    thirdPlace: { type: "single-match", matches: 1, winnerCopaDoBrasil2028: true },
    final: { dateWindow: ["2027-03-13","2027-03-14"], format: "pending-official-detail" },
    calendar: { startDate: "2027-01-16", endDate: "2027-03-14", firstPhaseDatesGenerated: true }
  },
  "baiano-2027": {
    source: "FBF — Regulamento Baianão Série A 2027 e tabela atualizada em 20/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHeadPoints","headToHeadGoalDifference","redCards","yellowCards","draw"],
    knockout: { semiFinal: "single", final: "single", penaltiesOnDraw: true },
    semiFinals: { pairings: "1º x 4º; 2º x 3º", homeAdvantage: "top-two-first-phase" },
    final: { homeAdvantage: "best-campaign-across-first-phase-and-semifinal", dateWindow: ["2027-03-06","2027-03-07"] },
    relegation: { places: 2, destination: "baiano-serie-b-2028" },
    nationalQualification: {
      copaDoNordeste: { championAndRunnerUp: true, thirdPlaceByRNC: 2027, season: 2028 },
      copaDoBrasil: { championRunnerUpAndThird: true, fourthIfCopaGovernadorNotHeld: true, season: 2028 },
      serieD: { places: 3, excludeNationalSeries: ["A","B","C","D"], season: 2028 }
    },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-07", detailedRounds: [1,2,3,4,9], roundWindows: ["2027-01-23/2027-01-24","2027-01-30/2027-01-31","2027-02-06/2027-02-07","2027-02-13/2027-02-14"], semiFinalWindow: ["2027-02-27","2027-02-28"], finalWindow: ["2027-03-06","2027-03-07"] }
  }
  ,"acreano-2027": {
    source: "FFAC — formato aprovado no congresso técnico e tabela atualizada em 21/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, higherSeedAdvantageOnEqualPointsAndGoalDifference: true },
    thirdPlace: { legs: 1, winnerCopaDoBrasil2028Place: 3 },
    final: { legs: 1, penaltiesOnDraw: true },
    relegation: { places: 2, destination: "acreano-serie-b-2028" },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-22", semiFinalDates: ["2027-03-06","2027-03-13"], thirdPlaceDate: "2027-03-19", finalDate: "2027-03-22", updatedFirstFixtures: true }
  }
  ,"alagoano-2027": {
    source: "FAF — regulamento específico e tabela detalhada do Alagoano Série A 2027, publicada em 18/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, qualifiers: 4, relegated: 1 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, higherSeedHomeSecondLeg: true, penaltiesOnAggregateTie: true },
    final: { legs: 2, firstLegDate: "2027-02-27", secondLegDate: "2027-03-06", penaltiesOnAggregateTie: true },
    relegation: { places: 1, destination: "alagoano-serie-b-2028" },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-06", semiFinalWindows: [["2027-02-13","2027-02-14"],["2027-02-20","2027-02-21"]], finalDates: ["2027-02-27","2027-03-06"] }
  }
  ,"brasiliense-2027": {
    source: "FFDF — Regulamento Específico do Candangão Série A 2027 e tabela básica publicada em 10/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards","draw"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, higherSeedHomeSecondLeg: true, higherSeedAdvantageOnAggregateTie: true, dates: [["2027-03-06","2027-03-07"],["2027-03-13","2027-03-14"]] },
    final: { legs: 1, date: "2027-03-20", time: "16:00", venue: "Arena BRB Mané Garrincha", penaltiesOnDraw: true },
    relegation: { places: 2, destination: "candangao-serie-b-2028" },
    nationalPlaces: { champion: ["brasileirao-serie-d-2028","copa-do-brasil-2028","copa-centro-oeste-2028"], runnerUp: "conditional-on-available-spots" },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-20", roundWindows: [["2027-01-09","2027-01-10"],["2027-01-16","2027-01-17"],["2027-01-20"],["2027-01-23","2027-01-24"],["2027-01-30","2027-01-31"],["2027-02-04","2027-02-06"],["2027-02-13","2027-02-14"],["2027-02-20","2027-02-21"],["2027-02-27","2027-02-28"]], carnivalPause: ["2027-02-07","2027-02-11"] }
  },
  "maranhense-2027": {
    source: "FMF — Regulamento Específico e Tabela Base publicados em 19/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, qualifiers: 4, relegated: 1 },
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, topTwoHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"], dates: [["2027-02-20","2027-02-21"],["2027-02-27","2027-02-28"]] },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"], dates: [["2027-03-06","2027-03-07"],["2027-03-13"]] },
    relegation: { places: 1, destination: "maranhense-serie-b-2028" },
    nationalPlaces: { copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }, serieD: { places: 3, ranking: ["champion","runnerUp","thirdPlace"], season: 2028, eligibility: "subject-to-CBF-division-and-vacancy-rules" } },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"],
    calendar: { startDate: "2027-01-09", endDate: "2027-03-13" }
  },
  "goiano-2027": {
    source: "FGF — REC oficial publicado em 19/11/2026 e tabela detalhada publicada em 18/12/2026",
    firstPhase: { type: "three-cross-groups-single-round-robin", groups: 3, clubsPerGroup: 4, clubs: 12, matchesPerClub: 8, rounds: 8, matches: 48, qualifiers: 8, directRelegated: 1 },
    quarterFinal: { type: "single-match", pairings: ["1º x 8º", "2º x 7º", "3º x 6º", "4º x 5º"], higherSeedHome: true, tie: "penalties" },
    semiFinal: { type: "two-legs", pairing: "melhor campanha x 4ª; 2ª x 3ª", tiebreakers: ["points", "aggregateGoalDifference", "penalties"] },
    final: { type: "two-legs", higherCampaignHomeSecondLeg: true, tiebreakers: ["points", "aggregateGoalDifference", "penalties"] },
    copaGoias: { type: "two-legs-semifinals-and-final", participants: "four-quarterfinal-losers", purpose: "define-5th-through-8th-place", trophyName: "Troféu Maguito Vilela", prizeMoney: 100000 },
    relegation: { direct: 1, playoff: "10º x 11º if points gap <= 6 or wins gap <= 2; return only if cumulative points gap <= 3 or wins gap <= 1", legs: 2 },
    tiebreakers: ["wins", "goalDifference", "goalsFor", "redCards", "yellowCards", "draw"], interiorChampion: "first interior club in final ranking"
  },
  "capixaba-2027": {
    source: "FES — Regulamento Específico do Campeonato Estadual Série A 2027 e tabela detalhada publicada em 07/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 8, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHeadPoints","redCards","yellowCards","draw"],
    quarterFinals: { pairings: "8º x 1º; 7º x 2º; 6º x 3º; 5º x 4º", legs: 2, topFourHomeSecondLeg: true, topFourAggregateTieAdvantage: true, dates: [["2027-02-24"],["2027-02-27"]] },
    semiFinals: { pairings: "confronto 4 x confronto 1; confronto 3 x confronto 2", legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties", dates: [["2027-03-06"],["2027-03-13"]] },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties", dates: [["2027-03-20"],["2027-03-27"]] },
    relegation: { places: 2, destination: "capixaba-serie-b-2028" },
    nationalPlaces: { champion: ["brasileirao-serie-d-2028","copa-do-brasil-2028","copa-regional-2028"], runnerUp: "copa-do-brasil-2028" },
    calendar: { startDate: "2027-01-12", endDate: "2027-03-27", firstPhaseLastRoundSimultaneous: true }
  }
,
  "catarinense-2027": {
    source: "FCF — REC do Catarinense Fort Atacadista Série A 2027, homologado em 10/12/2026; tabela detalhada publicada em 24/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHeadPoints","redCards","yellowCards","draw"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 1, higherSeedHome: true, penaltiesOnDraw: true },
    thirdPlace: { legs: 2, higherCampaignHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"], copaDoBrasil2028Place: 3 },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"] },
    relegation: { places: 2, destination: "catarinense-serie-b-2028" },
    nationalQualification: {
      copaDoBrasil: { places: 3, ranking: ["champion","runnerUp","thirdPlace"], season: 2028 },
      serieD: { places: 2, excludeNationalSeries: ["A","B","C"], season: 2028 }
    },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-07", firstPhaseLastRound: "2027-02-17", knockoutWindows: [["2027-02-20","2027-02-21"],["2027-02-24","2027-02-25"],["2027-03-06","2027-03-07"]] }
  },
  "cearense-2027": {
    source: "FCF — Regulamento Específico do Cearense Série A 2027, Tabela Detalhada publicada em 16/12/2026 e IMT 01CSA/27 de 07/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2, homeMatches: { topFiveFcfRanking: 5, remainingFive: 4 } },
    tiebreakers: ["wins","goalDifference","goalsFor","redCards","yellowCards","headToHead","draw"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 1, higherSeedHome: true, penaltiesOnDraw: true },
    thirdPlace: { legs: 1, higherCampaignHome: true, penaltiesOnDraw: true },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    relegation: { places: 2, destination: "cearense-serie-b-2028" },
    nationalQualification: {
      copaDoBrasil: { places: 3, ranking: ["champion","runnerUp","thirdPlace"], season: 2028, conditionalFourth: "Taça Fares Lopes 2027; se não realizada ou sem quórum CBF, 4º colocado do Cearense" },
      serieD: { places: 3, ranking: "melhores classificados elegíveis", excludeNationalSeries: ["A","B","C","D"], season: 2028 }
    },
    calendar: { startDate: "2027-01-03", endDate: "2027-03-07", firstPhaseLastRound: "2027-02-14", knockoutDates: ["2027-02-21","2027-02-28","2027-03-07"] }
  }
  ,
  "mineiro-2027": {
    source: "FMF — REC Campeonato Mineiro SICOOB 2027 — Módulo I e tabela detalhada atualizada pelas Notas Oficiais 297/2026, 298/2026 e 299/2026",
    firstPhase: { type: "cross-group-single-round-robin", groups: 2, clubsPerGroup: 6, rounds: 6, matches: 36, qualifiersPerGroup: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"],
    quarterFinals: { pairings: "4º A x 1º A; 3º A x 2º A; 4º B x 1º B; 3º B x 2º B", legs: 2, higherSeedHomeSecondLeg: true, aggregateTie: "penalties" },
    semiFinals: { pairings: "vencedor C x vencedor D; vencedor E x vencedor F", legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    inconfidencia: { clubs: 4, semiFinals: { legs: 2 }, final: { legs: 2 }, aggregateTie: "penalties" },
    interiorChampion: { conditional: true, rules: "Clube do interior mais bem colocado; se nenhum chegar à final e dois forem eliminados na semifinal, disputam o título em ida e volta." },
    relegation: { places: 2, destination: "mineiro-modulo-ii-2028", rule: "Último colocado de cada grupo" },
    calendar: { startDate: "2027-01-03", firstPhaseEnd: "2027-01-23", quarterFinals: ["2027-01-31","2027-02-06"], semiFinals: ["2027-02-14","2027-02-21"], final: ["2027-02-28","2027-03-07"] },
    calendarCoverage: "Tabela detalhada oficial cobre os 36 jogos da fase classificatória; datas das fases finais conforme REC, sem horários ou estádios publicados."
  },
  "mato-grossense-2027": {
    source: "FMF — Conselho Técnico de 10/11/2026 e Tabela Básica publicada em 23/11/2026; regulamento específico detalhado ainda pendente",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 6, directSemiFinalists: 2, quarterFinalists: 4, relegated: 2 },
    quarterFinals: { pairings: "3º x 6º; 4º x 5º", legs: 1, higherSeedHome: true, penaltiesOnDraw: true },
    semiFinals: { pairings: "1º x vencedor de 4º x 5º; 2º x vencedor de 3º x 6º", legs: 2, higherSeedHomeSecondLeg: true, aggregateTie: "penalties" },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    relegation: { places: 2, destination: "mato-grossense-serie-b-2028" },
    nationalQualification: { copaDoBrasil: { places: 3, ranking: ["champion", "runnerUp", "thirdPlace"], season: 2028 }, serieD: { places: 2, ranking: ["finalist1", "finalist2"], season: 2028, eligibility: "subject-to-CBF-division-and-vacancy-rules" } },
    tiebreakers: ["wins", "goalDifference", "goalsFor", "headToHead", "redCards", "yellowCards", "draw"],
    calendar: { startDate: "2027-01-09", firstPhaseLastRound: ["2027-02-17", "2027-02-18"], finalWindow: [["2027-03-06", "2027-03-07"], ["2027-03-13", "2027-03-14"]] },
    calendarCoverage: "Tabela básica lista os 45 confrontos e mandos; apenas as duas primeiras rodadas têm datas/horários/estádios publicados no comunicado consultado. Datas posteriores geradas dentro das datas-base."
  },
  "paraense-2027": {
    source: "FPF — REC do Campeonato Paraense Série A1 2027 e tabela detalhada publicada em 22/11/2026",
    firstPhase: { type: "cross-groups", groups: 2, clubsPerGroup: 6, rounds: 6, matches: 36, matchesPerClub: 6, qualifiers: 8, relegated: 2 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","redCards","yellowCards"],
    quarterFinal: { type: "single", pairings: "1º x 8º; 2º x 7º; 3º x 6º; 4º x 5º", higherCampaignHome: true, draw: "penalties" },
    semiFinal: { type: "single", higherCampaignHome: true, draw: "penalties" },
    final: { type: "two-legs", higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    relegation: { places: 2, destination: "paraense-serie-a2-2028" },
    supercopa: { match: "Paysandu x Capitão Poço", countsForFirstRound: true, draw: "penalties-for-title-only" },
    calendar: { startDate: "2027-01-09", firstPhaseEnd: "2027-02-14", finalWindow: ["2027-03-06","2027-03-14"] }
  },
  "paraibano-2027": {
    source: "FPF-PB — fórmula e tabela básica aprovadas no Conselho Técnico de 23/11/2026; calendário detalhado pendente",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, qualifiers: 4, relegated: 2 },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    final: { legs: 1, higherCampaignHome: true, draw: "penalties" },
    relegation: { places: 2, destination: "paraibano-serie-b-2028" },
    nationalQualification: {
      copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 },
      copaDoNordeste: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }
    },
    calendar: { startDate: "2027-01-16", endDate: "2027-03-28", firstPhaseRounds: 9, semiFinals: ["2027-03-17","2027-03-21"], final: "2027-03-28" },
    calendarCoverage: "Tabela básica oficial lista os 45 confrontos e mandos, sem dias e horários individuais. Datas das rodadas e semifinais são janelas geradas; final em jogo único."
  },
  "paranaense-2027": {
    source: "FPF-PR — Regulamento Específico do Campeonato Paranaense 2027 (23/11/2026) e Tabela Desmembrada homologada em 17/12/2026",
    firstPhase: { type: "cross-group-single-round-robin", groups: 2, clubsPerGroup: 6, rounds: 6, matches: 36, qualifiersPerGroup: 4 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    quarterFinals: { pairings: ["1º A x 4º A","2º A x 3º A","1º B x 4º B","2º B x 3º B"], legs: 2, higherSeedHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
    semiFinals: { pairings: ["vencedor C x vencedor D","vencedor E x vencedor F"], legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "points-goal-difference-penalties" },
    descent: { clubs: 4, pairings: ["1º do ranking x 4º do ranking","2º do ranking x 3º do ranking"], legs: 2, winnersRemain: true, losersRelegated: 2 },
    relegation: { places: 2, destination: "paranaense-2-divisao-2028" },
    nationalQualification: { copaDoBrasil: { ranking: "final-ranking", season: 2028 }, serieD: { ranking: "final-ranking-excluding-national-series-a-b-c", season: 2028 } },
    calendar: { startDate: "2027-01-03", endDate: "2027-03-07", firstPhaseRounds: 6, quarterFinals: ["2027-01-27","2027-01-31"], descent: ["2027-01-27","2027-01-31"], semiFinals: ["2027-02-14","2027-02-21"], final: ["2027-02-28","2027-03-07"] },
    calendarCoverage: "Tabela desmembrada oficial cobre os 36 jogos da primeira fase com datas, horários e estádios; as datas das fases finais e do descenso são janelas geradas pelo Manager2027 dentro da vigência oficial."
  }
  ,"pernambucano-2027": {
    source: "FPF-PE — REC e tabela detalhada do Turno Frevo 2027, publicados em 11/12/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, directSemiFinalists: 2, secondPhasePlaces: [3,6], eliminatedPlaces: [7,10] },
    tiebreakers: ["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards","draw"],
    secondPhase: { pairings: "3º x 6º; 4º x 5º", legs: 2, higherSeedHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"] },
    semiFinals: { pairings: "1º x vencedor do Grupo C; 2º x vencedor do Grupo B", legs: 1, higherSeedHome: true, penaltiesOnDraw: true },
    final: { legs: 2, higherSeedHomeSecondLeg: true, tiebreakers: ["points","aggregateGoalDifference","penalties"] },
    nextEdition: { topEight: "turno-frevo-2028", bottomTwo: "turno-forro-2027-2028" },
    nationalQualification: { copaDoBrasil: { places: 4, season: 2028 }, copaDoNordeste: { places: 2, season: 2028 }, serieD: { places: 2, excludeNationalSeries: ["A","B","C","D"], season: 2028 } },
    calendar: { startDate: "2027-01-02", endDate: "2027-03-13", firstPhaseEnd: "2027-02-14", secondPhase: ["2027-02-17","2027-02-21"], semiFinals: ["2027-02-27","2027-02-28"], final: ["2027-03-07","2027-03-13"] }
  }
  ,"potiguar-2027": {
    source: "FNF — Regulamento Específico Campeonato Potiguar Arena das Dunas 13 Anos 2027 e tabela detalhada publicada em dezembro de 2026",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, matchesPerClub: 7, directSemiFinalists: 2, playoffPlaces: [3,4,5,6], relegated: 2 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    playoff: { pairings: "3º x 6º; 4º x 5º", legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    semiFinals: { legs: 2, firstPlaceFacesLowerTechnicalWinner: true, secondPlaceFacesHigherTechnicalWinner: true, aggregateTie: "penalties" },
    final: { legs: 2, venue: "Arena das Dunas", aggregateTie: "penalties" },
    relegation: { places: 2, destination: "potiguar-serie-b-2028" },
    finalRanking: { thirdFourth: "semifinal-losers-by-first-phase-technical-index", fifthSixth: "playoff-losers-by-first-phase-technical-index" },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-21", firstPhaseEnd: "2027-02-14", playoff: ["2027-02-17","2027-02-21"], semiFinals: ["2027-02-27","2027-03-07"], finalWindow: ["2027-03-13","2027-03-21"] },
    calendarCoverage: "Tabela detalhada oficial nas sete rodadas. Mata-mata e semifinais com datas publicadas, sem horários ou estádios individuais; finais na Arena das Dunas, datas individuais pendentes."
  },
  "piauiense-2027": {
    source: "FFP — formato e tabela do Campeonato Piauiense Série A 2027; detalhamento divulgado para as rodadas 1 a 6",
    firstPhase: { type: "single-round-robin", clubs: 8, rounds: 7, matches: 28, matchesPerClub: 7, qualifiers: 4, relegated: 2 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    semiFinals: { pairings: "1º x 4º; 2º x 3º", legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    final: { legs: 2, higherCampaignHomeSecondLeg: true, aggregateTie: "penalties" },
    relegation: { places: 2, destination: "piauiense-serie-b-2028" },
    nationalQualification: {
      copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 },
      copaDoNordeste: { places: 2, ranking: ["champion","runnerUp"], season: 2028 },
      serieD: { places: 2, ranking: ["champion","runnerUp"], season: 2028 }
    },
    calendar: { startDate: "2027-01-09", endDate: "2027-03-20", detailedRounds: 6 },
    calendarCoverage: "Tabela detalhada publicada para as rodadas 1 a 6. Um confronto da 4ª rodada, a 7ª rodada e o mata-mata não possuem detalhamento individual confiável; datas geradas são estimativas, sem horário ou estádio presumidos."
  },
  "sul-mato-grossense-2027": {
    source: "FFMS — tabela detalhada e formato do Campeonato Sul-Mato-Grossense Série A 2027, divulgados em 09 e 10/11/2026",
    firstPhase: { type: "single-round-robin", clubs: 10, rounds: 9, matches: 45, matchesPerClub: 9, directSemiFinalists: 2, playoffQualifiers: 4, relegated: 2 },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    playoff: { type: "two-legs", pairings: ["3º x 6º","4º x 5º"], matches: 4, dates: ["2027-02-27","2027-03-03"], aggregateTie: "penalties", higherCampaignHomeSecondLeg: true },
    semiFinal: { type: "two-legs", pairings: ["1º x 4º","2º x 3º"], matches: 4, dates: ["2027-03-06","2027-03-10"], aggregateTie: "penalties", higherCampaignHomeSecondLeg: true },
    final: { type: "two-legs", matches: 2, dates: ["2027-03-13","2027-03-21"], aggregateTie: "penalties", higherCampaignHomeSecondLeg: true },
    relegation: { places: 2, criteria: "9º e 10º colocados na primeira fase", destination: "sul-mato-grossense-serie-b-2028" },
    nationalQualification: {
      copaDoBrasil: { places: 2, ranking: ["champion","runnerUp"], season: 2028 },
      serieD: { places: 2, ranking: ["champion","runnerUp"], season: 2028 },
      copaCentroOeste: { places: 1, ranking: ["champion"], season: 2028 }
    },
    calendar: { startDate: "2027-01-16", endDate: "2027-03-21", firstPhaseDatesPublished: true, playoff: ["2027-02-27","2027-03-03"], semiFinals: ["2027-03-06","2027-03-10"], final: ["2027-03-13","2027-03-21"] },
    calendarCoverage: "Tabela detalhada oficial preservada nos 45 jogos da primeira fase. Fases eliminatórias usam datas-base publicadas, sem horários ou estádios presumidos."
  }
  ,"chile-primera-2027": {
    source: "ANFP — formato de Primera División de 30 datas e dois rebaixados; regras de 2027 detalhadas ainda pendentes",
    firstPhase: { type: "double-round-robin", clubs: 16, rounds: 30, matches: 240, matchesPerClub: 30 },
    champion: { criterion: "most-points-after-30-rounds", tiedFirstPlace: "single-match; penalties-if-drawn" },
    tiebreakers: ["points","wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"],
    relegation: { places: 2, destination: "chile-primera-b-2028" },
    nationalQualification: {
      copaLibertadores: { directGroupStage: 2, ranking: [1,2], season: 2028 },
      chile4Playoff: { leaguePosition: 3, opponent: "Copa Chile 2027 champion", season: 2028 },
      copaSulAmericana: { ranking: [4,5,6], season: 2028, note: "O perdedor do confronto Chile 4 também recebe vaga, com redistribuição se houver sobreposição." }
    },
    calendar: { startDate: "2027-01-30", endDate: "2027-12-05", detailedFixturePending: true },
    calendarCoverage: "Datas das rodadas geradas pelo Manager2027 dentro da janela de temporada informada pela imprensa; tabela detalhada oficial ainda não publicada."
  },
  "copa-de-la-liga-chile-2027": {
    source: "ANFP — bases 2026 como referência; imprensa chilena, formato 2027 reportado em 08/12/2026",
    participants: { clubs: 16, division: "Primera División" },
    groupStage: { type: "four-groups-double-round-robin", groups: 4, clubsPerGroup: 4, matchesPerClub: 6, qualifiersPerGroup: 2 },
    quarterFinals: { type: "two-legs", ties: 4, aggregateTie: "penalties" },
    semiFinals: { type: "two-legs", ties: 2, aggregateTie: "penalties" },
    final: { type: "single-match", neutralVenue: true, tied: "penalties" },
    nationalQualification: { copaLibertadores: { slot: "Chile 3", ranking: ["champion"], season: 2028 }, duplicateQualification: "Se o campeão já estiver classificado à Libertadores pela Liga, a vaga passa ao vice-campeão; demais duplicidades seguem as bases ANFP." },
    calendar: { startDate: "2027-05-24", endDate: "2027-07-18", detailedFixturePending: true },
    calendarCoverage: "Formato de 2027 reportado; grupos, cruzamentos e datas gerados pelo Manager2027 até publicação das bases e tabela detalhada."
  },
  "copa-chile-2027": {
    source: "Federación de Fútbol de Chile/ANFP — Bases Copa Chile 2026 como referência provisória; bases 2027 pendentes",
    participants: { clubs: 32, primeraDivision: 16, primeraB: 16 },
    groupStage: { type: "regional-double-round-robin", groups: 8, clubsPerGroup: 4, matchesPerClub: 6, qualifiersPerGroup: 2 },
    roundOf16: { type: "two-legs", ties: 8, aggregateTie: "penalties" },
    quarterFinals: { type: "two-legs", ties: 4, aggregateTie: "penalties" },
    semiFinals: { type: "two-legs", ties: 2, aggregateTie: "penalties" },
    final: { type: "single-match", neutralVenue: true, tied: "penalties" },
    nationalQualification: { copaLibertadores: { slot: "Chile 4", condition: "Campeão disputa partida única contra o 3º colocado da Liga de Primera; vencedor vai à Libertadores e perdedor à Sul-Americana.", season: 2028 }, duplicateQualification: "Se o campeão estiver impedido por classificação anterior, a vaga no playoff passa ao vice-campeão; demais sobreposições seguem as bases ANFP." },
    calendar: { startDate: "2027-03-06", endDate: "2027-11-28", detailedFixturePending: true },
    calendarCoverage: "Estrutura de 32 clubes e oito grupos baseada nas bases 2026; grupos e datas 2027 gerados pelo Manager2027, sujeitos à publicação das bases oficiais."
  }

  ,"liga-betplay-colombia-2027":{
    source:"DIMAYOR — formato Liga BetPlay I-2027 publicado em dezembro de 2026; regulamento detalhado 2027 pendente",
    firstPhase:{type:"single-round-robin-plus-classics",clubs:20,rounds:20,opponents:19,classicsRound:10,matchesPerClub:20,matchesPerTournament:200,homeMatches:10,awayMatches:10},
    quadrangulars:{type:"two-double-round-robin-groups",qualified:8,groups:2,clubsPerGroup:4,matchesPerClub:6,qualifiers:1},
    final:{type:"two-legs",participants:2,tiebreakers:["aggregateGoalDifference","penalties"]},
    relegation:{type:"promedio",calculation:"média de pontos por partidas disputadas no período definido pela DIMAYOR",rulesStatus:"2027-rec-pending"},
    tiebreakers:["points","wins","goalDifference","goalsFor","headToHead","fairPlay"],
    calendar:{aperturaStart:"2027-01-23",finalizacionStart:"2027-07-10",finalizacionDatesGenerated:true}
  },
  "copa-betplay-colombia-2027":{
    source:"DIMAYOR — Regulamento Copa BetPlay 2026 (arts. 5–18) como referência provisória; regulamento 2027 pendente",
    participants:{total:36,ligaBetPlay:20,torneoBetPlay:16,secondDivisionPlayable:false},
    qualification:{competition:"copa-sul-americana-2028",slot:"Colombia 1",winnerMustBeInLigaBetPlayNextSeason:true,redistribution:"melhor elegível na reclasificación; vice não herda automaticamente"},
    rulesStatus:"2027-regulation-pending; 2026-reference-only"
  }
,
  "paraguay-primera-2027": { source:"APF — Calendário oficial Copa de Primera 2027; regulamento 2026 como referência para classificação.", participants:{clubs:12}, apertura:{type:"double-round-robin",rounds:22,matches:132,startDate:"2027-01-29",endDate:"2027-06-27"}, clausura:{type:"double-round-robin",rounds:22,matches:132,startDate:"2027-07-16",endDate:"2027-12-05"}, annualTable:{type:"aggregate-apertura-clausura"}, relegation:{places:2,method:"promedio-trienal",status:"not-calculated-without-prior-season-data"}, nationalQualification:{libertadores:"Campeões Apertura e Clausura; vagas preliminares pela tabela acumulada, ajustadas à Copa Paraguay.",sudamericana:"Quatro melhores elegíveis seguintes na tabela acumulada."},calendarCoverage:"Datas oficiais de abertura e encerramento; confrontos e datas de rodada gerados pelo Manager2027."},
  "copa-paraguay-2027": { source:"APF — Copa Paraguay 2026: 74 clubes e sistema de entrada escalonada.", participants:{total:74,sourceSeason:2026,ufi:17,primeraC:12,primeraB:17,intermedia:16,divisionHonor:12}, phases:[{phase:1,clubs:46,format:"17 UFI em 7 chaves diretas e 1 triangular; 17 Primera B + 12 Primera C em 13 chaves diretas e 1 triangular; 24 avançam."},{phase:2,entrants:16,division:"Intermedia",clubs:40,qualifiers:20},{phase:3,entrants:12,division:"División de Honor",clubs:32,qualifiers:16},{phase:4,name:"Oitavas",matches:8},{phase:5,name:"Quartas",matches:4},{phase:6,name:"Semifinais",matches:2},{phase:7,name:"Final e terceiro lugar",matches:2}],totalMatches:78,tiebreaker:"Fase 1 triangular: pontos, confronto direto, saldo de gols, gols a favor e sorteio, conforme Regulamento Geral APF 2026. Mata-mata: jogo único e pênaltis em caso de empate.",nationalQualification:{copaLibertadores:{slot:"Paraguay 4",phase:1,season:2028,ranking:["champion"],duplicate:"Se o campeão já estiver classificado à Libertadores ou Sul-Americana, a vaga passa ao vice elegível da Primera División 2027, depois ao terceiro elegível; se nenhum puder usá-la, retorna à tabela acumulada."}}}

  ,"england-premier-league-2026-27": {
    source:"Premier League — regras oficiais 2026/27",
    firstPhase:{type:"double-round-robin",clubs:20,rounds:38,matches:380},
    tiebreakers:["goalDifference","goalsFor","headToHead","awayGoalsHeadToHead"],
    relegation:{places:3,destination:"EFL Championship 2027/28"},
    continentalQualification:{source:"UEFA Access List 2027/28 — associação rank 1; ajustes por vencedor da copa, campeões europeus e EPS",championsLeagueLeaguePhase:4,europaLeague:{domesticCupWinner:true,leaguePosition:5},conferenceLeague:{leaguePosition:6},dynamic:true}
  },
  "spain-laliga-2026-27": {
    source:"RFEF / LALIGA — regras de classificação e calendário 2026/27",
    firstPhase:{type:"double-round-robin",clubs:20,rounds:38,matches:380},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","fairPlay","playoff"],
    relegation:{places:3,destination:"Segunda División 2027/28"},
    continentalQualification:{source:"UEFA Access List 2027/28 — associação rank 3; ajustes por Copa del Rey, campeões europeus e EPS",championsLeagueLeaguePhase:4,europaLeague:{domesticCupWinner:true,leaguePosition:5},conferenceLeague:{leaguePosition:6},dynamic:true}
  },
  "germany-bundesliga-2026-27": {
    source:"DFL — Bundesliga 2026/27",
    firstPhase:{type:"double-round-robin",clubs:18,rounds:34,matches:306},
    tiebreakers:["goalDifference","goalsFor","headToHeadPoints","headToHeadGoalDifference","headToHeadAwayGoals","overallAwayGoals","playoff"],
    relegation:{direct:2,playoff:{leaguePlace:16,opponent:"2. Bundesliga 3rd place",legs:2}},
    continentalQualification:{source:"UEFA Access List 2027/28 — associação rank 4; ajustes por DFB-Pokal, campeões europeus e EPS",championsLeagueLeaguePhase:4,europaLeague:{domesticCupWinner:true,leaguePosition:5},conferenceLeague:{leaguePosition:6},dynamic:true}
  },
  "italy-serie-a-2026-27": {
    source:"FIGC / Lega Serie A — regulamento Serie A 2026/27",
    firstPhase:{type:"double-round-robin",clubs:20,rounds:38,matches:380},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","draw"],
    relegation:{places:3,decisiveTiePlayoff:"When the tie determines the last relegation place, a single-match playoff is used under FIGC rules."},
    titlePlayoff:"A tie for first place between two clubs is decided by a single match; penalties follow a level score, without extra time.",
    continentalQualification:{source:"UEFA Access List 2027/28 — associação rank 2; ajustes por Coppa Italia, campeões europeus e EPS",championsLeagueLeaguePhase:4,europaLeague:{domesticCupWinner:true,leaguePosition:5},conferenceLeague:{leaguePosition:6},dynamic:true}
  },

  "italy-serie-b-2026-27": {
    source:"FIGC Comunicato Ufficiale 25/A de 28/07/2026; Lega B — regulamento e elenco 2026/27",
    firstPhase:{type:"double-round-robin",clubs:20,rounds:38,matches:380,calendar:"Lega B 2026/27; rodadas assimétricas; partidas internas geradas pelo Manager2027"},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","draw"],
    promotion:{direct:2,playoff:{places:[3,4,5,6,7,8],thirdDirectIfLeadOverFourthGreaterThan:14,semifinalAndFinal:"two-legs",extraTimeOnlyIfRegulationRequires:true,penaltiesOnlyWhenRequired:true},destination:"italy-serie-a-2027-28"},
    relegation:{direct:3,playout:{places:[16,17],leg1At:16,leg2At:17,trigger:"16th is directly relegated if its points lead over 17th is greater than 4; otherwise they play two legs, and 17th survives a tie on points and goal difference unless league-points equality requires extra time and penalties",destination:"italy-serie-c-2027-28"}},
    notes:["A 4ª equipe é rebaixada diretamente se o 17º terminar a mais de quatro pontos do 16º; caso contrário, disputa play-out.","A terceira vaga de acesso é direta se a vantagem do 3º sobre o 4º superar 14 pontos; caso contrário, playoff entre 3º e 8º."]
  },
  "italy-serie-c-2026-27": {
    source:"Lega Pro/FIGC — composição e fase regular 2026/27; playoff de acesso adaptado e aprovado para o Manager2027",
    firstPhase:{type:"three-regional-double-round-robin-groups",groups:3,clubsPerGroup:20,rounds:38,matchesPerGroup:380,totalMatches:1140},
    groups:["Girone A","Girone B","Girone C"],
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","draw"],
    promotion:{direct:3,onePerGroup:true,playoff:{additionalPlaces:1,teams:4,qualifiers:["three group runners-up","best third-place team across groups"],ineligibleClubs:["itc-juventus-next-gen","itc-atalanta-u23","itc-inter-u23"],semifinals:"single-match",pairings:["best runner-up vs best third-place","second-best runner-up vs third-best runner-up"],higherCampaignHomeAdvantage:true,final:"single-match",finalVenue:"neutral",tieBreak:"extra-time-then-penalties"},destination:"italy-serie-b-2027-28"},
    relegation:{direct:0,playout:null,total:0,destination:null},
    notes:["Os três campeões de grupo garantem acesso direto à Serie B.","A quarta vaga é decidida em playoff próprio do Manager2027: três vice-campeões e o melhor terceiro; semifinal e final em jogo único, prorrogação e pênaltis se necessário.","A Serie C não tem rebaixamento, play-out ou dependência da Serie D.","A Coppa Italia Serie C não integra o Manager2027 nesta etapa."]
  },
  "italy-coppa-italia-2026-27": {
    source:"Lega Serie A — Regolamento Coppa Italia 2026/27",
    participants:{total:44,serieA:20,serieB:20,serieC:4,serieCInvited:["itc-potenza","itc-union-brescia","itc-ravenna","itc-catania"]},
    entry:{preliminary:8,round32:28,roundOf16:8},
    phases:["preliminary","round32","round16","roundOf16","quarter","semi","final"],
    singleMatch:["preliminary","round32","round16","roundOf16","quarter","final"],
    semifinal:{legs:2,extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},
    final:{singleMatch:true,venue:"OAKA",date:"2027-05-22",extraTimeOnDraw:true,penaltiesAfterExtraTime:true},
    notes:["Empates nos jogos únicos até as quartas são decididos diretamente nos pênaltis.","Os mandos seguem as posições oficiais de entrada no tabellone; nas semifinais, a equipe com menor número de entrada decide em casa.","A Coppa Italia Serie C não faz parte do Manager2027."]
  },
  "italy-supercoppa-2026-27": {
    source:"Lega Serie A — EA SPORTS FC Supercup 2026/27; Comunicato Ufficiale n. 43",
    participants:["inter","lazio"],
    final:{type:"single-match",date:"2026-12-22",venue:"Stadio Giuseppe Meazza, Milano",neutralVenue:true,extraTimeOnDraw:true,penaltiesAfterExtraTime:true},
    notes:["Inter entra como campeão da Serie A 2025/26.","Lazio entra como finalista da Coppa Italia 2025/26, pois Inter venceu também a Coppa Italia.","O formato das edições seguintes não é presumido: a Lega Serie A decide anualmente entre os formatos autorizados."]
  },
  "albania-superiore-2026-27":{source:"FSHF — Abissnet Superiore 2026/27; política de carreira aprovada pelo usuário",firstPhase:{type:"triple-round-robin",clubs:10,rounds:27,matches:135},split:{topSix:{type:"double-round-robin",rounds:10},bottomFour:{type:"triple-round-robin",rounds:9},pointsHalved:true},relegation:{places:0},continentalQualification:{championsLeagueQualifyingRound:1,conferenceLeagueQualifyingRound:1,leaguePlaces:[2,3],domesticCupWinner:true},tiebreakers:["headToHeadPoints","headToHeadGoalDifference","headToHeadGoalsFor","regularSeasonPosition","goalDifference","goalsFor"]},
  "albania-cup-2026-27":{source:"FSHF — Kupa e Shqipërisë 2026/27; formato simplificado aprovado para o Manager2027",participants:{total:16,league:10,cupOnly:6},roundOf16:{legs:1},quarterFinals:{legs:2},semiFinals:{legs:2},final:{legs:1},continentalQualification:{conferenceLeagueQualifyingRound:1}}

  ,
  "greece-super-league-2026-27":{
    source:"Super League Greece — regulamento da temporada 2026/27; regra personalizada de não rebaixamento",
    firstPhase:{type:"double-round-robin",clubs:14,rounds:26,matches:182},
    split:{championshipPlayoff:{clubs:4,rounds:6},europeanPlayoff:{clubs:4,rounds:6,pointsHalved:true,rounding:"up"},playout:{clubs:6,rounds:10}},
    relegation:{places:0,policy:"no-relegation-by-user-decision"},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","awayGoals","wins"],
    continentalQualification:{accessList:"UEFA 2027/28",associationRank:11,championsLeaguePlayoff:{leaguePosition:1,round:"play-off-round"},championsLeagueQualifying:{leaguePosition:2,round:"second-qualifying-round"},europaLeague:{cupWinner:true,cupWinnerRound:"play-off-round",leaguePosition:3,round:"second-qualifying-round"},conferenceLeague:{leaguePosition:4,round:"second-qualifying-round"},conditionalLeagueCandidate:{leaguePosition:5,competition:"UEFA Europa League",round:"play-off-round",condition:"domestic-cup-winner-finishes-in-positions-1-to-4"}}
  },
  "greece-cup-2026-27":{
    source:"EPO — Προκήρυξη Κυπέλλου Ελλάδας 2026/27",
    participants:{total:28,superLeague1European:5,superLeague1Other:9,superLeague2Eligible:13,amateurCupWinner:1,excludedReserveTeams:["Asteras Tripolis B","Olympiacos B","PAOK B"]},
    qualifying:{firstRound:{clubs:14,matches:1,byes:12,extraTime:false,penalties:true},secondRound:{clubs:22,matches:11,dates:["2026-08-17","2026-08-18","2026-08-19","2026-08-24"],extraTime:false,penalties:true}},
    leaguePhase:{clubs:16,pots:4,matchesPerClub:4,homeMatches:2,awayMatches:2,totalMatches:32,directQuarterFinalPlaces:4,playoffPositions:[5,6,7,8,9,10,11,12]},
    knockout:{playoff:{singleMatch:true,extraTime:false,penalties:true},quarterFinal:{singleMatch:true,extraTime:false,penalties:true},semiFinal:{legs:2,awayGoals:false,extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},final:{singleMatch:true,extraTimeOnDraw:true,penaltiesAfterExtraTime:true}},
    playerEligibility:{minimumGreekNationalTeamEligiblePlayers:2,birthDateFrom:"2004-01-01",mustRemainOnPitchIncludingExtraTime:true,requiresRosterValidation:true,source:"EPO 2026/27 Cup regulation, Article 9"},
    substitutions:{max:5,windows:3,additionalInExtraTime:1},
    continentalQualification:{competition:"UEFA Europa League 2027/28",round:"play-off-round",cupWinner:true}
  },
  "belgium-jupiler-pro-league-2026-27":{source:"Pro League — formato 2026/27; RBFA Livro B, art. B7.42; política personalizada sem rebaixamento",firstPhase:{type:"double-round-robin",clubs:18,rounds:34,matches:306},relegation:{directPlaces:0,policy:"no-relegation-by-user-decision"},tiebreakers:["wins","goalDifference","goalsFor","awayWins","awayGoalDifference","awayGoals"],continentalQualification:{accessList:"UEFA 2027/28",associationRank:8,championsLeague:{champion:"league-phase",runnerUp:"third-qualifying-round"},europaLeague:{cupWinner:true,cupWinnerRound:"play-off-round",leaguePosition:3,round:"second-qualifying-round"},conferenceLeague:{leaguePosition:4,round:"second-qualifying-round"},cupWinnerOverlap:{leaguePosition:5,round:"second-qualifying-round",condition:"cup-winner-already-qualified-through-league"},totalPlaces:5},notes:["O regulamento federal B7.42 prioriza vitórias, saldo de gols e gols marcados; os critérios subsequentes incluem vitórias, saldo e gols como visitante e eventual jogo de desempate."]},
  "belgium-croky-cup-2026-27":{source:"RBFA — Regulamento Federal Livro B, arts. B7.53–B7.59; Pro League — calendário Croky Cup 2026/27; adaptação de participantes do Manager2027",participants:{total:33,eliteClubs:18,cupOnlyClubs:15,lowerDivisionClubsCareerSelectable:false},knockout:{preliminary:{matches:1,clubs:["KV Kortrijk","KSK Heist"],singleMatch:true,extraTime:false,penalties:true},roundOf32:{clubs:32,matches:16,legs:1,extraTime:true,penaltiesAfterExtraTime:true},roundOf16:{legs:1,extraTime:true,penaltiesAfterExtraTime:true},quarterFinal:{legs:1,extraTime:true,penaltiesAfterExtraTime:true},semiFinal:{legs:2,awayGoals:false,extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},final:{legs:1,extraTimeOnDraw:true,penaltiesAfterExtraTime:true}},continentalQualification:{competition:"UEFA Europa League 2027/28",round:"play-off-round",cupWinner:true},adaptation:{amateurRoundsNotSimulated:true,lowerDivisionCareerSelectable:false,cupOnlyTeams:true}},
  "andorra-primera-divisio-2026-27":{
    source:"FAF — Lliga Multisegur Assegurances 2026/27; política personalizada de não rebaixamento",
    firstPhase:{type:"triple-round-robin",clubs:10,rounds:27,matches:135},
    relegation:{places:0,policy:"no-relegation-by-user-decision",officialDirectPlaces:1,officialPlayoffPosition:9},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","headToHeadGoalsFor","goalDifference","goalsFor"]
  },
  "andorra-copa-constitucio-2027":{
    source:"FAF — Copa Constitució Valira Seguretat 2027",
    participants:{total:16,primeraDivisio:10,cupOnlyClubs:6},
    knockout:{roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:15,legs:1},
    officialDates:{roundOf16:["2027-01-09","2027-01-10"],quarterFinal:["2027-03-10","2027-03-11"],semiFinal:["2027-04-28","2027-04-29"],final:"2027-05-23"},
    managerTieBreakAdaptation:{drawRequiresPenalties:true,extraTime:"not-confirmed-in-published-source"}
  },
  "turkey-super-lig-2026-27":{
    source:"TFF — Süper Lig Müsabakaları Statüsü 2026/27; regra personalizada de não rebaixamento",
    firstPhase:{type:"double-round-robin",clubs:18,rounds:34,matches:306},
    relegation:{places:0,policy:"no-relegation-by-user-decision",officialRegulationPlaces:3},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","wins"]
  },
  "turkey-cup-2026-27":{
    source:"TFF — Türkiye Kupası Müsabakaları Statüsü 2026/27",
    officialParticipants:146,
    officialStages:{qualifyingRounds:5,roundOf16:16,quarterFinal:8,semiFinal:4,final:2},
    officialKnockout:{singleMatchExceptSemiFinal:true,semiFinalLegs:2,extraTimeOnSingleMatchDraw:true,penaltiesAfterExtraTime:true,awayGoals:false},
    managerAdaptation:{participants:18,preliminaryClubs:4,roundOf16Byes:14,lowerDivisionAndAmateurClubsIncluded:false}
  }

  ,"azerbaijan-premier-league-2026-27":{
    source:"AFFA/PFL — Premyer Liqası 2026/27; decisão do projeto de não rebaixamento",
    firstPhase:{type:"triple-round-robin",clubs:12,rounds:33,matches:198},
    relegation:{places:0,policy:"no-relegation-by-user-decision",officialRegulationPlaces:1,officialPlayoffPosition:11},
    tiebreakers:["wins","goalDifference","goalsFor","headToHeadPoints","headToHeadGoalDifference","fairPlay"],
    continentalQualification:{championsLeague:{leaguePosition:1,round:"first-qualifying-round"},conferenceLeague:{leaguePositions:[2,3],round:"second-qualifying-round"},cupWinner:{competition:"azerbaijan-cup-2026-27",competitionName:"Azərbaycan Kuboku",destination:"UEFA Europa League 2027/28",round:"first-qualifying-round"},cupWinnerOverlap:"redistribute-vacant-european-place-by-UEFA-access-list"}
  },
  "azerbaijan-cup-2026-27":{
    source:"AFFA/PFL — Azərbaycan Kuboku 2026/27",
    participants:{total:34,premyerLiqasi:12,birinciLiqa:10,secondLiqa:12,lowerDivisionsPlayable:false},
    knockout:{firstQualifying:6,secondQualifying:12,roundOf16:8,quarterFinalTies:4,quarterFinalLegs:2,semiFinalTies:2,semiFinalLegs:2,finalLegs:1,totalMatches:39},
    continentalQualification:{competition:"UEFA Europa League 2027/28",round:"first-qualifying-round",cupWinner:true},
    officialDates:{firstQualifying:["2026-10-07","2026-10-08","2026-10-09"],secondQualifying:["2026-10-27","2026-10-28","2026-10-29"],roundOf16:["2026-12-01","2026-12-02","2026-12-03"],final:"2027-05-12"},
    managerAdaptation:{earlyRoundsSingleMatch:true,quarterFinalAndSemiFinalHomeAway:true,finalSingleMatch:true,lowerDivisionClubsCupOnly:true,drawRequiresPenalties:true,awayGoals:false}
  },
  "austria-bundesliga-2026-27":{
    source:"Österreichische Fußball-Bundesliga — Regulamento 2026/27, §§2 e 3",
    firstPhase:{type:"double-round-robin",clubs:12,rounds:22,matches:132},
    finalPhase:{type:"split-top-six-bottom-six-double-round-robin",groups:2,clubsPerGroup:6,rounds:10,matches:60,carryOverPoints:true},
    total:{matches:192},relegation:{places:0,policy:"no-relegation-by-user-decision"},
    tiebreakers:["goalDifference","goalsFor","wins","headToHeadPoints"]
  },
  "austria-oefb-cup-2026-27":{
    source:"ÖFB — UNIQA ÖFB Cup 2026/27; adaptação de 24 clubes",
    participants:{total:24,bundesliga:12,secondLeague:12},
    knockout:{preliminary:8,roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:23,legs:1},
    managerAdaptation:{eightBundesligaByes:true,lowerDivisionClubsOnlyInCup:true,drawRequiresPenalties:true}
  },
  "armenia-premier-league-2026-27":{
    source:"FFA — calendário 2026/27; liga ampliada a 12 clubes, sem rebaixamento nesta edição",
    firstPhase:{type:"triple-round-robin",clubs:12,rounds:33,matches:198},
    relegation:{places:0,policy:"no-relegation-in-2026-27-expansion",bkmaProtected:true,note:"A liga foi ampliada para 12 clubes e não há rebaixamento nesta edição."},
    tiebreakers:["headToHeadPoints","headToHeadGoalDifference","headToHeadGoalsFor","goalDifference","goalsFor","fairPlay"],
    nationalPlaces:{champion:"UEFA Champions League — 1ª fase preliminar",cupWinner:"UEFA Europa League — 1ª fase preliminar",runnerUp:"UEFA Conference League — 2ª fase preliminar",thirdPlace:"UEFA Conference League — 1ª fase preliminar",cupWinnerInTopThree:"A vaga da Copa passa ao 4º colocado",bkmaRule:"Se BKMA obtiver vaga europeia, ela passa ao próximo clube elegível na classificação."}
  },
  "armenia-cup-2026-27":{
    source:"FFA — Armenian Cup 2026/27; FC Pyunik — comunicado oficial sobre o formato de jogo único",
    participants:{total:21,premierLeague:12,cupOnlyClubs:9,withdrawnBeforeCompetition:["Hayq"],bye:["Olympia Yerevan"]},
    knockout:{preliminary:5,roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:20,legs:1},
    officialSchedule:{quarterFinal:["2027-03-16","2027-03-17"],semiFinal:["2027-04-13","2027-04-14"],final:["2027-05-11","2027-05-12"]},
    managerTieBreakAdaptation:{singleMatch:true,drawRequiresPenalties:true,extraTimeNotConfirmed:true},
    notes:["Os participantes exclusivos da Copa não se tornam divisões jogáveis.","Hayq foi excluído antes da disputa e Olympia recebeu bye; por isso o campo ativo tem 21 clubes."]
  }

  ,"belarus-premier-league-2027":{
    source:"ABFF — participantes da Vysshaya Liga 2027; adaptação sem rebaixamento por decisão do projeto",
    firstPhase:{type:"double-round-robin",clubs:16,rounds:30,matches:240},
    relegation:{places:0,policy:"no-relegation-by-user-decision"},
    tiebreakers:["goalDifference","goalsFor","wins","headToHeadPoints","headToHeadGoalDifference"],
    continentalQualification:{accessList:"UEFA 2027/28",championsLeague:{leaguePosition:1,round:"first-qualifying-round"},conferenceLeague:{leaguePositions:[2,3],round:"first-qualifying-round"},cupWinner:{competition:"belarus-cup-2027-28",destination:"UEFA Conference League 2027/28",round:"first-qualifying-round"},cupWinnerOverlap:"redistribute-vacant-place-to-next-eligible-league-club"}
  },
  "belarus-cup-2027-28":{
    source:"ABFF — formato reduzido do Manager2027, 16 clubes da primeira divisão",
    participants:{total:16,premierLeague:16,lowerDivisionsPlayable:false},
    knockout:{roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:15,legs:1},
    continentalQualification:{competition:"UEFA Conference League 2027/28",round:"first-qualifying-round",cupWinner:true},
    managerAdaptation:{onlyPremierLeagueClubs:true,singleMatch:true,drawRequiresPenalties:true}
  }
  ,"bosnia-premier-league-2026-27":{
    source:"NFSBiH — Premijer Liga BiH 2026/27; sem rebaixamento por decisão do projeto",
    firstPhase:{type:"four-round-robin",clubs:10,rounds:36,matches:180,matchesPerClub:36},
    relegation:{places:0,policy:"no-relegation-by-user-decision"},
    tiebreakers:["goalDifference","goalsFor","wins","headToHeadPoints","headToHeadGoalDifference"],
    continentalQualification:{accessList:"UEFA 2027/28",championsLeague:{leaguePosition:1,round:"first-qualifying-round"},conferenceLeague:{leaguePositions:[2,3],round:"first-qualifying-round"},cupWinner:{competition:"bosnia-cup-2026-27",destination:"UEFA Conference League 2027/28",round:"second-qualifying-round"}}
  },
  "bosnia-cup-2026-27":{
    source:"NFSBiH — Copa da Bósnia; campo reduzido de 16 clubes conforme decisão do projeto",
    participants:{total:16,premierLeague:10,cupOnlyClubs:6,lowerDivisionsPlayable:false},
    knockout:{roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:15,legs:1},
    continentalQualification:{competition:"UEFA Conference League 2027/28",round:"second-qualifying-round",cupWinner:true},
    managerAdaptation:{singleMatch:true,drawRequiresPenalties:true,cupOnlyClubsExcludedFromLeague:true}
  }

  ,"bulgaria-first-league-2026-27":{
    source:"BFU — Regulamento 2026/27, art. 2; sem rebaixamento por decisão do projeto",
    firstPhase:{type:"double-round-robin",clubs:14,rounds:26,matches:182},
    secondPhase:{championship:{clubs:4,format:"double-round-robin",matchesPerClub:6},conference:{clubs:4,format:"double-round-robin",matchesPerClub:6},survival:{clubs:6,format:"single-round-robin",matchesPerClub:5}},
    europeanPlayoff:{matches:1,home:"championship-group-fourth",away:"conference-group-first",winnerConferenceLeagueQualifyingRound:"first-qualifying-round"},
    relegation:{places:0,policy:"no-relegation-by-user-decision"},
    continentalQualification:{accessList:"UEFA 2027/28",championsLeague:{leaguePosition:1,round:"first-qualifying-round"},europaLeague:{cupWinner:true,round:"first-qualifying-round"},conferenceLeague:{leaguePositions:[2,3],rounds:["second-qualifying-round","first-qualifying-round"]}}
  },
  "bulgaria-cup-2026-27":{
    source:"BFU — Kupa na Bulgaria 2026/27; 50 clubes oficiais na edição completa",
    participants:{total:16,firstLeague:14,cupOnlyClubs:2,lowerDivisionsPlayable:false,managerReducedFormat:true},
    knockout:{roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:15,legs:1},
    continentalQualification:{competition:"UEFA Europa League 2027/28",round:"first-qualifying-round",cupWinner:true},
    managerAdaptation:{singleMatch:true,drawRequiresPenalties:true,cupOnlyClubsExcludedFromLeague:true}
  }
  ,"kazakhstan-premier-league-2027":{source:"KFF — calendário da Premier League 2027; sem rebaixamento por decisão do projeto",firstPhase:{type:"double-round-robin",clubs:16,rounds:30,matches:240},relegation:{places:0,policy:"no-relegation-by-user-decision"},continentalQualification:{accessList:"UEFA 2027/28",championsLeague:{leaguePosition:1,round:"first-qualifying-round"},conferenceLeague:{leaguePositions:[2,3],round:"first-qualifying-round"},cupWinner:{round:"second-qualifying-round"}}},
  ,"kazakhstan-cup-2027":{source:"KFF — Kazakhstan Cup 2027; formato oficial começa com 32 clubes",participants:{total:16,firstLeague:16,cupOnlyClubs:0,managerReducedFormat:true},knockout:{roundOf16:8,quarterFinal:4,semiFinal:2,final:1,matches:15,legs:1},continentalQualification:{competition:"UEFA Conference League 2027/28",round:"second-qualifying-round",cupWinner:true},managerAdaptation:{singleMatch:true,drawRequiresPenalties:true}}

});

export function getCompetitionRules(competitionId) {
  return competitionRules[competitionId] ?? null;
}
