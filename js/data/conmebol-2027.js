// Participantes e confrontos preliminares oficiais das competições CONMEBOL 2027.
// Libertadores: 28 clubes diretos + 19 nas fases preliminares.
// Sul-Americana: 12 diretos aos grupos + 32 na primeira fase nacional.

export const LIBERTADORES_2027 = Object.freeze({
  groupDirect: Object.freeze([
    "bahia", "palmeiras", "flamengo", "cruzeiro", "fluminense", "gremio",
    "boca-juniors", "river-plate", "rosario-central", "argentinos-juniors", "platense", "belgrano",
    "bolivar", "always-ready", "colo-colo", "universidad-de-chile",
    "junior", "independiente-santa-fe", "independiente-del-valle", "macara",
    "olimpia-paraguay", "nacional-paraguay", "universitario-peru", "alianza-lima",
    "penarol", "liverpool-uru", "carabobo", "metropolitanos"
  ]),
  phase1: Object.freeze([
    { id: "L1-1", home: "real-potosi", away: "fbc-melgar", leg1: "2027-02-02", leg2: "2027-02-09" },
    { id: "L1-2", home: "deportivo-la-guaira", away: "nacional-uru", leg1: "2027-02-04", leg2: "2027-02-11" },
    { id: "L1-3", home: "recoleta-paraguay", away: "universidad-catolica-ecuador", leg1: "2027-02-03", leg2: "2027-02-10" }
  ]),
  phase2: Object.freeze([
    { id: "L2-1", home: "coquimbo-unido", away: "america-cali", leg1: "2027-02-17", leg2: "2027-02-24" },
    { id: "L2-2", home: "E1", away: "athletico-pr", leg1: "2027-02-16", leg2: "2027-02-23" },
    { id: "L2-3", home: "E2", away: "deportivo-tachira", leg1: "2027-02-17", leg2: "2027-02-24" },
    { id: "L2-4", home: "aucas", away: "montevideo-city-torque", leg1: "2027-02-18", leg2: "2027-02-25" },
    { id: "L2-5", home: "E3", away: "libertad-paraguay", leg1: "2027-02-16", leg2: "2027-02-23" },
    { id: "L2-6", home: "independiente-rivadavia", away: "the-strongest", leg1: "2027-02-16", leg2: "2027-02-23" },
    { id: "L2-7", home: "sport-huancayo", away: "atletico-nacional", leg1: "2027-02-18", leg2: "2027-02-25" },
    { id: "L2-8", home: "everton", away: "santos", leg1: "2027-02-16", leg2: "2027-02-23" }
  ]),
  phase1ClubIds: Object.freeze(["real-potosi", "fbc-melgar", "deportivo-la-guaira", "nacional-uru", "recoleta-paraguay", "universidad-catolica-ecuador"]),
  phase2FixedClubIds: Object.freeze([
    "coquimbo-unido", "america-cali", "athletico-pr", "deportivo-tachira", "aucas",
    "montevideo-city-torque", "libertad-paraguay", "independiente-rivadavia",
    "the-strongest", "sport-huancayo", "atletico-nacional", "everton", "santos"
  ])
});

