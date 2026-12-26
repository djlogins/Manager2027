// Estrutura inicial das competições nacionais brasileiras para 2027.
// Participantes e regulamentos são cadastrados somente quando confirmados pela CBF.
export const brazilianNationalCompetitions = Object.freeze([
  Object.freeze({
    id: "brasileirao-serie-a-2027",
    name: "Campeonato Brasileiro Série A",
    shortName: "Brasileirão Série A",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "A",
    status: "available",
    participantCount: 20,
    startDate: "2027-01-27",
    endDate: "2027-12-01",
    format: "double-round-robin",
    rounds: 38,
    matches: 380,
    relegationPlaces: 4,
    promotionPlaces: 0,
    tiebreakers: ["wins", "goalDifference", "goalsFor", "headToHead", "redCards", "yellowCards", "draw"],
    calendar: {
      pauseStart: "2027-06-24",
      pauseEnd: "2027-07-25",
      round19Date: "2027-06-17",
      returnDate: "2027-07-28"
    },
    scheduleStatus: "official-basic-fixture-published-pending-import",
    officialSource: "CBF — REC e tabela básica do Campeonato Brasileiro Série A 2027"
  }),
  Object.freeze({
    id: "brasileirao-serie-b-2027",
    name: "Campeonato Brasileiro Série B",
    shortName: "Brasileirão Série B",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "B",
    status: "available",
    participantCount: 20,
    format: "double-round-robin",
    rounds: 38,
    matches: 380,
    promotionPlaces: 4,
    directPromotionPlaces: 2,
    accessPlayoffPlaces: [3, 4, 5, 6],
    relegationPlaces: 4,
    startDate: "2027-03-20",
    endDate: "2027-11-27",
    accessPlayoffDates: ["2027-11-23", "2027-11-27"],
    scheduleStatus: "participants-confirmed; season-window-official; detailed-table-pending",
    officialSource: "CBF — calendário nacional 2027; participantes confirmados em 02/12/2026"
  }),
  Object.freeze({
    id: "brasileirao-serie-c-2027",
    name: "Campeonato Brasileiro Série C",
    shortName: "Brasileirão Série C",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "C",
    status: "available",
    participantCount: 24,
    promotionPlaces: 4,
    directPromotionPlaces: 0,
    relegationPlaces: 2,
    startDate: "2027-04-04",
    endDate: "2027-10-31",
    format: "single-round-robin-24; two-groups-of-four; final",
    firstPhase: { clubs: 24, rounds: 23, matches: 276, qualifiers: 8, relegated: 2 },
    secondPhase: { groups: 2, clubsPerGroup: 4, legs: 2, matchesPerGroup: 12, matchesPerClub: 6, promotionPerGroup: 2 },
    final: { format: "two-legs", firstLegDate: "2027-10-25", secondLegDate: "2027-10-31", tiebreakers: ["points", "aggregateGoalDifference", "penalties"] },
    scheduleStatus: "participants-and-season-window-confirmed; phase-format-projected-from-2026-rec-and-cbf-2027-statement; detailed-fixtures-pending",
    officialSource: "CBF — comunicado de manutenção do formato em 2027; REC Série C 2026 como referência provisória para critérios da final"
  }),
  Object.freeze({
    id: "brasileirao-serie-d-2027",
    name: "Campeonato Brasileiro Série D",
    shortName: "Brasileirão Série D",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "D",
    status: "planned",
    participantCount: 96,
    promotionPlaces: 6,
    relegationPlaces: 0,
    startDate: "2027-04-04",
    endDate: "2027-09-12",
    scheduleStatus: "official-season-window-published-pending-participants-and-detailed-regulation",
    officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027"
  }),
  Object.freeze({
    id: "copa-do-brasil-2027",
    name: "Copa do Brasil",
    shortName: "Copa do Brasil",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "Cup",
    status: "planned",
    participantCount: 128,
    phases: 9,
    format: {
      singleMatchPhases: [1, 2, 3, 4, 9],
      twoLegPhases: [5, 6, 7, 8],
      final: "single-match"
    },
    officialSource: "CBF — REC Copa do Brasil 2027"
  }),
  Object.freeze({
      id: "copa-do-nordeste-2027",
      name: "Copa do Nordeste 2027",
      shortName: "Copa do Nordeste",
      season: 2027,
      countryId: "brazil",
      federation: "CBF",
      tier: "Regional Cup",
      status: "planned",
      startDate: "2027-03-24",
      endDate: "2027-06-13",
      participantCount: 20,
      projectedFormat: {
          referenceSeason: 2026,
          participantModel: "9 campeões estaduais + 9 vice-campeões estaduais + 2 clubes adicionais das duas federações nordestinas mais bem colocadas no RNC",
          qualificationProjection: "campeão classificado à terceira fase da Copa do Brasil 2028"
      },
      scheduleStatus: "official-2027-window-published-format-and-participants-projected-from-2026",
      officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027",
      formatReferenceSource: "https://www.cbf.com.br/futebol-brasileiro"
  }),
  Object.freeze({
      id: "copa-norte-2027",
      name: "Copa Norte 2027",
      shortName: "Copa Norte",
      season: 2027,
      countryId: "brazil",
      federation: "CBF",
      tier: "Regional Cup",
      status: "planned",
      startDate: "2027-03-24",
      endDate: "2027-06-13",
      participantCount: null,
      projectedFormat: {
          referenceSeason: 2026,
          regionalScope: "clubes das regiões Norte",
          qualificationProjection: "campeão classificado à terceira fase da Copa do Brasil 2028",
          relationship: "bloco regional da Copa Verde; campeão enfrenta o campeão da Copa Centro-Oeste pelo título geral da Copa Verde"
      },
      scheduleStatus: "projected-from-2026-official-format; 2027-window-aligned-to-official-cbf-calendar",
      officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027",
      formatReferenceSource: "https://www.cbf.com.br/futebol-brasileiro"
  }),
  Object.freeze({
      id: "copa-centro-oeste-2027",
      name: "Copa Centro-Oeste 2027",
      shortName: "Copa Centro-Oeste",
      season: 2027,
      countryId: "brazil",
      federation: "CBF",
      tier: "Regional Cup",
      status: "planned",
      startDate: "2027-03-24",
      endDate: "2027-06-13",
      participantCount: null,
      projectedFormat: {
          referenceSeason: 2026,
          regionalScope: "clubes das regiões Centro-Oeste e Espírito Santo",
          qualificationProjection: "campeão classificado à terceira fase da Copa do Brasil 2028",
          relationship: "bloco regional da Copa Verde; campeão enfrenta o campeão da Copa Norte pelo título geral da Copa Verde"
      },
      scheduleStatus: "projected-from-2026-official-format; 2027-window-aligned-to-official-cbf-calendar",
      officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027",
      formatReferenceSource: "https://www.cbf.com.br/futebol-brasileiro"
  }),
  Object.freeze({
      id: "copa-verde-2027",
      name: "Copa Verde 2027 — decisão geral",
      shortName: "Copa Verde",
      season: 2027,
      countryId: "brazil",
      federation: "CBF",
      tier: "Regional Cup Final",
      status: "planned",
      startDate: "2027-03-24",
      endDate: "2027-06-13",
      participantCount: 2,
      projectedFormat: {
          referenceSeason: 2026,
          participants: "campeões da Copa Norte e da Copa Centro-Oeste",
          format: "decisão do título geral entre os dois campeões regionais"
      },
      scheduleStatus: "projected-from-2026-official-format; 2027-window-aligned-to-official-cbf-calendar",
      officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027",
      formatReferenceSource: "https://www.cbf.com.br/futebol-brasileiro"
  }),
  Object.freeze({
      id: "copa-sul-sudeste-2027",
      name: "Copa Sul-Sudeste 2027",
      shortName: "Copa Sul-Sudeste",
      season: 2027,
      countryId: "brazil",
      federation: "CBF",
      tier: "Regional Cup",
      status: "planned",
      startDate: "2027-03-24",
      endDate: "2027-06-13",
      participantCount: 12,
      projectedFormat: {
          referenceSeason: 2026,
          regionalScope: "clubes das regiões Sul e Sudeste",
          qualificationProjection: "campeão classificado à terceira fase da Copa do Brasil 2028"
      },
      scheduleStatus: "official-2027-window-published-format-and-participants-projected-from-2026",
      officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027",
      formatReferenceSource: "https://www.cbf.com.br/futebol-brasileiro"
  })
]);

