// Recorte documental do elenco profissional do Vasco relacionado em 02/12/2026.
// Não representa confirmação de permanência de todos para a temporada 2027.
// Idades, posições e notas ficam pendentes quando não foram validadas nesta fonte.

export const vascoRoster = Object.freeze({
  clubId: "vasco",
  asOf: "2026-12-02",
  snapshotType: "official-match-sheet",
  note: "Atletas identificados na escalação/relação da partida Vasco 3 x 0 Vitória. Revisar movimentações antes de tratar como elenco definitivo de 2027.",
  sources: [
    "https://www.cbf.com.br/futebol-brasileiro/jogos/campeonato-brasileiro/serie-a/2026/vasco-da-gama-saf-x-vitoria/832262?view=escalacao",
    "https://ge.globo.com/futebol/times/vasco/noticia/2026/12/02/ultima-rodada-do-brasileirao-marca-possiveis-despedidas-no-vasco-veja-situacoes.ghtml",
    "https://ge.globo.com/futebol/times/vasco/noticia/2026/12/11/vasco-anuncia-renovacao-de-contrato-de-quatro-jogadores-veja-a-lista.ghtml",
    "https://ge.globo.com/futebol/times/vasco/noticia/2026/12/04/contratacoes-do-vasco-para-2027-veja-quem-chega-quem-fica-e-quem-vai-embora.ghtml",
    "https://ge.globo.com/futebol/times/vasco/noticia/2026/12/16/vasco-acerta-contratacao-de-henry-mosquera.ghtml"
  ],
  marketUpdatesAsOf: "2026-12-17",
  marketUpdates: {
    arrivals: [
      { name: "Carlos Vinícius", status: "pre-contract-signed", note: "Pré-contrato assinado para 2027." },
      { name: "Henry Mosquera", status: "agreement-reached-medicals-pending", note: "Acordo fechado; exames e assinatura ainda pendentes na notícia de 16/12." },
      { name: "Lucas Rodrigues", status: "negotiation-advanced", note: "Contratação encaminhada, não tratada aqui como registro concluído." },
      { name: "Robert Renan", status: "permanent-purchase-confirmed", note: "Compra em definitivo confirmada." },
      { name: "Cuiabano", status: "purchase-agreement-reported", note: "Acordo de compra reportado; acompanhar confirmação final." }
    ],
    departures: [
      { name: "Tchê Tchê", status: "confirmed" },
      { name: "Jair", status: "confirmed" },
      { name: "Daniel Fuzato", status: "confirmed" },
      { name: "Carlos Cuesta", status: "confirmed" },
      { name: "Johan Rojas", status: "confirmed" },
      { name: "Walace Falcão", status: "loan-to-Bangu-2027" }
    ],
    underNegotiationOrEvaluation: [
      { name: "Loide Augusto", status: "negotiable" },
      { name: "Nuno Moreira", status: "negotiable" },
      { name: "Adson", status: "negotiable" },
      { name: "Claudio Spinelli", status: "negotiable" }
    ]
  },
  players: [
    { id: "vasco-leo-jardim", name: "Léo Jardim", shirtNumber: 1, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-puma-rodriguez", name: "Puma Rodríguez", shirtNumber: 2, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-paulo-henrique", name: "Paulo Henrique", shirtNumber: 96, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-santiago-sosa", name: "Santiago Sosa", shirtNumber: 5, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-marino-hinestroza", name: "Marino Hinestroza", shirtNumber: 18, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-loide-augusto", name: "Loide Augusto", shirtNumber: 45, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-bruno-duarte", name: "Bruno Duarte", shirtNumber: 19, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-brenner", name: "Brenner", shirtNumber: 20, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-alan-lescano", name: "Alan Lescano", shirtNumber: 22, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-thiago-mendes", name: "Thiago Mendes", shirtNumber: 23, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-mateus-carvalho", name: "Mateus Carvalho", shirtNumber: 85, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-robert-renan", name: "Robert Renan", shirtNumber: 30, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-cuiabano", name: "Cuiabano", shirtNumber: 66, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-lucas-piton", name: "Lucas Piton", shirtNumber: 6, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-jair", name: "Jair", shirtNumber: 8, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-facundo", name: "Facundo", shirtNumber: 9, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-adson", name: "Adson", shirtNumber: 28, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-phillipe-gabriel", name: "Phillipe Gabriel", shirtNumber: 40, age: null, position: "UNK", overall: null, status: "registered" },
    { id: "vasco-ramon-rique", name: "Ramon Rique", shirtNumber: 83, age: null, position: "UNK", overall: null, status: "registered" }
  ]
});
