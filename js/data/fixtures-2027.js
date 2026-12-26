// Confrontos da primeira fase conforme as tabelas oficiais publicadas.
// Paulistão: datas-base oficiais da FPF. Carioca: datas de simulação até confirmação da tabela detalhada.
const cariocaRounds = [
  [["flamengo","boavista"],["vasco","madureira"],["bangu","portuguesa-rj"],["botafogo-rj","sampaio-correa-rj"],["fluminense","volta-redonda"],["nova-iguacu","americano"]],
  [["portuguesa-rj","flamengo"],["boavista","vasco"],["bangu","botafogo-rj"],["americano","sampaio-correa-rj"],["madureira","volta-redonda"],["nova-iguacu","fluminense"]],
  [["americano","flamengo"],["bangu","madureira"],["sampaio-correa-rj","fluminense"],["portuguesa-rj","nova-iguacu"],["vasco","botafogo-rj"],["volta-redonda","boavista"]],
  [["fluminense","vasco"],["flamengo","madureira"],["sampaio-correa-rj","portuguesa-rj"],["volta-redonda","americano"],["nova-iguacu","botafogo-rj"],["boavista","bangu"]],
  [["botafogo-rj","flamengo"],["americano","vasco"],["fluminense","bangu"],["madureira","sampaio-correa-rj"],["portuguesa-rj","volta-redonda"],["boavista","nova-iguacu"]],
  [["flamengo","fluminense"],["vasco","portuguesa-rj"],["bangu","americano"],["sampaio-correa-rj","boavista"],["volta-redonda","botafogo-rj"],["madureira","nova-iguacu"]]
];
const cariocaGameDates = ["2027-01-13","2027-01-16","2027-01-20","2027-01-23","2027-01-31","2027-02-07"];

