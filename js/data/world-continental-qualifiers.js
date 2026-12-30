// Etapa 26 — caminhos nacionais para competições continentais.
// Bloco CAF: primeira divisão nacional como via de indicação do campeão à CAF Champions League.
// Todas as entradas permanecem planejadas; este catálogo não libera competições jogáveis.
const CAF_SOURCE = "https://www.cafonline.com/";
const LEAGUE_REFERENCE = "https://en.wikipedia.org/wiki/Geography_of_association_football";

const cafFirstDivisions = [
  ["algeria", "Ligue Professionnelle 1"],
  ["angola", "Girabola"],
  ["benin", "Benin Premier League"],
  ["botswana", "Botswana Premier League"],
  ["burkina-faso", "Burkinabé Premier League"],
  ["burundi", "Ligue A"],
  ["cameroon", "Elite One"],
  ["cape-verde", "Campeonato Nacional"],
  ["central-african-republic", "C.A.R. League"],
  ["chad", "Chadian Premier League"],
  ["comoros", "Comoros Premier League"],
  ["dr-congo", "Linafoot Ligue 1"],
  ["congo", "Congo Premier League"],
  ["djibouti", "Djibouti Premier League"],
  ["egypt", "Egyptian Premier League"],
  ["equatorial-guinea", "Equatoguinean Premier League"],
  ["eritrea", "Eritrean Premier League"],
  ["eswatini", "Premier League of Eswatini"],
  ["ethiopia", "Ethiopian Premier League"],
  ["gabon", "Championnat National D1"],
  ["the-gambia", "GFA League First Division"],
  ["ghana", "Ghana Premier League"],
  ["guinea", "Guinée Championnat National"],
  ["guinea-bissau", "Campeonato Nacional"],
  ["cote-divoire", "Ligue 1"],
  ["kenya", "Kenyan Premier League"],
  ["lesotho", "Lesotho Premier League"],
  ["liberia", "Liberian First Division"],
  ["libya", "Libyan Premier League"],
  ["madagascar", "THB Champions League"],
  ["malawi", "Super League of Malawi"],
  ["mali", "Malian Première Division"],
  ["mauritania", "Ligue 1"],
  ["mauritius", "Mauritian Premier League"],
  ["morocco", "Botola Pro"],
  ["mozambique", "Moçambola"],
  ["namibia", "Namibia Premiership"],
  ["niger", "Championnat National"],
  ["nigeria", "Nigeria Premier Football League"],
  ["rwanda", "Rwanda Premier League"],
  ["sao-tome-and-principe", "Campeonato Santomense"],
  ["senegal", "Senegal Premier League"],
  ["seychelles", "Seychelles First Division"],
  ["sierra-leone", "Sierra Leone National Premier League"],
  ["somalia", "Somali First Division"],
  ["south-africa", "South African Premiership"],
  ["south-sudan", "South Sudan Premier League"],
  ["sudan", "Sudan Premier League"],
  ["tanzania", "Tanzania Mainland Premier League"],
  ["togo", "Championnat National de Première Division"],
  ["tunisia", "Ligue Professionnelle 1"],
  ["uganda", "Uganda Premier League"],
  ["zambia", "Zambia Super League"],
  ["zimbabwe", "Zimbabwe Premier Soccer League"]
];

const cafPathways = Object.freeze(cafFirstDivisions.map(([associationId, name]) =>
  Object.freeze({
    id: `caf-${associationId}-first-division`,
    associationId,
    name,
    type: "league",
    confederation: "CAF",
    continentalCompetition: "CAF Champions League",
    qualificationPath: "national-champion",
    status: "planned",
    source: CAF_SOURCE,
    reference: LEAGUE_REFERENCE,
    notes: "O campeão da principal competição nacional é a via-base de indicação; vagas adicionais dependem do ranking e das regras CAF aplicáveis à temporada."
  })
));


