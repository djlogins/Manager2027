// Participantes oficiais das ligas profissionais portuguesas 2026/27.
// A Taça de Portugal adaptada inclui apenas clubes elegíveis das duas divisões;
// equipas B permanecem na Liga 2, mas não podem disputar a Taça nem subir à Liga 1.
const LOGO_BASE = "https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/portugal/";
const logo = file => LOGO_BASE + encodeURIComponent(file);
const firstId = "portugal-liga-1-2026-27";
const secondId = "portugal-liga-2-2026-27";
const cupId = "portugal-taca-de-portugal-2026-27";
const make = (id, name, division, crestFile, isB = false) => Object.freeze({
  id, name, country: "Portugal", countryId: "portugal",
  competitionIds: Object.freeze(isB ? [division] : [division, cupId]),
  crestSource: logo(crestFile),
  ...(isB ? { reserveTeam: true, promotionEligible: false, cupEligible: false } : { promotionEligible: true, cupEligible: true })
});

export const portugalPrimeiraLigaClubs2026_27 = Object.freeze([
  make("porto", "FC Porto", firstId, "FC_Porto.svg"),
  make("sporting-cp", "Sporting CP", firstId, "Sporting_CP.svg"),
  make("benfica", "SL Benfica", firstId, "Benfica.svg"),
  make("braga", "SC Braga", firstId, "SC_Braga.svg"),
  make("famalicao", "FC Famalicão", firstId, "Famalicao.svg"),
  make("gil-vicente", "Gil Vicente FC", firstId, "Gil_Vicente.svg"),
  make("moreirense", "Moreirense FC", firstId, "Moreirense.svg"),
  make("arouca", "FC Arouca", firstId, "Arouca.svg"),
  make("vitoria-guimaraes", "Vitória SC", firstId, "Vitória_de_Guimarães.svg"),
  make("rio-ave", "Rio Ave FC", firstId, "Rio_Ave.svg"),
  make("casa-pia", "Casa Pia AC", firstId, "Casa_Pia_AC.svg"),
  make("estoril", "Estoril Praia", firstId, "Estoril.svg"),
  make("alverca", "FC Alverca", firstId, "Alverca.svg"),
  make("academico-viseu", "Académico de Viseu", firstId, "Académico_de_Viseu.svg"),
  make("estrela-amadora", "Estrela da Amadora", firstId, "Estrela_da_Amadora.svg"),
  make("maritimo", "CS Marítimo", firstId, "Marítimo.svg"),
  make("nacional-madeira", "CD Nacional", firstId, "Nacional_da_Madeira.svg"),
  make("santa-clara", "CD Santa Clara", firstId, "Santa_Clara.svg")
]);

export const portugalSegundaLigaClubs2026_27 = Object.freeze([
  make("sporting-cp-b", "Sporting CP B", secondId, "Sporting_CP.svg", true),
  make("lusitania-lourosa", "Lusitânia de Lourosa FC", secondId, "Lusitânia_de_Lourosa.svg"),
  make("benfica-b", "SL Benfica B", secondId, "Benfica.svg", true),
  make("penafiel", "FC Penafiel", secondId, "Penafiel.svg"),
  make("academica-coimbra", "Académica OAF", secondId, "Académica_de_Coimbra.svg"),
  make("tondela", "CD Tondela", secondId, "Tondela.svg"),
  make("portimonense", "Portimonense SC", secondId, "Portimonense.svg"),
  make("farense", "SC Farense", secondId, "Farense.svg"),
  make("uniao-leiria", "UD Leiria", secondId, "União_de_Leiria.svg"),
  make("torreense", "SCU Torreense", secondId, "S.C.U._Torreense.svg"),
  make("vizela", "FC Vizela", secondId, "Vizela.svg"),
  make("afs", "AVS Futebol SAD", secondId, "AVS_Futebol_SAD.svg"),
  make("leixoes", "Leixões SC", secondId, "Leixões.svg"),
  make("felgueiras", "FC Felgueiras", secondId, "Felgueiras.svg"),
  make("amarante", "Amarante FC", secondId, "Amarante.svg"),
  make("porto-b", "FC Porto B", secondId, "FC_Porto.svg", true),
  make("chaves", "GD Chaves", secondId, "Grupo_Desportivo_de_Chaves.svg"),
  make("feirense", "CD Feirense", secondId, "Feirense.svg")
]);

export const portugalCupEligibleClubs2026_27 = Object.freeze([
  ...portugalPrimeiraLigaClubs2026_27,
  ...portugalSegundaLigaClubs2026_27.filter(club => club.cupEligible)
]);

export const portugalCupParticipantIds2026_27 = Object.freeze(portugalCupEligibleClubs2026_27.map(club => club.id));
