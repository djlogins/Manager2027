// Etapa 27 — catálogo global de competições FIFA masculinas adultas de futebol de campo.
// Este arquivo cadastra formatos e ciclos documentados; não ativa motores de partidas,
// não cria participantes fictícios e não inventa datas ou edições ainda não anunciadas.

const FIFA_SOURCE = "https://www.fifa.com/";
const CLUB_WORLD_CUP_SOURCE = "https://www.fifa.com/en/tournaments/mens/club-world-cup/usa-2025/articles/fifa-club-world-cup-2025-everything-you-need-to-know";
const INTERCONTINENTAL_SOURCE = "https://www.fifa.com/en/tournaments/mens/intercontinentalcup/2026/articles/teams-dates-venues-history";
const WORLD_CUP_2030_SOURCE = "https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-2030-hosts-qualified-bidding-spain-argentina-morocco-uruguay-portugal-paraguay";
const WORLD_CUP_2030_QUALIFIERS_SOURCE = "https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-2030-hosts-qualified-bidding-spain-argentina-morocco-uruguay-portugal-paraguay";
const ARAB_CUP_SOURCE = "https://www.fifa.com/en/news/articles/tournaments-2025";
const FIFA_SERIES_SOURCE = "https://inside.fifa.com/tournament-organisation/fifa-series";
const ASEAN_CUP_SOURCE = "https://www.fifa.com/pt/articles/copa-asean-lancamento";

const freeze = value => {
  if (Array.isArray(value)) return Object.freeze(value.map(freeze));
  if (value && typeof value === "object") {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, freeze(item)])));
  }
  return value;
};

export const fifaClubCompetitions = freeze([
  {
    id: "fifa-club-world-cup",
    name: "Mundial de Clubes da FIFA",
    shortName: "Mundial de Clubes",
    organizer: "FIFA",
    category: "men-senior-clubs",
    status: "planned",
    recurrence: { type: "every-n-years", interval: 4 },
    previousEditionYear: 2025,
    nextEditionYear: 2029,
    participantCount: 32,
    format: {
      groupCount: 8,
      teamsPerGroup: 4,
      groupStage: "Turno único dentro dos grupos; os dois primeiros avançam.",
      knockoutFrom: "round-of-16",
      knockout: "Partida única até a final.",
      thirdPlacePlayoff: false
    },
    qualification: {
      basis: "Mérito esportivo continental no ciclo de quatro anos, conforme critérios e limites de cada confederação.",
      confederations: ["AFC", "CAF", "Concacaf", "CONMEBOL", "OFC", "UEFA"],
      editionSlots: "As vagas e os critérios específicos de 2029 ainda dependem da publicação oficial da FIFA."
    },
    calendar: {
      editionYear: 2029,
      exactDates: null,
      dateStatus: "pending"
    },
    source: CLUB_WORLD_CUP_SOURCE,
    notes: "Formato de 32 clubes inaugurado em 2025 e ciclo quadrienal confirmados. Não reutilizar automaticamente a distribuição de vagas de 2025 para 2029."
  },
  {
    id: "fifa-intercontinental-cup",
    name: "Copa Intercontinental da FIFA",
    shortName: "Copa Intercontinental",
    organizer: "FIFA",
    category: "men-senior-clubs",
    status: "planned",
    recurrence: { type: "annual" },
    nextEditionYear: 2027,
    participantCount: 6,
    qualification: {
      basis: "Campeões das principais competições continentais de clubes da temporada correspondente.",
      confederations: ["AFC", "CAF", "Concacaf", "CONMEBOL", "OFC", "UEFA"]
    },
    format: {
      stages: [
        "Fase África-Ásia-Pacífico, com representantes AFC, CAF e OFC em confrontos eliminatórios.",
        "Dérbi das Américas, entre os campeões CONMEBOL e Concacaf.",
        "Copa Challenger, entre os vencedores das duas rotas anteriores.",
        "Final, entre o vencedor da Copa Challenger e o campeão da UEFA Champions League."
      ],
      final: "Partida única em sede neutra.",
      groupStage: false
    },
    calendar: {
      usualWindow: "setembro-dezembro",
      exactDates: null,
      dateStatus: "pending"
    },
    source: INTERCONTINENTAL_SOURCE,
    notes: "Torneio mundial anual criado no formato atual em 2024. As fases iniciais podem ocorrer em sedes dos clubes; as fases finais são centralizadas. Confirmar os cruzamentos de cada edição no regulamento anual."
  }
]);