const AFC_SLOT_REFERENCE = "https://assets.the-afc.com/downloads/tournament-regulations/AFC-Club-Comps-2027-28-Slot-Allocation.pdf";
const AFC_REGULATIONS_REFERENCE = "https://assets.the-afc.com/downloads/miscellaneous-regulations/AFC-Club-Competitions---Entry-Regulations-%28Edition-2026%29-.pdf";
const afcFirstDivisions = [
  ["afghanistan", "Afghanistan Premier Football League", "AFC Challenge League"],
  ["australia", "A-League Men", "AFC Champions League Elite"],
  ["bahrain", "Bahrain Premier League", "AFC Champions League Two"],
  ["bangladesh", "Bangladesh Premier League", "AFC Challenge League"],
  ["bhutan", "Bhutan Premier League", "AFC Challenge League"],
  ["brunei", "Brunei Super League", "AFC Challenge League"],
  ["cambodia", "Cambodian Premier League", "AFC Champions League Two"],
  ["china", "Chinese Super League", "AFC Champions League Elite e AFC Champions League Two"],
  ["chinese-taipei", "Taiwan Football Premier League", "AFC Challenge League"],
  ["guam", "Guam Soccer League", "AFC Challenge League"],
  ["hong-kong", "Hong Kong Premier League", "AFC Champions League Two e AFC Challenge League"],
  ["india", "Indian Super League", "AFC Challenge League"],
  ["indonesia", "BRI Super League", "AFC Champions League Two"],
  ["iran", "Persian Gulf Pro League", "AFC Champions League Elite e AFC Champions League Two"],
  ["iraq", "Iraq Stars League", "AFC Champions League Elite e AFC Champions League Two"],
  ["japan", "J1 League", "AFC Champions League Elite"],
  ["jordan", "Jordanian Pro League", "AFC Champions League Elite e AFC Champions League Two"],
  ["kuwait", "Kuwait Premier League", "AFC Champions League Two"],
  ["kyrgyzstan", "Kyrgyz Higher League (Jogorku Liga)", "AFC Challenge League"],
  ["laos", "Lao League 1", "AFC Challenge League"],
  ["lebanon", "Lebanese Premier League", "AFC Challenge League"],
  ["macau", "Liga de Elite", "AFC Challenge League"],
  ["malaysia", "Malaysia Super League", "AFC Champions League Elite e AFC Champions League Two"],
  ["maldives", "Dhivehi Premier League", "AFC Challenge League"],
  ["mongolia", "Mongolian Premier League", "AFC Challenge League"],
  ["myanmar", "Myanmar National League", "AFC Challenge League"],
  ["nepal", "Martyr's Memorial A-Division League", "AFC Challenge League"],
  ["north-korea", "DPR Korea Premier League", "AFC Challenge League"],
  ["oman", "Oman Professional League", "AFC Champions League Two"],
  ["philippines", "Philippines Football League", "AFC Champions League Two e AFC Challenge League"],
  ["qatar", "Qatar Stars League", "AFC Champions League Elite e AFC Champions League Two"],
  ["saudi-arabia", "Saudi Pro League", "AFC Champions League Elite e AFC Champions League Two"],
  ["singapore", "Singapore Premier League", "AFC Champions League Elite e AFC Champions League Two"],
  ["south-korea", "K League 1", "AFC Champions League Elite e AFC Champions League Two"],
  ["sri-lanka", "Sri Lanka Super League", "AFC Challenge League"],
  ["syria", "Syrian Premier League", "AFC Challenge League"],
  ["tajikistan", "Tajik League", "AFC Champions League Two e AFC Challenge League"],
  ["thailand", "Thai League 1", "AFC Champions League Elite e AFC Champions League Two"],
  ["timor-leste", "Liga Futebol Amadora Primeira Divisão", "AFC Challenge League"],
  ["turkmenistan", "Ýokary Liga", "AFC Champions League Two e AFC Challenge League"],
  ["uae", "UAE Pro League", "AFC Champions League Elite e AFC Champions League Two"],
  ["uzbekistan", "Uzbekistan Super League", "AFC Champions League Elite e AFC Champions League Two"],
  ["vietnam", "V.League 1", "AFC Champions League Two"]
];
const afcPathways = afcFirstDivisions.map(([associationId, name, continentalCompetition]) =>
  Object.freeze({
    id: "afc-" + associationId + "-first-division",
    associationId,
    name,
    type: "league",
    confederation: "AFC",
    continentalCompetition,
    qualificationPath: "national-champion",
    status: "planned",
    source: AFC_REGULATIONS_REFERENCE,
    reference: AFC_SLOT_REFERENCE,
    notes: "A distribuição AFC 2027/28 é provisória. O campeão da primeira divisão é o clube de maior prioridade indicado pela associação; vagas adicionais dependem da metodologia nacional, da classificação e do licenciamento AFC."
  })
);
const afcCupPathways = [
  Object.freeze({
    id: "afc-australia-australia-cup",
    associationId: "australia",
    name: "Australia Cup",
    type: "cup",
    confederation: "AFC",
    continentalCompetition: "AFC Champions League Two",
    qualificationPath: "cup-winner",
    status: "planned",
    source: "https://australiacup.com.au/about-competition",
    reference: AFC_SLOT_REFERENCE,
    notes: "O campeão da Australia Cup 2026 recebe vaga direta na AFC Champions League Two 2027/28."
  }),
  Object.freeze({
    id: "afc-japan-emperors-cup",
    associationId: "japan",
    name: "Emperor's Cup",
    type: "cup",
    confederation: "AFC",
    continentalCompetition: "AFC Champions League Two",
    qualificationPath: "cup-winner",
    status: "planned",
    source: "https://www.jfa.jp/match/news/00036643/",
    reference: AFC_SLOT_REFERENCE,
    notes: "O campeão da Emperor's Cup recebe a vaga direta da AFC Champions League Two 2027/28; as vagas da AFC Champions League Elite são distribuídas pela classificação da J1 League."
  })
];
export const afcExcludedAssociations = Object.freeze([
  Object.freeze({ associationId: "pakistan", reason: "Sem liga nacional de primeira divisão estável desde 2018/19; não há competição doméstica atual confirmada para sustentar uma rota esportiva.", source: "https://www.dawn.com/news/2049756/pff-chief-confirms-identification-of-preferred-bidder-for-new-league" }),
  Object.freeze({ associationId: "palestine", reason: "As ligas profissionais seguem suspensas; o retorno anunciado em 2026 foi uma copa de retomada, sem temporada de primeira divisão confirmada nem rota AFC identificada.", source: "https://www.aljazeera.com/sports/2026/8/10/palestinian-club-football-to-restart-in-september-after-war-suspension" }),
  Object.freeze({ associationId: "yemen", reason: "A liga 2025/26 foi interrompida e permanece suspensa; não há retomada confirmada que permita registrar uma rota doméstica ativa para 2027/28.", source: "https://en.wikipedia.org/wiki/2025%E2%80%9326_Yemeni_League" })
]);