export const SULAMERICANA_2027 = Object.freeze({
  directGroups: Object.freeze([
    "instituto", "lanus", "estudiantes", "barracas-central", "velez-sarsfield", "gimnasia-la-plata",
    "red-bull-bragantino", "vasco", "sao-paulo", "atletico-mg", "corinthians", "coritiba"
  ]),
  preliminary: Object.freeze([
    "nacional-potosi", "aurora", "guabira", "oriente-petrolero",
    "universidad-catolica", "deportes-la-serena", "nublense", "deportes-limache",
    "independiente-medellin", "once-caldas", "deportivo-cali", "atletico-bucaramanga",
    "libertad-fc-ecuador", "liga-de-quito", "guayaquil-city", "barcelona-sc-ecuador",
    "guarani-paraguay", "cerro-porteno", "sportivo-ameliano", "sportivo-trinidense",
    "cienciano", "sporting-cristal", "cusco-fc", "deportivo-garcilaso",
    "wanderers-uru", "deportivo-maldonado", "albion-uru", "racing-uru",
    "ucv-venezuela", "portuguesa-ven", "estudiantes-merida", "academia-puerto-cabello"
  ]),
  preliminaryTies: Object.freeze([
    { id: "S1-BOL-1", home: "nacional-potosi", away: "aurora", leg1: "2027-02-24", leg2: "2027-03-03" },
    { id: "S1-BOL-2", home: "guabira", away: "oriente-petrolero", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-CHI-1", home: "universidad-catolica", away: "deportes-la-serena", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-CHI-2", home: "nublense", away: "deportes-limache", leg1: "2027-02-23", leg2: "2027-03-02" },
    { id: "S1-COL-1", home: "independiente-medellin", away: "once-caldas", leg1: "2027-02-23", leg2: "2027-03-02" },
    { id: "S1-COL-2", home: "deportivo-cali", away: "atletico-bucaramanga", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-ECU-1", home: "libertad-fc-ecuador", away: "liga-de-quito", leg1: "2027-02-23", leg2: "2027-03-02" },
    { id: "S1-ECU-2", home: "guayaquil-city", away: "barcelona-sc-ecuador", leg1: "2027-02-24", leg2: "2027-03-03" },
    { id: "S1-PAR-1", home: "guarani-paraguay", away: "cerro-porteno", leg1: "2027-02-24", leg2: "2027-03-03" },
    { id: "S1-PAR-2", home: "sportivo-ameliano", away: "sportivo-trinidense", leg1: "2027-02-23", leg2: "2027-03-02" },
    { id: "S1-PER-1", home: "cienciano", away: "sporting-cristal", leg1: "2027-02-24", leg2: "2027-03-03" },
    { id: "S1-PER-2", home: "cusco-fc", away: "deportivo-garcilaso", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-URU-1", home: "wanderers-uru", away: "deportivo-maldonado", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-URU-2", home: "albion-uru", away: "racing-uru", leg1: "2027-02-24", leg2: "2027-03-03" },
    { id: "S1-VEN-1", home: "ucv-venezuela", away: "portuguesa-ven", leg1: "2027-02-25", leg2: "2027-03-04" },
    { id: "S1-VEN-2", home: "estudiantes-merida", away: "academia-puerto-cabello", leg1: "2027-02-23", leg2: "2027-03-02" }
  ])
});


// Ranking CONMEBOL publicado em 14/12/2026. null = S/R no documento oficial.
export const CONMEBOL_RANKING_2027 = Object.freeze({
  "palmeiras": 1, "flamengo": 2, "boca-juniors": 3, "river-plate": 4,
  "atletico-mg": 5, "penarol": 6, "sao-paulo": 7, "fluminense": 8,
  "liga-de-quito": 9, "nacional-uru": 10, "estudiantes": 11, "racing-argentina": 12,
  "independiente-del-valle": 13, "olimpia-paraguay": 14, "corinthians": 15,
  "internacional": 16, "cerro-porteno": 17, "gremio": 18, "athletico-pr": 19,
  "botafogo": 20, "bolivar": 21, "lanus": 22, "libertad-paraguay": 23,
  "santos": 24, "cruzeiro": 25, "colo-colo": 26, "independiente-argentina": 27,
  "barcelona-sc-ecuador": 28, "velez-sarsfield": 29, "atletico-nacional": 30,
  "universidad-catolica": 31, "universitario-peru": 32, "america-cali": 33,
  "sporting-cristal": 34, "san-lorenzo": 35, "junior": 36, "fortaleza": 37,
  "defensa-y-justicia": 38, "red-bull-bragantino": 39, "rosario-central": 40,
  "alianza-lima": 41, "universidad-de-chile": 42, "independiente-medellin": 43,
  "vasco": 44, "independiente-santa-fe": 45, "the-strongest": 46,
  "emelec": 47,
  "argentinos-juniors": 54, "deportivo-cali": 55, "deportivo-tachira": 56,
  "fbc-melgar": 57, "cienciano": 58, "montevideo-city-torque": 59,
  "once-caldas": 60, "coquimbo-unido": 61, "always-ready": 62,
  "universidad-catolica-ecuador": 65, "platense": 66, "bahia": 67,
  "independiente-rivadavia": 69, "ucv-venezuela": 88, "carabobo": 89,
  "deportivo-la-guaira": 90, "academia-puerto-cabello": 92,
  "racing-uru": 93, "liverpool-uru": 94, "atletico-bucaramanga": 95,
  "oriente-petrolero": 98, "nacional-potosi": 101, "nacional-paraguay": 102,
  "macara": 104, "metropolitanos": 106, "wanderers-uru": 110,
  "sportivo-ameliano": 111, "guarani-paraguay": 49, "nublense": 112, "aucas": 114,
  "estudiantes-merida": 115, "recoleta-paraguay": 116, "belgrano": 118,
  "cusco-fc": 124, "everton": 128, "portuguesa-ven": 129, "deportivo-garcilaso": 142,
  "gimnasia-la-plata": 150, "barracas-central": 158, "sport-huancayo": 161,
  "sportivo-trinidense": 165, "guabira": 177, "coritiba": 198,
  "real-potosi": 206, "aurora": 216, "deportivo-maldonado": 246,
  "libertad-fc-ecuador": 255, "guayaquil-city": 265,
  "instituto": null, "deportes-limache": null, "deportes-la-serena": null,
  "albion-uru": null
});


// Associação nacional oficial dos participantes. Usada nas restrições dos sorteios.
const CONMEBOL_ASSOCIATION_GROUPS = Object.freeze({
  argentina: ["boca-juniors","river-plate","rosario-central","argentinos-juniors","platense","belgrano","independiente-rivadavia","instituto","lanus","estudiantes","barracas-central","velez-sarsfield","gimnasia-la-plata"],
  bolivia: ["bolivar","always-ready","real-potosi","the-strongest","nacional-potosi","aurora","guabira","oriente-petrolero"],
  brazil: ["bahia","palmeiras","flamengo","cruzeiro","fluminense","gremio","athletico-pr","santos","red-bull-bragantino","vasco","sao-paulo","atletico-mg","corinthians","coritiba"],
  chile: ["colo-colo","universidad-de-chile","coquimbo-unido","everton","universidad-catolica","deportes-la-serena","nublense","deportes-limache"],
  colombia: ["junior","independiente-santa-fe","america-cali","atletico-nacional","independiente-medellin","once-caldas","deportivo-cali","atletico-bucaramanga"],
  ecuador: ["independiente-del-valle","macara","aucas","universidad-catolica-ecuador","libertad-fc-ecuador","liga-de-quito","guayaquil-city","barcelona-sc-ecuador"],
  paraguay: ["olimpia-paraguay","nacional-paraguay","recoleta-paraguay","libertad-paraguay","guarani-paraguay","cerro-porteno","sportivo-ameliano","sportivo-trinidense"],
  peru: ["universitario-peru","alianza-lima","fbc-melgar","sport-huancayo","cienciano","sporting-cristal","cusco-fc","deportivo-garcilaso"],
  uruguay: ["penarol","liverpool-uru","nacional-uru","montevideo-city-torque","wanderers-uru","deportivo-maldonado","albion-uru","racing-uru"],
  venezuela: ["carabobo","metropolitanos","deportivo-la-guaira","deportivo-tachira","ucv-venezuela","portuguesa-ven","estudiantes-merida","academia-puerto-cabello"]
});
export const CONMEBOL_ASSOCIATION_BY_CLUB = Object.freeze(
  Object.fromEntries(Object.entries(CONMEBOL_ASSOCIATION_GROUPS).flatMap(([associationId, clubIds]) =>
    clubIds.map(clubId => [clubId, associationId])
  ))
);


// Fotografia oficial do ranking CONMEBOL 2027 para clubes brasileiros já
// identificados no catálogo do Manager2027. Valores copiados do documento
// emitido em 14/12/2026; clubes sem correspondência inequívoca ficam de fora.
export const CONMEBOL_RANKING_2027_OFFICIAL = Object.freeze([
  ["palmeiras",1,1181.6,9623,10804.6],
  ["flamengo",2,698.8,8737.9,9436.7],
  ["atletico-mg",5,503.2,5699.5,6202.7],
  ["sao-paulo",7,1838.8,3815.6,5654.4],
  ["fluminense",8,431.2,5077.6,5508.8],
  ["corinthians",15,732,3231.5,3963.5],
  ["internacional",16,1118.8,2804,3922.8],
  ["gremio",18,1256.4,2600.5,3856.9],
  ["athletico-pr",19,289.2,3487.5,3776.7],
  ["botafogo-rj",20,215.2,3486.6,3701.8],
  ["santos",24,1176.4,2206.2,3382.6],
  ["cruzeiro",25,1252.8,1976.3,3229.1],
  ["fortaleza",37,0,2046.7,2046.7],
  ["red-bull-bragantino",39,0,1798.4,1798.4],
  ["vasco",44,457.6,1210.8,1668.4],
  ["bahia",67,73.6,664.6,738.2],
  ["atletico-go",71,4.8,622.8,627.6],
  ["mirassol",76,0,600,600],
  ["ceara",83,0,517.2,517.2],
  ["america-mg",86,0,475.8,475.8],
  ["cuiaba",103,0,381.6,381.6],
  ["goias",108,121.6,241.2,362.8],
  ["vitoria",144,4.8,162,166.8],
  ["chapecoense",151,102,49.4,151.4],
  ["guarani",154,138,0,138],
  ["sport",179,66.4,26.7,93.1],
  ["ponte-preta",182,69.6,12.3,81.9],
  ["coritiba",198,59.2,0,59.2],
  ["criciuma",200,56,0,56],
  ["paysandu",208,48,0,48],
  ["parana-clube",225,28,0,28],
  ["juventude",237,20,0,20],
  ["nautico",248,16,0,16],
  ["bangu",261,8,0,8],
  ["avai",268,7.2,0,7.2],
  ["santa-cruz",272,4.8,0,4.8],
  ["figueirense",292,0,0,0],
  ["portuguesa-sp",292,0,0,0],
  ["joinville",292,0,0,0],
  ["boca-juniors",3,2875.2,5199.1,8074.3],
  ["river-plate",4,2666.8,5359,8025.8],
  ["penarol",6,2880.4,2935.5,5815.9],
  ["liga-de-quito",9,942.4,4504.6,5447],
  ["nacional-uru",10,2464.4,2944,5408.4],
  ["estudiantes",11,1286.8,4041.4,5328.2],
  ["independiente-del-valle",13,172,4345.7,4517.7],
  ["bolivar",21,1051.6,2519.6,3571.2],
  ["lanus",22,286.8,3257,3543.8],
  ["colo-colo",26,1300,1801.9,3101.9],
  ["barcelona-sc-ecuador",28,1014,1962.6,2976.6],
  ["velez-sarsfield",29,926.8,2015.6,2942.4],
  ["atletico-nacional",30,1328.4,1246,2574.4],
  ["universidad-catolica",31,1116.8,1450.9,2567.7],
  ["universitario-peru",32,979.6,1414.6,2394.2],
  ["america-cali",33,1420.8,892,2312.8],
  ["sporting-cristal",34,776,1433.2,2209.2],
  ["san-lorenzo",35,844.8,1240.7,2085.5],
  ["junior",36,367.6,1701.4,2069],
  ["defensa-y-justicia",38,0,1859,1859],
  ["rosario-central",40,478.4,1297.8,1776.2],
  ["alianza-lima",41,468.8,1299.8,1768.6],
  ["universidad-de-chile",42,803.6,961.4,1765],
  ["independiente-medellin",43,233.2,1469.9,1703.1],
  ["independiente-santa-fe",45,470.8,1195.4,1666.2],
  ["the-strongest",46,464.8,1181.5,1646.3],
  ["argentinos-juniors",54,318.8,903.1,1221.9],
  ["deportivo-cali",55,836,363.8,1199.8],
  ["deportivo-tachira",56,276,883.8,1159.8],
  ["fbc-melgar",57,40,1074.2,1114.2],
  ["cienciano",58,204.4,856.8,1061.2],
  ["montevideo-city-torque",59,0,991.5,991.5],
  ["once-caldas",60,354,622.8,976.8],
  ["coquimbo-unido",61,12,949.4,961.4],
  ["always-ready",62,4,932.5,936.5],
  ["universidad-catolica-ecuador",65,40,826.3,866.3],
  ["platense",66,0,862.5,862.5],
  ["independiente-rivadavia",69,0,720,720],
  ["ucv-venezuela",88,0,467.5,467.5],
  ["carabobo",89,0,452,452],
  ["deportivo-la-guaira",90,0,442.4,442.4],
  ["academia-puerto-cabello",92,0,428.9,428.9],
  ["racing-uru",93,24,404.1,428.1],
  ["liverpool-uru",94,0,423.5,423.5],
  ["atletico-bucaramanga",95,20,402.2,422.2],
  ["oriente-petrolero",98,300,114.5,414.5],
  ["nacional-potosi",101,0,396.5,396.5],
  ["macara",104,0,378,378],
  ["metropolitanos",106,0,369.4,369.4],
  ["wanderers-uru",110,156.8,199.4,356.2],
  ["nublense",112,0,339.5,339.5],
  ["aucas",114,0,309,309],
  ["estudiantes-merida",115,108,196.6,304.6],
  ["belgrano",118,4.8,293.8,298.6],
  ["cusco-fc",124,44,227,271],
  ["everton",128,44,196.2,240.2],
  ["portuguesa-ven",129,218,20,238],
  ["deportivo-garcilaso",142,0,171,171],
  ["gimnasia-la-plata",150,60,93.9,153.9],
  ["barracas-central",158,0,132,132],
  ["sport-huancayo",161,0,127.6,127.6],
  ["guabira",177,20,79.5,99.5],
  ["real-potosi",206,52,0,52],
  ["aurora",216,8.8,33.5,42.3],
  ["deportivo-maldonado",246,0,17.5,17.5],
  ["libertad-fc-ecuador",255,0,15,15],
  ["guayaquil-city",265,0,7.5,7.5]
].map(([clubId, position, historic, performance, total]) => Object.freeze({
  clubId, position, historic, performance, total
})));


// Ranking Nacional de Clubes CBF 2027: fotografia masculina oficial.
// Inclui apenas clubes do catálogo atual com identificação inequívoca.
export const CBF_RANKING_2027_OFFICIAL = Object.freeze([
  ["flamengo",1,15832],["palmeiras",2,15480],["corinthians",3,14206],["atletico-mg",4,13690],
  ["vasco",5,12950],["fluminense",6,12894],["cruzeiro",7,12795],["bahia",8,12516],
  ["athletico-pr",9,12468],["sao-paulo",10,12442],["botafogo-rj",11,12264],["gremio",12,11765],
  ["internacional",13,10957],["santos",14,10272],["red-bull-bragantino",15,10248],["fortaleza",16,9424],
  ["vitoria",17,9390],["juventude",18,8798],["mirassol",19,7854],["coritiba",20,7611],
  ["atletico-go",21,6996],["ceara",22,6784],["goias",23,6508],["crb",24,6489],
  ["chapecoense",25,6347],["remo",26,6191],["sport",27,6057],["america-mg",28,5853],
  ["cuiaba",29,5651],["novorizontino",30,5609],["criciuma",31,5542],["operario-pr",32,5371],
  ["vila-nova",33,5128],["paysandu",34,4472],["avai",35,4226],["athletic",36,4194],
  ["botafogo-sp",37,4059],["ponte-preta",38,4009],["londrina",39,3431],["amazonas",40,3387],
  ["volta-redonda",41,3270],["nautico",42,3267],["sao-bernardo",43,3266],["brusque",44,3238],
  ["maringa",45,3083],["csa",47,2876],["ituano",48,2785],["guarani",49,2767],
  ["ypiranga-rs",50,2686],["tombense",51,2568],["botafogo-pb",52,2551],["figueirense",53,2408],
  ["ferroviaria",54,2398],["abc",55,2375],["retro",56,2355],["caxias",57,2190],
  ["barra-sc",58,2123],["sampaio-correa-ma",59,2033],["floresta",60,1904],["nova-iguacu",61,1879],
  ["anapolis",62,1850],["aguia-maraba",63,1829],["america-rn",64,1789],["aparecidense",65,1694],
  ["jacuipense",66,1692],["maranhao",67,1628],["manaus",68,1545],["ferroviario-ce",69,1529],
  ["sousa",70,1476],["sao-jose-rs",71,1472],["santa-cruz",72,1455],["inter-de-limeira",73,1451],
  ["asa",75,1374],["altos",76,1358],["porto-velho",77,1329],["portuguesa-rj",78,1237],
  ["tocantinopolis",79,1231],["tuna-luso",80,1194],["ceilandia",81,1159],["trem-ap",82,1150],
  ["portuguesa-sp",83,1148],["capital-df",84,1139],
  ["maracana",85,1137],["fc-cascavel",86,1092],["operario-ms",87,1086],["pouso-alegre",89,1058],
  ["manauara",90,1044],["humaita",91,1015],["cianorte",92,997],["fluminense-pi",94,986],
  ["brasiliense",95,970],["uberlandia",96,954],["sao-luiz",98,920],["guarany-bage",99,909],
  ["mixto",100,890],["juazeirense",101,888],["sao-raimundo-rr",102,861],["operario-vg",103,841],
  ["treze",104,788],["uniao-mt",106,760],["gas",107,759],["real-noroeste",108,746],
  ["azuriz",109,736],["rio-branco-es",110,728],["joinville",112,709],["marcilio-dias",113,685],
  ["independencia-ac",114,684],["imperatriz",117,616],["goiatuba",118,609],["moto-club",120,596],
  ["nacional-am",121,595],["cse",122,559],["crac",123,513],["luverdense",124,512],
  ["madureira",125,505],["gama",127,500],["central-pe",128,495],["oratorio-ap",130,480],
  ["santa-cruz-rn",131,457],["santa-catarina",132,455],["boavista",133,429],["capital-to",134,428],
  ["vitoria-es",136,407],["uniao-to",137,404],["guapore",138,400],["velo-clube",139,380],
  ["betim",139,380],["porto-ba",139,380],["maguary",139,380],["ivinhema",139,380],
  ["xv-piracicaba",146,357],["sao-joseense",146,357],["penedense",148,329],["porto-vitoria",148,329],
  ["castanhal",150,326],["princesa-solimoes",151,317],["rio-branco-ac",151,317],
  ["sampaio-correa-rj",155,305],["serra-branca",155,305],["iape",155,305],["laguna",155,305],
  ["piaui",155,305],["galvez",155,305],["araguaina-to",155,305],["monte-roraima",155,305],
  ["jequie",163,304],["petrolina",166,303],["real-brasilia",166,303],["campinense",168,285],
  ["hercilio-luz",172,265],["potiguar",173,261],["noroeste",174,255],
  ["novo-hamburgo",174,255],["agro",174,255],["decisao",174,255],["camboriu",184,216],
  ["horizonte",185,204],["ji-parana",191,200],["sao-jose-sp",195,153],["murici",208,150],
  ["primavera",210,125],["desportiva-ferroviaria",210,125],["independente-ap",210,125],
  ["parana-clube",222,84],["urt",223,76],["icasa",223,76],["cameta",195,153],
  ["villa-nova",208,150],["cruzeiro-al",214,102],["nova-mutum",217,100],["dourados-ms",217,100],
  ["paranoa-df",223,76],
].map(([clubId, position, points]) => Object.freeze({ clubId, position, points })));


// Posições oficiais consolidadas para a ordenação dos potes continentais.
// A fotografia numérica atualizada prevalece sobre o mapa parcial legado.
export const CONMEBOL_RANKING_2027_COMPLETE = Object.freeze({
  ...CONMEBOL_RANKING_2027,
  ...Object.fromEntries(CONMEBOL_RANKING_2027_OFFICIAL.map(row => [row.clubId, row.position]))
});
