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
  ["joinville",292,0,0,0]
].map(([clubId, position, historic, performance, total]) => Object.freeze({
  clubId, position, historic, performance, total
})));
