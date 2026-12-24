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
    status: "planned",
    participantCount: 20,
    format: "double-round-robin",
    rounds: 38,
    promotionPlaces: 4,
    relegationPlaces: 4,
    startDate: "2027-03-20",
    endDate: "2027-11-27",
    accessPlayoffDates: ["2027-11-23", "2027-11-27"],
    scheduleStatus: "official-season-window-published-pending-participants-and-detailed-regulation",
    officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027"
  }),
  Object.freeze({
    id: "brasileirao-serie-c-2027",
    name: "Campeonato Brasileiro Série C",
    shortName: "Brasileirão Série C",
    season: 2027,
    countryId: "brazil",
    federation: "CBF",
    tier: "C",
    status: "planned",
    participantCount: 24,
    promotionPlaces: 4,
    relegationPlaces: 4,
    startDate: "2027-04-04",
    endDate: "2027-10-31",
    scheduleStatus: "official-season-window-and-24-clubs-published-pending-detailed-regulation",
    officialSource: "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027"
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

export function getBrazilianNationalCompetition(competitionId) {
  return brazilianNationalCompetitions.find(item => item.id === competitionId) ?? null;
}
