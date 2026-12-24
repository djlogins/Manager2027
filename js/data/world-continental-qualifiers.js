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

export const worldContinentalPathways = Object.freeze(cafFirstDivisions.map(([associationId, name]) =>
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

export function getContinentalPathwaysForAssociation(associationId) {
  return worldContinentalPathways.filter(item => item.associationId === associationId);
}

export function getContinentalPathwaysByConfederation(confederation) {
  return worldContinentalPathways.filter(item => item.confederation === confederation);
}
