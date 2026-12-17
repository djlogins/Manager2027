// Lista preliminar de atletas relacionados em súmula oficial do Vasco em 02/12/2026.
// ATENÇÃO: súmula comprova participação/relacionamento na partida, não substitui a conferência individual no BID.
// Todos ficam pendentes até a consulta do registro atual da CBF.
export const vascoRoster = Object.freeze({
  clubId: "vasco", asOf: "2026-12-02", snapshotType: "official-match-sheet-pending-bid",
  note: "Base preliminar de atletas relacionados. Nenhum jogador está marcado como registrado/confirmado no BID neste arquivo.",
  bidSource: "https://bid.cbf.com.br/", bidVerificationAsOf: null,
  sources: [
    "https://www.cbf.com.br/futebol-brasileiro/jogos/campeonato-brasileiro/serie-a/2026/vasco-da-gama-saf-x-vitoria/832262?view=escalacao",
    "https://bid.cbf.com.br/"
  ],
  players: [
    ["vasco-leo-jardim","Léo Jardim",1],["vasco-puma-rodriguez","Puma Rodríguez",2],["vasco-paulo-henrique","Paulo Henrique",96],
    ["vasco-santiago-sosa","Santiago Sosa",5],["vasco-marino-hinestroza","Marino Hinestroza",18],["vasco-loide-augusto","Loide Augusto",45],
    ["vasco-bruno-duarte","Bruno Duarte",19],["vasco-brenner","Brenner",20],["vasco-alan-lescano","Alan Lescano",22],
    ["vasco-thiago-mendes","Thiago Mendes",23],["vasco-mateus-carvalho","Mateus Carvalho",85],["vasco-robert-renan","Robert Renan",30],
    ["vasco-cuiabano","Cuiabano",66],["vasco-lucas-piton","Lucas Piton",6],["vasco-jair","Jair",8],
    ["vasco-facundo","Facundo",9],["vasco-adson","Adson",28],["vasco-phillipe-gabriel","Phillipe Gabriel",40],["vasco-ramon-rique","Ramon Rique",83]
  ].map(([id,name,shirtNumber]) => ({ id, name, shirtNumber, age:null, position:"UNK", overall:null, status:"pending-bid", bid:null }))
});
