// Participantes espanhóis da temporada 2026/27.
// Segunda División e Primera Federación são ligas jogáveis; os clubes de escalões inferiores
// serão cadastrados separadamente como participantes exclusivos da Copa del Rey.
const club = (id, name, competitionId) => Object.freeze({
  id, name, country: "Espanha", countryId: "spain", competitionIds: Object.freeze([competitionId])
});

export const spanishSegunda2026_27 = Object.freeze([
  club("sp2-real-oviedo","Real Oviedo","spain-segunda-2026-27"),
  club("sp2-mallorca","RCD Mallorca","spain-segunda-2026-27"),
  club("sp2-girona","Girona FC","spain-segunda-2026-27"),
  club("sp2-almeria","UD Almería","spain-segunda-2026-27"),
  club("sp2-las-palmas","UD Las Palmas","spain-segunda-2026-27"),
  club("sp2-castellon","CD Castellón","spain-segunda-2026-27"),
  club("sp2-burgos","Burgos CF","spain-segunda-2026-27"),
  club("sp2-eibar","SD Eibar","spain-segunda-2026-27"),
  club("sp2-cordoba","Córdoba CF","spain-segunda-2026-27"),
  club("sp2-sporting-gijon","Real Sporting de Gijón","spain-segunda-2026-27"),
  club("sp2-ceuta","AD Ceuta FC","spain-segunda-2026-27"),
  club("sp2-albacete","Albacete Balompié","spain-segunda-2026-27"),
  club("sp2-andorra","FC Andorra","spain-segunda-2026-27"),
  club("sp2-granada","Granada CF","spain-segunda-2026-27"),
  club("sp2-real-sociedad-b","Real Sociedad B","spain-segunda-2026-27"),
  club("sp2-leganes","CD Leganés","spain-segunda-2026-27"),
  club("sp2-valladolid","Real Valladolid","spain-segunda-2026-27"),
  club("sp2-cadiz","Cádiz CF","spain-segunda-2026-27"),
  club("sp2-tenerife","CD Tenerife","spain-segunda-2026-27"),
  club("sp2-eldense","CD Eldense","spain-segunda-2026-27"),
  club("sp2-celta-fortuna","Celta Fortuna","spain-segunda-2026-27"),
  club("sp2-sabadell","CE Sabadell FC","spain-segunda-2026-27")
]);

export const spanishPrimeraFederacionGroups2026_27 = Object.freeze({
  group1: Object.freeze([
    ["sp3-merida","AD Mérida"],["sp3-arenas","Arenas Club"],["sp3-athletic-b","Athletic Club B"],
    ["sp3-barakaldo","Barakaldo CF"],["sp3-coria","CD Coria"],["sp3-extremadura","CD Extremadura"],
    ["sp3-lugo","CD Lugo"],["sp3-mirandes","CD Mirandés"],["sp3-cacereno","CP Cacereño"],
    ["sp3-cultural-leonesa","Cultural y Deportiva Leonesa"],["sp3-pontevedra","Pontevedra CF"],
    ["sp3-racing-ferrol","Racing Club Ferrol"],["sp3-deportivo-fabril","RC Deportivo Fabril"],
    ["sp3-real-aviles","Real Avilés Industrial"],["sp3-real-union","Real Unión Club"],
    ["sp3-ponferradina","SD Ponferradina"],["sp3-ud-logrones","UD Logroñés"],
    ["sp3-ourense","UD Ourense"],["sp3-unionista","Unionistas de Salamanca CF"],["sp3-zamora","Zamora CF"]
  ].map(([id,name])=>club(id,name,"spain-primera-federacion-2026-27"))),
  group2: Object.freeze([
    ["sp3-alcorcon","AD Alcorcón"],["sp3-aguilas","Águilas FC"],["sp3-algeciras","Algeciras CF"],
    ["sp3-antequera","Antequera CF"],["sp3-atletico-madrileno","Atlético Madrileño"],
    ["sp3-teruel","CD Teruel"],["sp3-europa","CE Europa"],["sp3-rayo-majadahonda","CF Rayo Majadahonda"],
    ["sp3-cartagena","FC Cartagena"],["sp3-gimnastic","Gimnàstic de Tarragona"],
    ["sp3-hercules","Hércules de Alicante CF"],["sp3-torremolinos","Juventud de Torremolinos CF"],
    ["sp3-real-jaen","Real Jaén CF"],["sp3-real-madrid-castilla","Real Madrid Castilla"],
    ["sp3-real-murcia","Real Murcia CF"],["sp3-real-zaragoza","Real Zaragoza"],
    ["sp3-huesca","SD Huesca"],["sp3-ibiza","UD Ibiza"],["sp3-sant-andreu","UE Sant Andreu"],
    ["sp3-villarreal-b","Villarreal CF B"]
  ].map(([id,name])=>club(id,name,"spain-primera-federacion-2026-27")))
});

export const spanishPrimeraFederacion2026_27 = Object.freeze([
  ...spanishPrimeraFederacionGroups2026_27.group1,
  ...spanishPrimeraFederacionGroups2026_27.group2
]);