const UEFA_ACCESS_LIST_REFERENCE = "https://www.uefa.com/nationalassociations/uefarankings/accesslist/allcompetitions/";
const UEFA_REGULATIONS_REFERENCE = "https://documents.uefa.com/r/Regulations-of-the-UEFA-Champions-League-2026/27/Article-3-Entries-for-the-competition-Online";
const EUROPEAN_LEAGUE_REFERENCE = "https://en.wikipedia.org/wiki/Geography_of_association_football";
const EUROPEAN_CUP_REFERENCE = "https://en.wikipedia.org/wiki/National_cup";

const uefaFirstDivisions = [
  ["albania", "Albanian Superliga"],
  ["andorra", "Primera Divisió"],
  ["armenia", "Armenian Premier League"],
  ["austria", "Austrian Bundesliga"],
  ["azerbaijan", "Azerbaijan Premier League"],
  ["belarus", "Belarusian Premier League"],
  ["belgium", "Belgian Pro League"],
  ["bosnia-and-herzegovina", "Premier League of Bosnia and Herzegovina"],
  ["bulgaria", "First Professional Football League"],
  ["croatia", "HNL"],
  ["cyprus", "Cypriot First Division"],
  ["czechia", "Czech First League"],
  ["denmark", "Danish Superliga"],
  ["england", "Premier League"],
  ["estonia", "Meistriliiga"],
  ["faroe-islands", "Betrideildin"],
  ["finland", "Veikkausliiga"],
  ["france", "Ligue 1"],
  ["georgia", "Erovnuli Liga"],
  ["germany", "Bundesliga"],
  ["gibraltar", "Gibraltar Football League"],
  ["greece", "Super League Greece"],
  ["hungary", "Nemzeti Bajnokság I"],
  ["iceland", "Besta deild karla"],
  ["ireland", "League of Ireland Premier Division"],
  ["israel", "Israeli Premier League"],
  ["italy", "Serie A"],
  ["kazakhstan", "Kazakhstan Premier League"],
  ["kosovo", "Football Superleague of Kosovo"],
  ["latvia", "Latvian Higher League"],
  ["lithuania", "A Lyga"],
  ["luxembourg", "Luxembourg National Division"],
  ["malta", "Maltese Premier League"],
  ["moldova", "Moldovan Super Liga"],
  ["montenegro", "Montenegrin First League"],
  ["netherlands", "Eredivisie"],
  ["north-macedonia", "Macedonian First Football League"],
  ["northern-ireland", "NIFL Premiership"],
  ["norway", "Eliteserien"],
  ["poland", "Ekstraklasa"],
  ["portugal", "Primeira Liga"],
  ["romania", "Liga I"],
  ["san-marino", "Campionato Sammarinese di Calcio"],
  ["scotland", "Scottish Premiership"],
  ["serbia", "Serbian SuperLiga"],
  ["slovakia", "Slovak First Football League"],
  ["slovenia", "Slovenian PrvaLiga"],
  ["spain", "La Liga"],
  ["sweden", "Allsvenskan"],
  ["switzerland", "Swiss Super League"],
  ["turkey", "Süper Lig"],
  ["ukraine", "Ukrainian Premier League"],
  ["wales", "Cymru Premier"]
];
const uefaLeaguePathways = uefaFirstDivisions.map(([associationId, name]) =>
  Object.freeze({
    id: "uefa-" + associationId + "-first-division",
    associationId,
    name,
    type: "league",
    confederation: "UEFA",
    continentalCompetition: "UEFA Champions League, UEFA Europa League e UEFA Conference League",
    qualificationPath: "league-positions",
    status: "planned",
    source: UEFA_REGULATIONS_REFERENCE,
    reference: UEFA_ACCESS_LIST_REFERENCE,
    notes: "A classificação final da primeira divisão distribui as vagas europeias conforme o coeficiente da associação e a access list da temporada. O campeão é a via-base da Champions League; outras posições podem levar à Europa League ou Conference League. Quantidade e fase de entrada são variáveis."
  })
);
const uefaNationalCups = [
  ["albania", "Albanian Cup"],
  ["andorra", "Copa Constitució"],
  ["armenia", "Armenian Cup"],
  ["austria", "Austrian Cup"],
  ["azerbaijan", "Azerbaijan Cup"],
  ["belarus", "Belarusian Cup"],
  ["belgium", "Belgian Cup"],
  ["bosnia-and-herzegovina", "Bosnia and Herzegovina Football Cup"],
  ["bulgaria", "Bulgarian Cup"],
  ["croatia", "Croatian Football Cup"],
  ["cyprus", "Cypriot Cup"],
  ["czechia", "MOL Cup"],
  ["denmark", "Danish Cup"],
  ["england", "FA Cup"],
  ["estonia", "Estonian Cup"],
  ["faroe-islands", "Løgmanssteypið"],
  ["finland", "Finnish Cup"],
  ["france", "Coupe de France"],
  ["georgia", "Georgian Cup"],
  ["germany", "DFB-Pokal"],
  ["gibraltar", "Rock Cup"],
  ["greece", "Greek Football Cup"],
  ["hungary", "Magyar Kupa"],
  ["iceland", "Icelandic Men's Football Cup"],
  ["ireland", "FAI Cup"],
  ["israel", "Israel State Cup"],
  ["italy", "Coppa Italia"],
  ["kazakhstan", "Kazakhstan Cup"],
  ["kosovo", "Kosovar Cup"],
  ["latvia", "Latvian Football Cup"],
  ["liechtenstein", "Liechtenstein Football Cup"],
  ["lithuania", "Lithuanian Football Cup"],
  ["luxembourg", "Luxembourg Cup"],
  ["malta", "Maltese FA Trophy"],
  ["moldova", "Cupa Moldovei"],
  ["montenegro", "Montenegrin Cup"],
  ["netherlands", "KNVB Cup"],
  ["north-macedonia", "Macedonian Football Cup"],
  ["northern-ireland", "Irish Cup"],
  ["norway", "Norwegian Football Cup"],
  ["poland", "Polish Cup"],
  ["portugal", "Taça de Portugal"],
  ["romania", "Cupa României"],
  ["san-marino", "Coppa Titano"],
  ["scotland", "Scottish Cup"],
  ["serbia", "Serbian Cup"],
  ["slovakia", "Slovak Cup"],
  ["slovenia", "Slovenian Football Cup"],
  ["spain", "Copa del Rey"],
  ["sweden", "Svenska Cupen"],
  ["switzerland", "Swiss Cup"],
  ["turkey", "Turkish Cup"],
  ["ukraine", "Ukrainian Cup"],
  ["wales", "Welsh Cup"]
];
const uefaCupPathways = uefaNationalCups.map(([associationId, name]) =>
  Object.freeze({
    id: "uefa-" + associationId + "-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") ,
    associationId,
    name,
    type: "cup",
    confederation: "UEFA",
    continentalCompetition: "UEFA Europa League ou UEFA Conference League",
    qualificationPath: "cup-winner",
    status: "planned",
    source: EUROPEAN_CUP_REFERENCE,
    reference: UEFA_ACCESS_LIST_REFERENCE,
    notes: "O campeão da copa nacional recebe a vaga europeia reservada ao vencedor da copa na access list. A competição de destino e a fase de entrada dependem do coeficiente da associação e dos ajustes da temporada."
  })
);
export const uefaExcludedAssociations = Object.freeze([
  Object.freeze({
    associationId: "russia",
    reason: "Clubes russos permanecem suspensos das competições UEFA; não há vaga continental ativa enquanto a suspensão estiver em vigor.",
    source: "https://www.uefa.com/news-media/news/0272-148df1faf082-6e50b5ea1f84-1000--fifa-uefa-suspend-russian-clubs-and-national-teams-from-all-com/"
  }),
  Object.freeze({
    associationId: "liechtenstein",
    reason: "Liechtenstein não possui liga nacional; os clubes disputam a pirâmide suíça. A competição nacional é a Liechtenstein Football Cup, cujo campeão obtém a vaga europeia.",
    source: "https://www.uefa.com/news-media/news/0259-0f8e74945960-7edf4396fa26-1000--aleksander-ceferin-encouraged-by-liechtenstein-s-progress/"
  })
]);
export const uefaLeagueExcludedAssociations = Object.freeze(["russia", "liechtenstein"]);


