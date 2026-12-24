// Catálogo geográfico expansível do futebol mundial.
// Somente competições já cadastradas no motor do jogo recebem status "available".
const country = (id, name, competitions = []) => Object.freeze({ id, name, competitions: Object.freeze(competitions) });
const planned = (id, name) => Object.freeze({ id, name, status: "planned" });
const available = (id, name) => Object.freeze({ id, name, status: "available" });

export const footballContinents = Object.freeze([
  Object.freeze({ id: "africa", name: "África", countries: Object.freeze([
    country("algeria", "Argélia", [planned("algeria-ligue-1", "Ligue 1")]),
    country("egypt", "Egito", [planned("egypt-premier-league", "Premier League")]),
    country("morocco", "Marrocos", [planned("morocco-botola-pro", "Botola Pro")]),
    country("south-africa", "África do Sul", [planned("south-africa-premiership", "Premiership")]),
    country("tunisia", "Tunísia", [planned("tunisia-ligue-1", "Ligue Professionnelle 1")])
  ]) }),
  Object.freeze({ id: "central-america", name: "América Central", countries: Object.freeze([
    country("costa-rica", "Costa Rica", [planned("costa-rica-primera", "Primera División")]),
    country("el-salvador", "El Salvador", [planned("el-salvador-primera", "Primera División")]),
    country("guatemala", "Guatemala", [planned("guatemala-liga-nacional", "Liga Nacional")]),
    country("honduras", "Honduras", [planned("honduras-liga-nacional", "Liga Nacional")]),
    country("panama", "Panamá", [planned("panama-lpf", "Liga Panameña de Fútbol")])
  ]) }),
  Object.freeze({ id: "north-america", name: "América do Norte", countries: Object.freeze([
    country("canada", "Canadá", [planned("canada-premier-league", "Canadian Premier League")]),
    country("united-states", "Estados Unidos", [planned("united-states-mls", "Major League Soccer")]),
    country("mexico", "México", [planned("mexico-liga-mx", "Liga MX")])
  ]) }),
  Object.freeze({ id: "south-america", name: "América do Sul", countries: Object.freeze([
    country("argentina", "Argentina", [planned("argentina-primera", "Primera División")]),
    country("bolivia", "Bolívia", [planned("bolivia-division-profesional", "División Profesional")]),
    country("brazil", "Brasil", [
      planned("baiano-2027", "Baiano"),
      available("brasileirao-serie-a-2027", "Brasileirão Série A 2027"),
      available("carioca-2027", "Carioca 2027"),
      planned("cearense-2027", "Cearense"),
      planned("copa-do-brasil-2027", "Copa do Brasil"),
      planned("gaucho-2027", "Gaúcho"),
      planned("mineiro-2027", "Mineiro"),
      available("paulista-a1-2027", "Paulistão A1 2027")
    ]),
    country("chile", "Chile", [planned("chile-primera", "Primera División")]),
    country("colombia", "Colômbia", [planned("colombia-primera-a", "Primera A")]),
    country("ecuador", "Equador", [planned("ecuador-ligapro", "LigaPro Serie A")]),
    country("paraguay", "Paraguai", [planned("paraguay-primera", "Primera División")]),
    country("peru", "Peru", [planned("peru-liga-1", "Liga 1")]),
    country("uruguay", "Uruguai", [planned("uruguay-primera", "Primera División")]),
    country("venezuela", "Venezuela", [planned("venezuela-liga-futve", "Liga FUTVE")])
  ]) }),
  Object.freeze({ id: "asia", name: "Ásia", countries: Object.freeze([
    country("saudi-arabia", "Arábia Saudita", [planned("saudi-pro-league", "Saudi Pro League")]),
    country("china", "China", [planned("china-super-league", "Chinese Super League")]),
    country("south-korea", "Coreia do Sul", [planned("south-korea-k-league-1", "K League 1")]),
    country("uae", "Emirados Árabes Unidos", [planned("uae-pro-league", "UAE Pro League")]),
    country("japan", "Japão", [planned("japan-j1-league", "J1 League")])
  ]) }),
  Object.freeze({ id: "europe", name: "Europa", countries: Object.freeze([
    country("germany", "Alemanha", [
      planned("germany-bundesliga", "Bundesliga"),
      planned("germany-2-bundesliga", "2. Bundesliga"),
      planned("germany-3-liga", "3. Liga")
    ]),
    country("belgium", "Bélgica", [planned("belgium-pro-league", "Pro League")]),
    country("scotland", "Escócia", [planned("scotland-premiership", "Premiership")]),
    country("spain", "Espanha", [
      planned("spain-laliga", "LaLiga"),
      planned("spain-segunda-division", "Segunda División"),
      planned("spain-primera-federacion", "Primera Federación")
    ]),
    country("france", "França", [
      planned("france-ligue-1", "Ligue 1"),
      planned("france-ligue-2", "Ligue 2"),
      planned("france-ligue-3", "Ligue 3")
    ]),
    country("netherlands", "Países Baixos", [
      planned("netherlands-eredivisie", "Eredivisie"),
      planned("netherlands-eerste-divisie", "Eerste Divisie")
    ]),
    country("england", "Inglaterra", [
      planned("england-premier-league", "Premier League"),
      planned("england-championship", "EFL Championship"),
      planned("england-league-one", "EFL League One"),
      planned("england-league-two", "EFL League Two")
    ]),
    country("italy", "Itália", [
      planned("italy-serie-a", "Serie A"),
      planned("italy-serie-b", "Serie B"),
      planned("italy-serie-c", "Serie C")
    ]),
    country("portugal", "Portugal", [
      planned("portugal-primeira-liga", "Primeira Liga"),
      planned("portugal-liga-2", "Liga Portugal 2")
    ]),
    country("russia", "Rússia", [planned("russia-premier-league", "Russian Premier League")]),
    country("turkey", "Turquia", [planned("turkey-super-lig", "Süper Lig")])
  ]) }),
  Object.freeze({ id: "oceania", name: "Oceania", countries: Object.freeze([
    country("australia", "Austrália", [planned("australia-a-league", "A-League Men")]),
    country("new-zealand", "Nova Zelândia", [planned("new-zealand-national-league", "National League")])
  ]) })
]);

const alphabetical = (items) => [...items].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function getCountriesForContinent(continentId) {
  return alphabetical(footballContinents.find(item => item.id === continentId)?.countries ?? []);
}

export function getCountryById(countryId) {
  for (const continent of footballContinents) {
    const match = continent.countries.find(item => item.id === countryId);
    if (match) return match;
  }
  return null;
}

export function getCompetitionsForCountry(countryId) {
  return alphabetical(getCountryById(countryId)?.competitions ?? []);
}
