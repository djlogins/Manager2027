// Calendário confirmado: primeira fase do Paulistão A1 2027.
// Carioca: apenas a rodada de abertura foi incluída até validação da tabela oficial completa da FERJ.
export const fixtures2027 = Object.freeze({
  "paulista-a1-2027": [
    ["2027-01-10",1,"juventus-sp","sao-bernardo"],
    ["2027-01-10",1,"capivariano","palmeiras"],
    ["2027-01-10",1,"corinthians","novorizontino"],
    ["2027-01-10",1,"primavera","botafogo-sp"],
    ["2027-01-10",1,"ferroviaria","portuguesa-sp"],
    ["2027-01-10",1,"red-bull-bragantino","noroeste"],
    ["2027-01-10",1,"santos","guarani"],
    ["2027-01-10",1,"sao-paulo","mirassol"],

    ["2027-01-13",2,"botafogo-sp","juventus-sp"],
    ["2027-01-13",2,"noroeste","corinthians"],
    ["2027-01-13",2,"guarani","red-bull-bragantino"],
    ["2027-01-13",2,"mirassol","ferroviaria"],
    ["2027-01-13",2,"novorizontino","capivariano"],
    ["2027-01-13",2,"palmeiras","santos"],
    ["2027-01-13",2,"portuguesa-sp","sao-paulo"],
    ["2027-01-13",2,"sao-bernardo","primavera"],

    ["2027-01-17",3,"botafogo-sp","guarani"],
    ["2027-01-17",3,"capivariano","sao-bernardo"],
    ["2027-01-17",3,"primavera","palmeiras"],
    ["2027-01-17",3,"ferroviaria","noroeste"],
    ["2027-01-17",3,"novorizontino","red-bull-bragantino"],
    ["2027-01-17",3,"portuguesa-sp","mirassol"],
    ["2027-01-17",3,"santos","juventus-sp"],
    ["2027-01-17",3,"sao-paulo","corinthians"],

    ["2027-01-20",4,"juventus-sp","ferroviaria"],
    ["2027-01-20",4,"corinthians","capivariano"],
    ["2027-01-20",4,"noroeste","primavera"],
    ["2027-01-20",4,"guarani","palmeiras"],
    ["2027-01-20",4,"mirassol","botafogo-sp"],
    ["2027-01-20",4,"red-bull-bragantino","portuguesa-sp"],
    ["2027-01-20",4,"santos","sao-paulo"],
    ["2027-01-20",4,"sao-bernardo","novorizontino"],

    ["2027-01-24",5,"botafogo-sp","novorizontino"],
    ["2027-01-24",5,"capivariano","red-bull-bragantino"],
    ["2027-01-24",5,"corinthians","santos"],
    ["2027-01-24",5,"guarani","noroeste"],
    ["2027-01-24",5,"mirassol","primavera"],
    ["2027-01-24",5,"palmeiras","ferroviaria"],
    ["2027-01-24",5,"portuguesa-sp","juventus-sp"],
    ["2027-01-24",5,"sao-bernardo","sao-paulo"],

    ["2027-01-31",6,"juventus-sp","mirassol"],
    ["2027-01-31",6,"noroeste","sao-bernardo"],
    ["2027-01-31",6,"primavera","capivariano"],
    ["2027-01-31",6,"ferroviaria","guarani"],
    ["2027-01-31",6,"novorizontino","portuguesa-sp"],
    ["2027-01-31",6,"palmeiras","corinthians"],
    ["2027-01-31",6,"red-bull-bragantino","santos"],
    ["2027-01-31",6,"sao-paulo","botafogo-sp"],

    ["2027-02-06",7,"juventus-sp","novorizontino"],
    ["2027-02-06",7,"capivariano","noroeste"],
    ["2027-02-06",7,"corinthians","primavera"],
    ["2027-02-06",7,"guarani","mirassol"],
    ["2027-02-06",7,"red-bull-bragantino","ferroviaria"],
    ["2027-02-06",7,"santos","portuguesa-sp"],
    ["2027-02-06",7,"sao-bernardo","botafogo-sp"],
    ["2027-02-06",7,"sao-paulo","palmeiras"],

    ["2027-02-14",8,"botafogo-sp","corinthians"],
    ["2027-02-14",8,"noroeste","juventus-sp"],
    ["2027-02-14",8,"primavera","guarani"],
    ["2027-02-14",8,"ferroviaria","sao-bernardo"],
    ["2027-02-14",8,"mirassol","santos"],
    ["2027-02-14",8,"novorizontino","sao-paulo"],
    ["2027-02-14",8,"palmeiras","red-bull-bragantino"],
    ["2027-02-14",8,"portuguesa-sp","capivariano"]
  ].map(([date, round, home, away], index) => ({
    id: `paulista-2027-${index + 1}`, date, round, home, away, status: "scheduled", homeGoals: null, awayGoals: null
  })),
  "carioca-2027": [
    ["flamengo","boavista"],
    ["vasco","madureira"],
    ["bangu","portuguesa-rj"],
    ["botafogo-rj","sampaio-correa-rj"],
    ["fluminense","volta-redonda"],
    ["nova-iguacu","americano"]
  ].map(([home, away], index) => ({
    id: `carioca-2027-1-${index + 1}`, date: "2027-01-13", round: 1, home, away,
    status: "scheduled", homeGoals: null, awayGoals: null
  }))
});

export const fixtureCoverage = Object.freeze({
  "paulista-a1-2027": "Tabela completa da primeira fase publicada.",
  "carioca-2027": "Rodada 1 confirmada; demais rodadas aguardam validação da tabela oficial."
});
