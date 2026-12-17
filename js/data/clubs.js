// Catálogo inicial de participantes das competições estaduais de 2027.
// Escudos oficiais serão adicionados somente após validação de origem e uso autorizado.
export const clubs = Object.freeze([
  { id: "amer icano".replace(" ", "-"), name: "Americano", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "bangu", name: "Bangu", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "boavista", name: "Boavista", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "botafogo-rj", name: "Botafogo", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "flamengo", name: "Flamengo", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "fluminense", name: "Fluminense", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "madureira", name: "Madureira", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "nova-iguacu", name: "Nova Iguaçu", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "portuguesa-rj", name: "Portuguesa", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "sampaio-correa-rj", name: "Sampaio Corrêa", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "vasco", name: "Vasco da Gama", state: "RJ", competitionIds: ["carioca-2027"], crest: null },
  { id: "volta-redonda", name: "Volta Redonda", state: "RJ", competitionIds: ["carioca-2027"], crest: null },

  { id: "botafogo-sp", name: "Botafogo-SP", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "capivariano", name: "Capivariano", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "corinthians", name: "Corinthians", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "ferroviaria", name: "Ferroviária", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "guarani", name: "Guarani", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "juventus-sp", name: "Juventus", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "mirassol", name: "Mirassol", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "noroeste", name: "Noroeste", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "novorizontino", name: "Novorizontino", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "palmeiras", name: "Palmeiras", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "portuguesa-sp", name: "Portuguesa", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "primavera", name: "Primavera", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "red-bull-bragantino", name: "Red Bull Bragantino", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "santos", name: "Santos", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "sao-bento-sao-bernardo-placeholder", name: "São Bernardo", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null },
  { id: "sao-paulo", name: "São Paulo", state: "SP", competitionIds: ["paulista-a1-2027"], crest: null }
]);

export function getClubsForCompetition(competitionId) {
  return clubs.filter(club => club.competitionIds.includes(competitionId));
}

export function getClubById(clubId) {
  return clubs.find(club => club.id === clubId) ?? null;
}
