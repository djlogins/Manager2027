// Participantes da Jupiler Pro League 2026/27 e da adaptação da Croky Cup.
// A elite tem 18 clubes; os escudos apontam para arquivos SVG individuais dos clubes.
const belgianClubs = [
  ["be-cercle-brugge","Cercle Brugge","https://crests.football-data.org/741.svg"],
  ["be-club-brugge","Club Brugge","https://crests.football-data.org/569.svg"],
  ["be-kaagent","KAA Gent","https://crests.football-data.org/393.svg"],
  ["be-genk","KRC Genk","https://crests.football-data.org/398.svg"],
  ["be-kortrijk","KV Kortrijk","https://crests.football-data.org/236.svg"],
  ["be-mechelen","KV Mechelen","https://crests.football-data.org/233.svg"],
  ["be-westerlo","KVC Westerlo","https://crests.football-data.org/237.svg"],
  ["be-lommel","Lommel SK","https://assets.footylogos.com/previews/lommel-sk-logo-footylogos-1200.webp"],
  ["be-oh-leuven","OH Leuven","https://crests.football-data.org/240.svg"],
  ["be-raal-la-louviere","RAAL La Louvière","https://r2.thesportsdb.com/images/media/team/badge/xs8c7n1718272881.png"],
  ["be-antwerp","Royal Antwerp FC","https://crests.football-data.org/230.svg"],
  ["be-union-sg","Royale Union Saint-Gilloise","https://crests.football-data.org/733.svg"],
  ["be-anderlecht","RSC Anderlecht","https://crests.football-data.org/229.svg"],
  ["be-beveren","SK Beveren","https://images.vrt.be/width1280hx/sporza/soccer/team/default/118772.png?updated=1741366804000"],
  ["be-charleroi","Sporting Charleroi","https://crests.football-data.org/231.svg"],
  ["be-standard-liege","Standard de Liège","https://crests.football-data.org/232.svg"],
  ["be-stvv","STVV","https://crests.football-data.org/238.svg"],
  ["be-zulte-waregem","SV Zulte Waregem","https://crests.football-data.org/239.svg"]
].map(([id,name,crestSource])=>Object.freeze({
  id,name,country:"Bélgica",countryId:"belgium",competitionIds:Object.freeze(["belgium-jupiler-pro-league-2026-27","belgium-croky-cup-2026-27"]),crestSource
}));

const belgiumCupOnlyClubs = [
  ["be-beerschot","K. Beerschot VA"],
  ["be-dender","FCV Dender EH"],
  ["be-eupen","KAS Eupen"],
  ["be-francs-borains","Royal Francs Borains"],
  ["be-hasselt","Sporting Hasselt"],
  ["be-lokeren","KSC Lokeren"],
  ["be-patro-eisden","Patro Eisden Maasmechelen"],
  ["be-rfc-liege","RFC Liège"],
  ["be-seraing","RFC Seraing"],
  ["be-virton","Royal Excelsior Virton"],
  ["be-mons","Renaissance Mons"],
  ["be-heist","KSK Heist"],
  ["be-nijlen","KFC Nijlen"],
  ["be-union-rochefortoise","Union Rochefortoise"],
  ["be-habay-la-neuve","R.S.C. Habay-la-Neuve"]
].map(([id,name])=>Object.freeze({id,name,country:"Bélgica",countryId:"belgium",competitionIds:Object.freeze(["belgium-croky-cup-2026-27"])}));

export const belgiumJupilerProLeagueClubs2026_27 = Object.freeze(belgianClubs);
export const belgiumCrokyCupOnlyClubs2026_27 = Object.freeze(belgiumCupOnlyClubs);
export const belgiumCrokyCupClubs2026_27 = Object.freeze([...belgianClubs,...belgiumCupOnlyClubs]);