const CONCACAF_CHAMPIONS_CUP_REFERENCE = "https://www.concacaf.com/competitions/champions-cup/news/2027-concacaf-champions-cup-qualified-clubs";
const CONCACAF_CENTRAL_CUP_REFERENCE = "https://www.concacaf.com/news/key-details-and-qualified-teams-for-2026-central-american-cup";
const CONCACAF_CARIBBEAN_CUP_REFERENCE = "https://www.concacaf.com/news/qualified-teams-confirmed-for-2026-caribbean-cup";
const CFU_CLUB_SHIELD_REFERENCE = "https://caribbean-football-union.euwest01.umbraco.io/cfu-club-shield/news/cfu-announces-matchups-for-2026-cfu-club-shield/";
const CONCACAF_SOURCE = "https://www.concacaf.com/competitions/champions-cup/";

const concacafCentralAmericanLeagues = [
  ["belize", "Premier League of Belize"],
  ["costa-rica", "Primera División"],
  ["el-salvador", "Primera División"],
  ["guatemala", "Liga Nacional"],
  ["honduras", "Liga Nacional"],
  ["nicaragua", "Liga Primera"],
  ["panama", "Liga Panameña de Fútbol"]
].map(([associationId, name]) => Object.freeze({
  id: "concacaf-" + associationId + "-central-american-cup",
  associationId, name, type: "league", confederation: "CONCACAF",
  continentalCompetition: "Concacaf Central American Cup → Concacaf Champions Cup",
  qualificationPath: "regional-qualifier", status: "planned",
  source: CONCACAF_CENTRAL_CUP_REFERENCE, reference: CONCACAF_CHAMPIONS_CUP_REFERENCE,
  notes: "A classificação doméstica define os representantes da associação na Central American Cup. Em 2026, 20 clubes de sete associações participaram; os quatro semifinalistas e os dois vencedores do Play-In avançaram à Champions Cup 2027. Vagas e critérios domésticos podem mudar por temporada."
}));

