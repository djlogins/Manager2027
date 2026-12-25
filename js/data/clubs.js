// Catálogo inicial de participantes das competições estaduais de 2027.
// Escudos oficiais do Carioca e do Paulistão vinculados aos assets locais.
export const clubs = Object.freeze([
  { id: "americano", name: "Americano", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/americano.svg" },
  { id: "bangu", name: "Bangu", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/bangu.svg" },
  { id: "boavista", name: "Boavista", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/boavista.svg" },
  { id: "botafogo-rj", name: "Botafogo", state: "RJ", competitionIds: ["carioca-2027", "brasileirao-serie-b-2027"], crest: "assets/crests/botafogo-rj.svg" },
  { id: "flamengo", name: "Flamengo", state: "RJ", competitionIds: ["carioca-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/flamengo.svg" },
  { id: "fluminense", name: "Fluminense", state: "RJ", competitionIds: ["carioca-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/fluminense.svg" },
  { id: "madureira", name: "Madureira", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/madureira.svg" },
  { id: "nova-iguacu", name: "Nova Iguaçu", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/nova-iguacu.svg" },
  { id: "portuguesa-rj", name: "Portuguesa", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/portuguesa-rj.svg" },
  { id: "sampaio-correa-rj", name: "Sampaio Corrêa", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/sampaio-correa-rj.svg" },
  { id: "vasco", name: "Vasco da Gama", state: "RJ", competitionIds: ["carioca-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/vasco.svg" },
  { id: "volta-redonda", name: "Volta Redonda", state: "RJ", competitionIds: ["carioca-2027"], crest: "assets/crests/volta-redonda.svg" },

  { id: "botafogo-sp", name: "Botafogo-SP", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-b-2027"], crest: "assets/crests/botafogo-sp.svg" },
  { id: "capivariano", name: "Capivariano", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/capivariano.svg" },
  { id: "corinthians", name: "Corinthians", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/corinthians.svg" },
  { id: "ferroviaria", name: "Ferroviária", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-b-2027"], crest: "assets/crests/ferroviaria.svg" },
  { id: "guarani", name: "Guarani", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/guarani.svg" },
  { id: "juventus-sp", name: "Juventus", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/juventus-sp.svg" },
  { id: "mirassol", name: "Mirassol", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/mirassol.svg" },
  { id: "noroeste", name: "Noroeste", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/noroeste.svg" },
  { id: "novorizontino", name: "Novorizontino", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/novorizontino.svg" },
  { id: "palmeiras", name: "Palmeiras", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/palmeiras.svg" },
  { id: "portuguesa-sp", name: "Portuguesa", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/portuguesa-sp.svg" },
  { id: "primavera", name: "Primavera", state: "SP", competitionIds: ["paulista-a1-2027"], crest: "assets/crests/primavera.svg" },
  { id: "red-bull-bragantino", name: "Red Bull Bragantino", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/red-bull-bragantino.svg" },
  { id: "santos", name: "Santos", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/santos.svg" },
  { id: "sao-bernardo", name: "São Bernardo", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-b-2027"], crest: "assets/crests/sao-bernardo.svg" },
  { id: "sao-paulo", name: "São Paulo", state: "SP", competitionIds: ["paulista-a1-2027", "brasileirao-serie-a-2027"], crest: "assets/crests/sao-paulo.svg" },
  { id: "atletico-mg", name: "Atlético Mineiro", state: "MG", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/atletico-mg.svg" },
  { id: "gremio", name: "Grêmio", state: "RS", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/gremio.svg" },
  { id: "athletico-pr", name: "Athletico Paranaense", state: "PR", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/athletico-pr.svg" },
  { id: "vitoria", name: "Vitória", state: "BA", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/vitoria.svg" },
  { id: "vila-nova", name: "Vila Nova", state: "GO", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/vila-nova.svg" },
  { id: "cruzeiro", name: "Cruzeiro", state: "MG", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/cruzeiro.svg" },
  { id: "juventude", name: "Juventude", state: "RS", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/juventude.svg" },
  { id: "coritiba", name: "Coritiba", state: "PR", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/coritiba.svg" },
  { id: "bahia", name: "Bahia", state: "BA", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/bahia.svg" },
  { id: "fortaleza", name: "Fortaleza", state: "CE", competitionIds: ["brasileirao-serie-a-2027"], crest: "assets/crests/fortaleza.svg" },

  { id: "santos-ap", name: "Santos-AP", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/santos.svg" },
  { id: "sao-jose-ap", name: "São José-AP", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/sao-jose.svg" },
  { id: "oratorio-ap", name: "Oratório", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/oratorio.svg" },
  { id: "independente-ap", name: "Independente-AP", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/independente.svg" },
  { id: "trem-ap", name: "Trem", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/trem.svg" },
  { id: "ypiranga-ap", name: "Ypiranga-AP", state: "AP", competitionIds: ["amapaense-2027"], crestSource: "https://fafamapa.com.br/wp-content/plugins/faf-credenciamento/assets/escudos/ypiranga.svg" },
  { id: "portuguesa-ap", name: "Portuguesa-AP", state: "AP", competitionIds: ["amapaense-2027"], crest: "assets/crests/portuguesa-ap.webp" },
  { id: "rio-norte-ap", name: "Rio Norte", state: "AP", competitionIds: ["amapaense-2027"], crest: "assets/crests/rio-norte-ap.webp" }
  { id: "atletico-go", name: "Atlético Goianiense", state: "GO", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "athletic", name: "Athletic Club", state: "MG", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "ceara", name: "Ceará", state: "CE", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "chapecoense", name: "Chapecoense", state: "SC", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "crb", name: "CRB", state: "AL", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "criciuma", name: "Criciúma", state: "SC", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "cuiaba", name: "Cuiabá", state: "MT", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "goias", name: "Goiás", state: "GO", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "internacional", name: "Internacional", state: "RS", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "inter-de-limeira", name: "Inter de Limeira", state: "SP", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "maringa", name: "Maringá", state: "PR", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "nautico", name: "Náutico", state: "PE", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "operario-pr", name: "Operário-PR", state: "PR", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "remo", name: "Remo", state: "PA", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "santa-cruz", name: "Santa Cruz", state: "PE", competitionIds: ["brasileirao-serie-b-2027"] },
  { id: "sport", name: "Sport", state: "PE", competitionIds: ["brasileirao-serie-b-2027"] },
]);

export function getClubsForCompetition(competitionId) {
  return clubs.filter(club => club.competitionIds.includes(competitionId));
}

export function getClubById(clubId) {
  return clubs.find(club => club.id === clubId) ?? null;
}
