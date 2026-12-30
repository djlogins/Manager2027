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