const concacafNorthAmericanPathways = [
  Object.freeze({ id:"concacaf-canada-cpl", associationId:"canada", name:"Canadian Premier League", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"A temporada 2026 concedeu duas vagas à Champions Cup: ao campeão do Canadian Premier League Shield/North Star Cup e ao próximo clube melhor classificado ainda não qualificado." }),
  Object.freeze({ id:"concacaf-canada-championship", associationId:"canada", name:"Canadian Championship", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"cup-winner", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"O campeão do Canadian Championship 2026 recebeu uma vaga na Concacaf Champions Cup 2027." }),
  Object.freeze({ id:"concacaf-canada-mls", associationId:"canada", name:"Major League Soccer (clubes canadenses)", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"Clubes canadenses participantes da MLS também podem obter vagas pelo sistema de classificação da liga; Vancouver Whitecaps qualificou-se pela MLS Cup 2026." }),
  Object.freeze({ id:"concacaf-usa-mls", associationId:"united-states", name:"Major League Soccer", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"A MLS distribuiu cinco vagas para a Champions Cup 2027, por meio da MLS Cup e da classificação da temporada regular. A liga também inclui clubes canadenses." }),
  Object.freeze({ id:"concacaf-usa-open-cup", associationId:"united-states", name:"U.S. Open Cup", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"cup-winner", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"O campeão da U.S. Open Cup 2026 recebeu uma vaga na Concacaf Champions Cup 2027." }),
  Object.freeze({ id:"concacaf-usa-leagues-cup", associationId:"united-states", name:"Leagues Cup", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"regional-qualifier", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"Competição regional entre clubes da MLS e da Liga MX; os três primeiros colocados recebem vagas na Champions Cup. Em 2026, as três vagas foram ocupadas por clubes mexicanos." }),
  Object.freeze({ id:"concacaf-mexico-liga-mx", associationId:"mexico", name:"Liga MX", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"A Liga MX distribuiu seis vagas para a Champions Cup 2027 por títulos, finais e classificação agregada, com ajustes quando um clube já classificado obteve outra vaga." }),
  Object.freeze({ id:"concacaf-mexico-leagues-cup", associationId:"mexico", name:"Leagues Cup", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Champions Cup", qualificationPath:"regional-qualifier", status:"planned", source:CONCACAF_CHAMPIONS_CUP_REFERENCE, reference:CONCACAF_SOURCE, notes:"Competição regional entre clubes da Liga MX e da MLS; os três primeiros colocados recebem vagas na Champions Cup. Em 2026, as três vagas foram ocupadas por clubes mexicanos." })
];

const concacafCfuShieldLeagues = [
  ["anguilla", "AFA Senior Male League"],
  ["antigua-and-barbuda", "Antigua and Barbuda Premier Division"],
  ["aruba", "Division di Honor"],
  ["barbados", "Barbados Premier League"],
  ["british-virgin-islands", "BVIFA National Football League"],
  ["cayman-islands", "Cayman Islands Premier League"],
  ["curacao", "Promé Divishon"],
  ["dominica", "DFA Premier League"],
  ["grenada", "GFA Premier League"],
  ["guyana", "GFF Elite League"],
  ["puerto-rico", "Liga Puerto Rico"],
  ["saint-kitts-and-nevis", "SKNFA Premier League"],
  ["saint-lucia", "SLFA First Division"],
  ["saint-vincent-and-the-grenadines", "NLA Premier League"],
  ["turks-and-caicos-islands", "Provo Premier League"],
  ["us-virgin-islands", "USVISF Premier League"]
].map(([associationId, name]) => Object.freeze({
  id: "concacaf-" + associationId + "-cfu-club-shield",
  associationId, name, type: "league", confederation: "CONCACAF",
  continentalCompetition: "CFU Club Shield → Concacaf Caribbean Cup → Concacaf Champions Cup",
  qualificationPath: "regional-qualifier", status: "planned",
  source: CFU_CLUB_SHIELD_REFERENCE, reference: CONCACAF_CARIBBEAN_CUP_REFERENCE,
  notes: "O campeão nacional elegível pode representar sua associação no CFU Club Shield, conforme regulamento, ranking e vagas da edição. Os dois finalistas do Shield avançam à Caribbean Cup; os três primeiros da Caribbean Cup avançam à Champions Cup. A vaga não é automática para toda temporada."
}));

const concacafCaribbeanPathways = [
  Object.freeze({ id:"concacaf-jamaica-premier-league", associationId:"jamaica", name:"Jamaica Premier League", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão e o vice da Jamaica Premier League 2025/26 classificaram-se à Caribbean Cup 2026; os três primeiros da competição regional avançam à Champions Cup." }),
  Object.freeze({ id:"concacaf-haiti-champion-des-champions", associationId:"haiti", name:"Champion des Champions", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"cup-winner", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão do Champion des Champions 2026 representou o Haiti na Caribbean Cup 2026; os três primeiros da competição regional avançam à Champions Cup." }),
  Object.freeze({ id:"concacaf-dominican-republic-liga", associationId:"dominican-republic", name:"Liga Dominicana de Fútbol", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão da Liga Dominicana de Fútbol 2026 classificou-se à Caribbean Cup; os três primeiros da competição regional avançam à Champions Cup." }),
  Object.freeze({ id:"concacaf-dominican-republic-copa-liga", associationId:"dominican-republic", name:"Copa de la Liga Dominicana de Fútbol", type:"cup", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"cup-winner", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão da Copa de la Liga Dominicana de Fútbol 2026 classificou-se à Caribbean Cup; os três primeiros da competição regional avançam à Champions Cup." }),
  Object.freeze({ id:"concacaf-suriname-major-league", associationId:"suriname", name:"Suriname Major League", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"national-champion", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão da Suriname Major League 2025/26 classificou-se à Caribbean Cup; os três primeiros da competição regional avançam à Champions Cup." }),
  Object.freeze({ id:"concacaf-trinidad-tpffl", associationId:"trinidad-and-tobago", name:"TT Premier Football League", type:"league", confederation:"CONCACAF", continentalCompetition:"Concacaf Caribbean Cup → Concacaf Champions Cup", qualificationPath:"league-positions", status:"planned", source:CONCACAF_CARIBBEAN_CUP_REFERENCE, reference:CONCACAF_CHAMPIONS_CUP_REFERENCE, notes:"O campeão e o vice da TT Premier Football League 2025/26 classificaram-se à Caribbean Cup; os três primeiros da competição regional avançam à Champions Cup." })
];

export const concacafExcludedAssociations = Object.freeze([
  Object.freeze({ associationId:"bahamas", reason:"Não houve representante das Bahamas nas competições qualificatórias da Champions Cup documentadas para o ciclo 2026/27.", source:CONCACAF_CARIBBEAN_CUP_REFERENCE }),
  Object.freeze({ associationId:"bermuda", reason:"Não houve representante das Bermudas nas competições qualificatórias da Champions Cup documentadas para o ciclo 2026/27.", source:CONCACAF_CARIBBEAN_CUP_REFERENCE }),
  Object.freeze({ associationId:"cuba", reason:"Não houve representante de Cuba nas competições qualificatórias da Champions Cup documentadas para o ciclo 2026/27.", source:CONCACAF_CARIBBEAN_CUP_REFERENCE }),
  Object.freeze({ associationId:"montserrat", reason:"Não houve representante de Montserrat nas competições qualificatórias da Champions Cup documentadas para o ciclo 2026/27.", source:CONCACAF_CARIBBEAN_CUP_REFERENCE })
]);


// CONMEBOL — caminhos domésticos para as edições 2027.
// Os manuais 2027 confirmam 10 associações-membro e determinam que cada associação
// classifique seus clubes conforme o sistema de seus campeonatos locais.
// Não são fixados aqui vagas por posição, nem copas sem via específica confirmada.
const CONMEBOL_LIBERTADORES_2027_REFERENCE = "https://cdn.conmebol.com/wp-content/uploads/2026/12/CL-PT-Manual-de-Clubes-2027-Version-Digital.pdf";
const CONMEBOL_SUDAMERICANA_2027_REFERENCE = "https://cdn.conmebol.com/wp-content/uploads/2026/12/CS-ES-Manual-de-Clubes-2027-Version-Digital.pdf";
const conmebolFirstDivisions = [
  ["argentina", "Primera División"],
  ["bolivia", "División Profesional"],
  ["brazil", "Brasileirão Série A 2027"],
  ["chile", "Primera División"],
  ["colombia", "Liga BetPlay 2027"],
  ["ecuador", "LigaPro Serie A"],
  ["paraguay", "Primera División"],
  ["peru", "Liga 1"],
  ["uruguay", "Primera División"],
  ["venezuela", "Liga FUTVE"]
];
const conmebolPathways = conmebolFirstDivisions.map(([associationId, name]) => Object.freeze({
  id: "conmebol-" + associationId + "-first-division",
  associationId,
  name,
  type: "league",
  confederation: "CONMEBOL",
  continentalCompetition: "CONMEBOL Libertadores e CONMEBOL Sudamericana",
  qualificationPath: "league-positions",
  status: "planned",
  source: CONMEBOL_LIBERTADORES_2027_REFERENCE,
  reference: CONMEBOL_SUDAMERICANA_2027_REFERENCE,
  notes: "A associação nacional define os classificados conforme o sistema de disputa dos campeonatos locais. O campeão nacional é classificado; as demais vagas dependem da tabela, das regras da associação e do manual da edição. Não representa vaga direta para todos os participantes nem fixa quantidade de vagas por posição."
}));


// OFC — o campeão da principal competição nacional de cada uma das 11 associações
// integra o caminho para a OFC Men's Champions League 2027. A edição de 2027
// tem sete representantes na fase de grupos e quatro na etapa qualificatória.
const OFC_2027_REFERENCE = "https://www.oceaniafootball.com/new-champion-awaits-as-ofc-mens-champions-league-2027-groups-confirmed/";
const ofcFirstDivisions = [
  ["american-samoa", "FFAS Senior League"],
  ["cook-islands", "Cook Islands Round Cup"],
  ["fiji", "Fiji Premier League"],
  ["new-caledonia", "Super Ligue"],
  ["new-zealand", "National League"],
  ["papua-new-guinea", "Premier Soccer League"],
  ["samoa", "Samoa Premier League"],
  ["solomon-islands", "S-League"],
  ["tahiti", "Ligue 1"],
  ["tonga", "Tonga Major League"],
  ["vanuatu", "Vanuatu Premier League"]
];
const ofcPathways = ofcFirstDivisions.map(([associationId, name]) => Object.freeze({
  id: "ofc-" + associationId + "-first-division",
  associationId,
  name,
  type: "league",
  confederation: "OFC",
  continentalCompetition: "OFC Men's Champions League",
  qualificationPath: "national-champion",
  status: "planned",
  source: OFC_2027_REFERENCE,
  reference: OFC_2027_REFERENCE,
  notes: "O campeão da principal competição nacional é a via-base para representar a associação na OFC Men's Champions League. Em 2027, quatro associações disputam a etapa qualificatória e sete entram na fase de grupos; a distribuição deve seguir o sorteio e o regulamento da edição."
}));
export const worldContinentalPathways = Object.freeze([...ofcPathways, ...cafPathways, ...afcPathways, ...afcCupPathways, ...uefaLeaguePathways, ...uefaCupPathways, ...concacafCentralAmericanLeagues, ...concacafNorthAmericanPathways, ...concacafCfuShieldLeagues, ...concacafCaribbeanPathways, ...conmebolPathways]);

export function getContinentalPathwaysForAssociation(associationId) {
  return worldContinentalPathways.filter(item => item.associationId === associationId);
}

export function getContinentalPathwaysByConfederation(confederation) {
  return worldContinentalPathways.filter(item => item.confederation === confederation);
}
