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
  ["ireland", "FAI Cup"],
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

export const worldContinentalPathways = Object.freeze([...cafPathways, ...afcPathways, ...afcCupPathways, ...uefaLeaguePathways, ...uefaCupPathways]);

export function getContinentalPathwaysForAssociation(associationId) {
  return worldContinentalPathways.filter(item => item.associationId === associationId);
}

export function getContinentalPathwaysByConfederation(confederation) {
  return worldContinentalPathways.filter(item => item.confederation === confederation);
}