// Relação oficial dos 20 participantes da Série A de 2027.
export const brasileiraoSerieA2027Clubs = Object.freeze([
  { id: "fluminense", name: "Fluminense", state: "RJ" },
  { id: "vasco", name: "Vasco da Gama", state: "RJ" },
  { id: "palmeiras", name: "Palmeiras", state: "SP" },
  { id: "sao-paulo", name: "São Paulo", state: "SP" },
  { id: "novorizontino", name: "Novorizontino", state: "SP" },
  { id: "atletico-mg", name: "Atlético Mineiro", state: "MG" },
  { id: "gremio", name: "Grêmio", state: "RS" },
  { id: "athletico-pr", name: "Athletico Paranaense", state: "PR" },
  { id: "vitoria", name: "Vitória", state: "BA" },
  { id: "vila-nova", name: "Vila Nova", state: "GO" },
  { id: "flamengo", name: "Flamengo", state: "RJ" },
  { id: "cruzeiro", name: "Cruzeiro", state: "MG" },
  { id: "santos", name: "Santos", state: "SP" },
  { id: "red-bull-bragantino", name: "Red Bull Bragantino", state: "SP" },
  { id: "juventude", name: "Juventude", state: "RS" },
  { id: "coritiba", name: "Coritiba", state: "PR" },
  { id: "bahia", name: "Bahia", state: "BA" },
  { id: "fortaleza", name: "Fortaleza", state: "CE" },
  { id: "corinthians", name: "Corinthians", state: "SP" },
  { id: "mirassol", name: "Mirassol", state: "SP" }
]);