export const fixtures2027 = Object.freeze({
  "paulista-a1-2027": [
    ["2027-01-10",1,"juventus-sp","sao-bernardo"],["2027-01-10",1,"capivariano","palmeiras"],["2027-01-10",1,"corinthians","novorizontino"],["2027-01-10",1,"primavera","botafogo-sp"],["2027-01-10",1,"ferroviaria","portuguesa-sp"],["2027-01-10",1,"red-bull-bragantino","noroeste"],["2027-01-10",1,"santos","guarani"],["2027-01-10",1,"sao-paulo","mirassol"],
    ["2027-01-13",2,"botafogo-sp","juventus-sp"],["2027-01-13",2,"noroeste","corinthians"],["2027-01-13",2,"guarani","red-bull-bragantino"],["2027-01-13",2,"mirassol","ferroviaria"],["2027-01-13",2,"novorizontino","capivariano"],["2027-01-13",2,"palmeiras","santos"],["2027-01-13",2,"portuguesa-sp","sao-paulo"],["2027-01-13",2,"sao-bernardo","primavera"],
    ["2027-01-17",3,"botafogo-sp","guarani"],["2027-01-17",3,"capivariano","sao-bernardo"],["2027-01-17",3,"primavera","palmeiras"],["2027-01-17",3,"ferroviaria","noroeste"],["2027-01-17",3,"novorizontino","red-bull-bragantino"],["2027-01-17",3,"portuguesa-sp","mirassol"],["2027-01-17",3,"santos","juventus-sp"],["2027-01-17",3,"sao-paulo","corinthians"],
    ["2027-01-20",4,"juventus-sp","ferroviaria"],["2027-01-20",4,"corinthians","capivariano"],["2027-01-20",4,"noroeste","primavera"],["2027-01-20",4,"guarani","palmeiras"],["2027-01-20",4,"mirassol","botafogo-sp"],["2027-01-20",4,"red-bull-bragantino","portuguesa-sp"],["2027-01-20",4,"santos","sao-paulo"],["2027-01-20",4,"sao-bernardo","novorizontino"],
    ["2027-01-24",5,"botafogo-sp","novorizontino"],["2027-01-24",5,"capivariano","red-bull-bragantino"],["2027-01-24",5,"corinthians","santos"],["2027-01-24",5,"guarani","noroeste"],["2027-01-24",5,"mirassol","primavera"],["2027-01-24",5,"palmeiras","ferroviaria"],["2027-01-24",5,"portuguesa-sp","juventus-sp"],["2027-01-24",5,"sao-bernardo","sao-paulo"],
    ["2027-01-31",6,"juventus-sp","mirassol"],["2027-01-31",6,"noroeste","sao-bernardo"],["2027-01-31",6,"primavera","capivariano"],["2027-01-31",6,"ferroviaria","guarani"],["2027-01-31",6,"novorizontino","portuguesa-sp"],["2027-01-31",6,"palmeiras","corinthians"],["2027-01-31",6,"red-bull-bragantino","santos"],["2027-01-31",6,"sao-paulo","botafogo-sp"],
    ["2027-02-06",7,"juventus-sp","novorizontino"],["2027-02-06",7,"capivariano","noroeste"],["2027-02-06",7,"corinthians","primavera"],["2027-02-06",7,"guarani","mirassol"],["2027-02-06",7,"red-bull-bragantino","ferroviaria"],["2027-02-06",7,"santos","portuguesa-sp"],["2027-02-06",7,"sao-bernardo","botafogo-sp"],["2027-02-06",7,"sao-paulo","palmeiras"],
    ["2027-02-14",8,"botafogo-sp","corinthians"],["2027-02-14",8,"noroeste","juventus-sp"],["2027-02-14",8,"primavera","guarani"],["2027-02-14",8,"ferroviaria","sao-bernardo"],["2027-02-14",8,"mirassol","santos"],["2027-02-14",8,"novorizontino","sao-paulo"],["2027-02-14",8,"palmeiras","red-bull-bragantino"],["2027-02-14",8,"portuguesa-sp","capivariano"]
  ].map(([date,round,home,away],index)=>({id:`paulista-2027-${index+1}`,date,round,phase:"first",home,away,status:"scheduled",homeGoals:null,awayGoals:null,dateSource:"official-base"})),
  "amapaense-2027": [
    { id: "amapa-2027-1", date: "2027-01-23", round: 1, phase: "first", home: "santos-ap", away: "rio-norte-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-2", date: "2027-01-24", round: 1, phase: "first", home: "oratorio-ap", away: "sao-jose-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-3", date: "2027-01-25", round: 1, phase: "first", home: "ypiranga-ap", away: "independente-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-4", date: "2027-01-28", round: 1, phase: "first", home: "portuguesa-ap", away: "trem-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-5", date: "2027-01-30", round: 2, phase: "first", home: "independente-ap", away: "rio-norte-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-6", date: "2027-01-31", round: 2, phase: "first", home: "sao-jose-ap", away: "santos-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-7", date: "2027-02-01", round: 2, phase: "first", home: "trem-ap", away: "oratorio-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-8", date: "2027-02-02", round: 2, phase: "first", home: "portuguesa-ap", away: "ypiranga-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-9", date: "2027-02-04", round: 3, phase: "first", home: "trem-ap", away: "sao-jose-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-10", date: "2027-02-06", round: 3, phase: "first", home: "santos-ap", away: "independente-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-11", date: "2027-02-08", round: 3, phase: "first", home: "rio-norte-ap", away: "portuguesa-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-12", date: "2027-02-10", round: 3, phase: "first", home: "oratorio-ap", away: "ypiranga-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-13", date: "2027-02-11", round: 4, phase: "first", home: "santos-ap", away: "trem-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-14", date: "2027-02-13", round: 4, phase: "first", home: "sao-jose-ap", away: "ypiranga-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-15", date: "2027-02-15", round: 4, phase: "first", home: "rio-norte-ap", away: "oratorio-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-16", date: "2027-02-16", round: 4, phase: "first", home: "independente-ap", away: "portuguesa-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-17", date: "2027-02-18", round: 5, phase: "first", home: "trem-ap", away: "ypiranga-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-18", date: "2027-02-20", round: 5, phase: "first", home: "portuguesa-ap", away: "santos-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-19", date: "2027-02-21", round: 5, phase: "first", home: "sao-jose-ap", away: "rio-norte-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-20", date: "2027-02-23", round: 5, phase: "first", home: "oratorio-ap", away: "independente-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-21", date: "2027-02-25", round: 6, phase: "first", home: "rio-norte-ap", away: "trem-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-22", date: "2027-02-27", round: 6, phase: "first", home: "oratorio-ap", away: "portuguesa-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-23", date: "2027-02-28", round: 6, phase: "first", home: "ypiranga-ap", away: "santos-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-24", date: "2027-03-02", round: 6, phase: "first", home: "independente-ap", away: "sao-jose-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-25", date: "2027-03-04", round: 7, phase: "first", home: "ypiranga-ap", away: "rio-norte-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-26", date: "2027-03-06", round: 7, phase: "first", home: "independente-ap", away: "trem-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-27", date: "2027-03-07", round: 7, phase: "first", home: "santos-ap", away: "oratorio-ap", kickoffTime: "16:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" },
    { id: "amapa-2027-28", date: "2027-03-08", round: 7, phase: "first", home: "sao-jose-ap", away: "portuguesa-ap", kickoffTime: "20:00", status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "official-base" }
  ],
  "carioca-2027": cariocaRounds.flatMap((matches,roundIndex)=>matches.map(([home,away],matchIndex)=>({
    id:`carioca-2027-${roundIndex+1}-${matchIndex+1}`,date:cariocaGameDates[roundIndex],round:roundIndex+1,phase:"taça-guanabara",home,away,status:"scheduled",homeGoals:null,awayGoals:null,dateSource:"game-simulated"
  })))
});

export const fixtureCoverage = Object.freeze({
  "paulista-a1-2027": "Os 64 confrontos e as oito datas-base da primeira fase seguem a tabela oficial da FPF; datas e horários individuais podem ser alterados pela federação.",
  "amapaense-2027": "As 28 partidas da primeira fase seguem a tabela oficial da FAF; semifinais e final são geradas pelo motor após a classificação. Estádios ainda a definir.",
  "carioca-2027": "Os 36 confrontos das seis rodadas da Taça Guanabara estão cadastrados. Datas programadas pelo calendário do jogo."
});