export const fifaNationalTeamCompetitions = freeze([
  {
    id: "fifa-world-cup",
    name: "Copa do Mundo FIFA",
    shortName: "Copa do Mundo",
    organizer: "FIFA",
    category: "men-senior-national-teams",
    status: "planned",
    recurrence: { type: "every-n-years", interval: 4 },
    previousEditionYear: 2026,
    nextEditionYear: 2030,
    confirmedFutureHostEditions: [{ year: 2034, hosts: ["Arábia Saudita"] }],
    participantCount: 48,
    formatStatus: "projected-from-2026-awaiting-2030-final-regulations",
    format: {
      groupCount: 12,
      teamsPerGroup: 4,
      knockoutFrom: "round-of-32",
      knockout: "Partida única até a final."
    },
    edition: {
      year: 2030,
      startDate: "2030-06-13",
      endDate: "2030-07-21",
      hosts: ["Marrocos", "Portugal", "Espanha", "Argentina", "Paraguai", "Uruguai"],
      automaticHosts: ["Marrocos", "Portugal", "Espanha", "Argentina", "Paraguai", "Uruguai"],
      matchCount: null,
      datesStatus: "official"
    },
    source: WORLD_CUP_2030_SOURCE,
    notes: "A FIFA confirmou 48 seleções para 2030 e seis anfitriões classificados automaticamente. As partidas de abertura do centenário serão distribuídas entre Argentina, Paraguai e Uruguai; a fase principal terá sedes em Marrocos, Portugal e Espanha. A estrutura de 12 grupos de quatro é referência projetada a partir de 2026 e deve ser confirmada pelo regulamento final de 2030. A Arábia Saudita foi designada anfitriã de 2034, ainda sem detalhes de formato ou classificação."
  },
  {
    id: "fifa-world-cup-2030-qualifiers",
    name: "Eliminatórias da Copa do Mundo FIFA 2030",
    shortName: "Eliminatórias — Copa 2030",
    organizer: "Confederações FIFA",
    category: "men-senior-national-teams-qualification",
    status: "planned",
    editionYear: 2030,
    qualificationTarget: "fifa-world-cup",
    qualificationSlots: {
      directTotal: 46,
      intercontinentalPlayoffEntries: 8,
      intercontinentalPlayoffPlaces: 2,
      confederations: {
        AFC: { direct: 8, playoff: 1 },
        CAF: { direct: 9, playoff: 2 },
        Concacaf: { direct: 6, playoff: 1 },
        CONMEBOL: { direct: 6, playoff: 2 },
        OFC: { direct: 1, playoff: 1 },
        UEFA: { direct: 16, playoff: 1 }
      }
    },
    intercontinentalPlayoff: {
      teamCount: 8,
      qualifyingPlaces: 2,
      window: "março de 2030",
      format: "Torneio centralizado; quatro semifinais e duas finais."
    },
    source: WORLD_CUP_2030_QUALIFIERS_SOURCE,
    notes: "A FIFA confirmou a distribuição de vagas e o formato do play-off em dezembro de 2026. As confederações organizam suas próprias eliminatórias; calendários e formatos de cada rota devem seguir os regulamentos continentais."
  },
  {
    id: "fifa-arab-cup",
    name: "Copa Árabe da FIFA",
    shortName: "Copa Árabe",
    organizer: "FIFA",
    category: "men-senior-national-teams",
    status: "planned",
    recurrence: { type: "irregular-confirmed-editions" },
    confirmedFutureEditions: [2029, 2033],
    hostCountry: "Catar",
    participantCount: null,
    format: {
      previousEditionYear: 2025,
      previousEditionParticipantCount: 16,
      futureFormatStatus: "pending"
    },
    calendar: {
      includedInMenInternationalMatchCalendar: false,
      exactDates: null,
      dateStatus: "pending"
    },
    source: ARAB_CUP_SOURCE,
    notes: "Edições de 2029 e 2033 confirmadas com o Catar como anfitrião. A edição é por convite e não integra o calendário internacional masculino; não presumir liberação automática de jogadores pelos clubes."
  },
  {
    id: "fifa-series",
    name: "FIFA Series",
    shortName: "FIFA Series",
    organizer: "FIFA",
    category: "men-senior-national-teams-friendly-event",
    status: "planned",
    recurrence: { type: "edition-not-fixed" },
    previousEditionYear: 2026,
    nextEditionYear: null,
    participantCount: null,
    format: {
      previousEditionMenGroups: 9,
      groupSize: "três ou quatro seleções",
      matchTypes: ["semifinais e final", "confrontos previamente definidos"],
      matchStatus: "amistosos internacionais",
      singleOverallChampion: false
    },
    calendar: {
      alignedWithMenInternationalMatchCalendar: true,
      nextEditionDates: null
    },
    source: FIFA_SERIES_SOURCE,
    notes: "Evento de amistosos internacionais com grupos organizados por anfitriões; não é uma competição com um único campeão mundial. Não criar edição futura até anúncio oficial."
  },
  {
    id: "fifa-asean-cup",
    name: "FIFA ASEAN Cup",
    shortName: "FIFA ASEAN Cup",
    organizer: "FIFA / ASEAN",
    category: "men-senior-national-teams",
    status: "planned",
    recurrence: { type: "edition-not-fixed" },
    previousEditionYear: 2026,
    nextEditionYear: null,
    participantCount: 8,
    format: {
      groupCount: 2,
      teamsPerGroup: 4,
      groupStage: "Turno único dentro dos grupos.",
      final: "Vencedores dos grupos disputam a final.",
      thirdPlacePlayoff: true
    },
    calendar: {
      nextEditionDates: null,
      dateStatus: "not-announced"
    },
    source: ASEAN_CUP_SOURCE,
    notes: "A edição inaugural ocorreu em 2026. O formato futuro e a próxima edição ainda não foram anunciados; os oito participantes e o formato acima descrevem somente a edição inaugural."
  },
  {
    id: "fifa-asean-challenge-cup",
    name: "FIFA ASEAN Challenge Cup",
    shortName: "ASEAN Challenge Cup",
    organizer: "FIFA / ASEAN",
    category: "men-senior-national-teams",
    status: "planned",
    recurrence: { type: "edition-not-fixed" },
    previousEditionYear: 2026,
    nextEditionYear: null,
    participantCount: 6,
    format: {
      groupCount: 2,
      teamsPerGroup: 3,
      groupStage: "Turno único dentro dos grupos.",
      final: "Vencedores dos grupos disputam a final.",
      thirdPlacePlayoff: false
    },
    calendar: {
      nextEditionDates: null,
      dateStatus: "not-announced"
    },
    source: ASEAN_CUP_SOURCE,
    notes: "Competição paralela de segunda divisão criada para a edição inaugural de 2026. Participantes e formato futuros não foram anunciados."
  }
]);

export const fifaCompetitionCatalog = freeze([
  ...fifaClubCompetitions,
  ...fifaNationalTeamCompetitions
]);

export function getFifaCompetitionById(competitionId) {
  return fifaCompetitionCatalog.find(item => item.id === competitionId) ?? null;
}

export function getFifaCompetitionsByCategory(category) {
  return fifaCompetitionCatalog.filter(item => item.category === category);
}
