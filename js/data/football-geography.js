// Catálogo geográfico expansível do futebol mundial.
import { brazilianStateChampionships } from "./brazilian-state-competitions.js";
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
    country("belize", "Belize", [planned("belize-premier-league", "Premier League of Belize")]),
    country("costa-rica", "Costa Rica", [planned("costa-rica-primera", "Primera División")]),
    country("el-salvador", "El Salvador", [planned("el-salvador-primera", "Primera División")]),
    country("guatemala", "Guatemala", [planned("guatemala-liga-nacional", "Liga Nacional")]),
    country("honduras", "Honduras", [planned("honduras-liga-nacional", "Liga Nacional")]),
    country("nicaragua", "Nicarágua", [planned("nicaragua-liga-primera", "Liga Primera")]),
    country("panama", "Panamá", [planned("panama-lpf", "Liga Panameña de Fútbol")])
  ]) }),
  Object.freeze({ id: "north-america", name: "América do Norte", countries: Object.freeze([
    country("canada", "Canadá", [
      planned("canada-premier-league", "Canadian Premier League"),
      planned("canada-championship", "Canadian Championship"),
      planned("canada-mls", "Major League Soccer (clubes canadenses)")
    ]),
    country("united-states", "Estados Unidos", [
      planned("united-states-mls", "Major League Soccer"),
      planned("united-states-open-cup", "U.S. Open Cup"),
      planned("united-states-leagues-cup", "Leagues Cup")
    ]),
    country("mexico", "México", [
      planned("mexico-liga-mx", "Liga MX"),
      planned("mexico-leagues-cup", "Leagues Cup")
    ]),
    country("anguilla", "Anguilla", [planned("anguilla-football-league", "AFA Senior Male League")]),
    country("antigua-and-barbuda", "Antígua e Barbuda", [planned("antigua-premier-division", "Antigua and Barbuda Premier Division")]),
    country("aruba", "Aruba", [planned("aruba-division-di-honor", "Division di Honor")]),
    country("barbados", "Barbados", [planned("barbados-premier-league", "Barbados Premier League")]),
    country("british-virgin-islands", "Ilhas Virgens Britânicas", [planned("bvi-national-league", "BVIFA National Football League")]),
    country("cayman-islands", "Ilhas Cayman", [planned("cayman-premier-league", "Cayman Islands Premier League")]),
    country("curacao", "Curaçao", [planned("curacao-prome-divishon", "Promé Divishon")]),
    country("dominica", "Dominica", [planned("dominica-premier-league", "DFA Premier League")]),
    country("grenada", "Granada", [planned("grenada-premier-league", "GFA Premier League")]),
    country("guyana", "Guiana", [planned("guyana-elite-league", "GFF Elite League")]),
    country("puerto-rico", "Porto Rico", [planned("puerto-rico-liga", "Liga Puerto Rico")]),
    country("saint-kitts-and-nevis", "São Cristóvão e Névis", [planned("sknfa-premier-league", "SKNFA Premier League")]),
    country("saint-lucia", "Santa Lúcia", [planned("saint-lucia-first-division", "SLFA First Division")]),
    country("saint-vincent-and-the-grenadines", "São Vicente e Granadinas", [planned("st-vincent-nla-premier", "NLA Premier League")]),
    country("turks-and-caicos-islands", "Ilhas Turcas e Caicos", [planned("turks-caicos-provo-premier", "Provo Premier League")]),
    country("us-virgin-islands", "Ilhas Virgens Americanas", [planned("usvi-premier-league", "USVISF Premier League")]),
    country("haiti", "Haiti", [planned("haiti-champion-des-champions", "Champion des Champions")]),
    country("jamaica", "Jamaica", [planned("jamaica-premier-league", "Jamaica Premier League")]),
    country("dominican-republic", "República Dominicana", [
      planned("dominican-republic-liga", "Liga Dominicana de Fútbol"),
      planned("dominican-republic-copa-liga", "Copa de la Liga Dominicana de Fútbol")
    ]),
    country("suriname", "Suriname", [planned("suriname-major-league", "Suriname Major League")]),
    country("trinidad-and-tobago", "Trinidad e Tobago", [planned("trinidad-ttpfl", "TT Premier Football League")])
  ]) }),
  Object.freeze({ id: "south-america", name: "América do Sul", countries: Object.freeze([
    country("argentina", "Argentina", [available("liga-profesional-argentina-2027", "Liga Profesional Argentina"), Object.freeze({ ...available("copa-argentina-2027", "Copa Argentina"), careerSelectable: false })]),
    country("bolivia", "Bolívia", [available("division-profesional-bolivia-2027", "División Profesional"), Object.freeze({ ...available("copa-division-profesional-bolivia-2027", "Copa División Profesional"), careerSelectable: false })]),
    country("brazil", "Brasil", [
      ...brazilianStateChampionships.map(item => item.id === "brasiliense-2027" || item.id === "alagoano-2027" || item.id === "acreano-2027" || item.id === "amazonense-2027" || item.id === "baiano-2027" || item.id === "carioca-2027" || item.id === "paulista-a1-2027" || item.id === "amapaense-2027" || item.id === "capixaba-2027" || item.id === "catarinense-2027" || item.id === "cearense-2027" || item.id === "gaucho-2027" || item.id === "goiano-2027" || item.id === "maranhense-2027" || item.id === "mato-grossense-2027" || item.id === "mineiro-2027" || item.id === "paraibano-2027" || item.id === "paranaense-2027" || item.id === "paraense-2027" || item.id === "pernambucano-2027" || item.id === "piauiense-2027" || item.id === "potiguar-2027" || item.id === "rondoniense-2027" || item.id === "roraimense-2027" || item.id === "sergipano-2027" || item.id === "sul-mato-grossense-2027" || item.id === "tocantinense-2027"
        ? available(item.id, item.name)
        : planned(item.id, item.name)),
      available("brasileirao-serie-a-2027", "Brasileirão Série A 2027"),
      available("brasileirao-serie-b-2027", "Brasileirão Série B 2027"),
      available("brasileirao-serie-c-2027", "Brasileirão Série C 2027"),
      available("brasileirao-serie-d-2027", "Brasileirão Série D 2027"),
      available("copa-do-brasil-2027", "Copa do Brasil 2027"),
      available("copa-do-nordeste-2027", "Copa do Nordeste 2027"),
      available("copa-norte-2027", "Copa Norte 2027"),
      available("copa-centro-oeste-2027", "Copa Centro-Oeste 2027"),
      available("copa-verde-2027", "Copa Verde 2027 — decisão geral"),
    ]),
    country("chile", "Chile", [available("chile-primera-2027", "Liga de Primera Chile 2027"), available("copa-chile-2027", "Copa Chile 2027"), available("copa-de-la-liga-chile-2027", "Copa de la Liga Chile 2027")]),
    country("colombia", "Colômbia", [available("liga-betplay-colombia-2027", "Liga BetPlay 2027"), available("copa-betplay-colombia-2027", "Copa BetPlay 2027")]),
    country("ecuador", "Equador", [available("liga-pro-ecuador-2027", "LigaPro Serie A 2027"), available("copa-ecuador-2027", "Copa Ecuador 2027"), available("copa-intermedia-ecuador-2027", "Copa Intermedia 2027")]),
    country("paraguay", "Paraguai", [available("paraguay-primera-2027", "Copa de Primera 2027"), available("copa-paraguay-2027", "Copa Paraguay 2027")]),
    country("peru", "Peru", [available("peru-liga-1-2027", "Liga 1 2027")]),
    country("uruguay", "Uruguai", [available("uruguay-primera-2027", "Primera División 2027"), available("copa-auf-uruguay-2027", "Copa AUF Uruguay 2027")]),
    country("venezuela", "Venezuela", [available("venezuela-liga-futve-2027", "Liga FUTVE 2027")])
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
      available("germany-bundesliga-2026-27", "Bundesliga 2026/27"),
      available("germany-2-bundesliga-2026-27", "2. Bundesliga 2026/27"),
      available("germany-3-liga-2026-27", "3. Liga 2026/27"),
      available("germany-dfb-pokal-2026-27", "DFB-Pokal 2026/27")
    ]),
    country("belgium", "Bélgica", [available("belgium-jupiler-pro-league-2026-27", "Jupiler Pro League 2026/27"), available("belgium-croky-cup-2026-27", "Croky Cup 2026/27")]),
    country("scotland", "Escócia", [planned("scotland-premiership", "Premiership")]),
    country("spain", "Espanha", [
      available("spain-laliga-2026-27", "LaLiga 2026/27"),
      available("spain-segunda-2026-27", "Segunda División 2026/27"),
      available("spain-primera-federacion-2026-27", "Primera Federación 2026/27"),
      available("spain-copa-del-rey-2026-27", "Copa del Rey 2026/27"),
      available("spain-supercopa-2026-27", "Supercopa de España 2026/27")
    ]),
    country("france", "França", [
      available("france-ligue-1-2026-27", "Ligue 1 2026/27"),
      available("france-ligue-2-2026-27", "Ligue 2 2026/27"),
      available("france-ligue-3-2026-27", "Ligue 3 2026/27"),
      available("france-coupe-de-france-2026-27", "Coupe de France 2026/27")
    ]),
    country("netherlands", "Países Baixos", [
      available("netherlands-eredivisie-2026-27", "Eredivisie 2026/27"),
      available("netherlands-eerste-divisie-2026-27", "Eerste Divisie 2026/27"),
      available("netherlands-knvb-beker-2026-27", "KNVB Beker 2026/27")
    ]),
    country("england", "Inglaterra", [
      available("england-premier-league-2026-27", "Premier League 2026/27"),
      available("england-championship-2026-27", "EFL Championship 2026/27"),
      available("england-league-one-2026-27", "EFL League One 2026/27"),
      available("england-league-two-2026-27", "EFL League Two 2026/27"),
      available("england-fa-cup-2026-27", "Emirates FA Cup 2026/27"),
      available("england-efl-cup-2026-27", "Carabao Cup 2026/27")
    ]),
    country("italy", "Itália", [
      available("italy-serie-a-2026-27", "Serie A 2026/27"),
      available("italy-serie-b-2026-27", "Serie B 2026/27"),
      available("italy-serie-c-2026-27", "Serie C 2026/27"),
      available("italy-coppa-italia-2026-27", "Coppa Italia 2026/27"),
      available("italy-supercoppa-2026-27", "Supercoppa Italiana 2026/27")
    ]),
    country("portugal", "Portugal", [
      available("portugal-liga-1-2026-27", "Primeira Liga"),
      available("portugal-liga-2-2026-27", "Liga Portugal 2"),
      available("portugal-taca-de-portugal-2026-27", "Taça de Portugal")
    ]),
    country("azerbaijan", "Azerbaijão", [available("azerbaijan-premier-league-2026-27", "Misli Premyer Liqası 2026/27"), available("azerbaijan-cup-2026-27", "Azərbaycan Kuboku 2026/27")]),
    country("austria", "Áustria", [available("austria-bundesliga-2026-27", "ADMIRAL Bundesliga 2026/27"), available("austria-oefb-cup-2026-27", "Copa da Áustria 2026/27")]),
    country("andorra", "Andorra", [available("andorra-primera-divisio-2026-27", "Primera Divisió 2026/27"), available("andorra-copa-constitucio-2027", "Copa Constitució 2027")]),
    country("albania", "Albânia", [available("albania-superiore-2026-27", "Abissnet Superiore 2026/27"), available("albania-cup-2026-27", "Kupa e Shqipërisë 2026/27")]),
    country("greece", "Grécia", [available("greece-super-league-2026-27", "Super League Greece 2026/27"), available("greece-cup-2026-27", "Copa da Grécia 2026/27")]),
    country("russia", "Rússia", [planned("russia-premier-league", "Russian Premier League")]),
    country("turkey", "Turquia", [available("turkey-super-lig-2026-27", "Trendyol Süper Lig 2026/27"), available("turkey-cup-2026-27", "Copa da Turquia 2026/27")]),
    country("armenia", "Armênia", [available("armenia-premier-league-2026-27", "IDBank Armenian Premier League 2026/27"), available("armenia-cup-2026-27", "Copa da Armênia 2026/27")]),
    country("belarus", "Belarus", [available("belarus-premier-league-2027", "Vysshaya Liga 2027"), available("belarus-cup-2027-28", "Copa do Belarus 2027/28")]),
    country("bosnia-and-herzegovina", "Bósnia e Herzegovina", [available("bosnia-premier-league-2026-27", "Premijer Liga BiH 2026/27"), available("bosnia-cup-2026-27", "Copa da Bósnia 2026/27")]),
    country("bulgaria", "Bulgária", [available("bulgaria-first-league-2026-27", "Parva Liga 2026/27"), available("bulgaria-cup-2026-27", "Copa da Bulgária 2026/27")]),
    country("kazakhstan", "Cazaquistão", [available("kazakhstan-premier-league-2027", "Kazakhstan Premier League 2027"), available("kazakhstan-cup-2027", "Copa do Cazaquistão 2027")])
  ]) }),
  Object.freeze({ id: "oceania", name: "Oceania", countries: Object.freeze([
    country("australia", "Austrália", [planned("australia-a-league", "A-League Men")]),
    country("american-samoa", "Samoa Americana", [planned("american-samoa-ffas-senior-league", "FFAS Senior League")]),
    country("cook-islands", "Ilhas Cook", [planned("cook-islands-round-cup", "Cook Islands Round Cup")]),
    country("fiji", "Fiji", [planned("fiji-premier-league", "Fiji Premier League")]),
    country("new-caledonia", "Nova Caledônia", [planned("new-caledonia-super-ligue", "Super Ligue")]),
    country("new-zealand", "Nova Zelândia", [planned("new-zealand-national-league", "National League")]),
    country("papua-new-guinea", "Papua-Nova Guiné", [planned("papua-new-guinea-premier-soccer-league", "Premier Soccer League")]),
    country("samoa", "Samoa", [planned("samoa-premier-league", "Samoa Premier League")]),
    country("solomon-islands", "Ilhas Salomão", [planned("solomon-islands-s-league", "S-League")]),
    country("tahiti", "Taiti", [planned("tahiti-ligue-1", "Ligue 1")]),
    country("tonga", "Tonga", [planned("tonga-major-league", "Tonga Major League")]),
    country("vanuatu", "Vanuatu", [planned("vanuatu-premier-league", "Vanuatu Premier League")])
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