// Relação dos 20 participantes confirmados da Série B 2027.
export const brasileiraoSerieB2027Clubs = Object.freeze([
  { id: "atletico-go", name: "Atlético Goianiense", state: "GO" },
  { id: "athletic", name: "Athletic Club", state: "MG" },
  { id: "botafogo-rj", name: "Botafogo", state: "RJ" },
  { id: "botafogo-sp", name: "Botafogo-SP", state: "SP" },
  { id: "ceara", name: "Ceará", state: "CE" },
  { id: "chapecoense", name: "Chapecoense", state: "SC" },
  { id: "crb", name: "CRB", state: "AL" },
  { id: "criciuma", name: "Criciúma", state: "SC" },
  { id: "cuiaba", name: "Cuiabá", state: "MT" },
  { id: "ferroviaria", name: "Ferroviária", state: "SP" },
  { id: "goias", name: "Goiás", state: "GO" },
  { id: "internacional", name: "Internacional", state: "RS" },
  { id: "inter-de-limeira", name: "Inter de Limeira", state: "SP" },
  { id: "maringa", name: "Maringá", state: "PR" },
  { id: "nautico", name: "Náutico", state: "PE" },
  { id: "operario-pr", name: "Operário-PR", state: "PR" },
  { id: "remo", name: "Remo", state: "PA" },
  { id: "santa-cruz", name: "Santa Cruz", state: "PE" },
  { id: "sao-bernardo", name: "São Bernardo", state: "SP" },
  { id: "sport", name: "Sport", state: "PE" }
]);

export function getBrazilianNationalCompetition(competitionId) {
  return brazilianNationalCompetitions.find(item => item.id === competitionId) ?? null;
}


// Relação dos 24 participantes confirmados da Série C 2027.
export const brasileiraoSerieC2027Clubs = Object.freeze([
  { id: "avai", name: "Avaí", state: "SC" },
  { id: "londrina", name: "Londrina", state: "PR" },
  { id: "america-mg", name: "América Mineiro", state: "MG" },
  { id: "ponte-preta", name: "Ponte Preta", state: "SP" },
  { id: "floresta", name: "Floresta", state: "CE" },
  { id: "botafogo-pb", name: "Botafogo-PB", state: "PB" },
  { id: "brusque", name: "Brusque", state: "SC" },
  { id: "paysandu", name: "Paysandu", state: "PA" },
  { id: "ypiranga-rs", name: "Ypiranga-RS", state: "RS" },
  { id: "figueirense", name: "Figueirense", state: "SC" },
  { id: "maranhao", name: "Maranhão", state: "MA" },
  { id: "amazonas", name: "Amazonas", state: "AM" },
  { id: "caxias", name: "Caxias", state: "RS" },
  { id: "ituano", name: "Ituano", state: "SP" },
  { id: "barra-sc", name: "Barra-SC", state: "SC" },
  { id: "anapolis", name: "Anápolis", state: "GO" },
  { id: "uberlandia", name: "Uberlândia", state: "MG" },
  { id: "asa", name: "ASA", state: "AL" },
  { id: "abc", name: "ABC", state: "RN" },
  { id: "gama", name: "Gama", state: "DF" },
  { id: "goiatuba", name: "Goiatuba", state: "GO" },
  { id: "nacional-am", name: "Nacional-AM", state: "AM" },
  { id: "guarani", name: "Guarani", state: "SP" },
  { id: "volta-redonda", name: "Volta Redonda", state: "RJ" }
]);
