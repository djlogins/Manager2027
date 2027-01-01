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
  ["be-beerschot","K. Beerschot VA","https://beerschot.be/images/logo-colored.png"],
  ["be-dender","FCV Dender EH","https://images.vrt.be/width1280hx/sporza/soccer/team/default/114755.png?updated=1757419204000"],
  ["be-eupen","KAS Eupen","https://www.ogol.com.br/img/logos/equipas/8927_imgbank_1687863341.png"],
  ["be-francs-borains","Royal Francs Borains","https://statics-maker.llt-services.com/prl/images/2023/06/21/xlarge/fd533b11-0291-4371-8be4-7d925c84cdb1.png"],
  ["be-hasselt","Sporting Hasselt","https://www.footylogos.com/downloads/logo/sporting-hasselt-logo-footylogos.png"],
  ["be-lokeren","KSC Lokeren","https://teams.spized.com/media/fb/e7/30/1671107077/K.S.C._Lokeren_Oost-Vlaanderen_logo.svg1523839613.png"],
  ["be-patro-eisden","Patro Eisden Maasmechelen","https://www.ogol.com.br/img/logos/equipas/22077_imgbank_1687861473.png"],
  ["be-rfc-liege","RFC Liège","https://r2.thesportsdb.com/images/media/team/badge/o4tofi1687871593.png"],
  ["be-seraing","RFC Seraing","https://assets.football-logos.cc/logos/belgium/1500x1500/seraing.a0a7a145.png"],
  ["be-virton","Royal Excelsior Virton","https://assets.football-logos.cc/logos/belgium/1500x1500/virton.431db7dd.png"],
  ["be-mons","Renaissance Mons","https://fanshop.raecmons44.be/cdn/shop/files/Mons-logo.png?v=1768412580"],
  ["be-heist","KSK Heist","https://primary.jwwb.nl/public/u/p/j/temp-bpazrmsmlmyifrylaudz/k-sk_-heist-transparant-high.png?enable=upscale&enable-io=true&fit=bounds&width=1200"],
  ["be-nijlen","KFC Nijlen","https://www.voetbalinbelgie.be/images/club_logo_van_voetbalvereniging_nijlen-kfc_uit_nijlen.png"],
  ["be-union-rochefortoise","Union Rochefortoise","https://d1e67q5w736kt2.cloudfront.net/belgique/clubs/union-rochefortoise.jpg"],
  ["be-habay-la-neuve","R.S.C. Habay-la-Neuve","https://rschabay.be/wp-content/uploads/2025/01/Logo-Habay-700x1024.png"]
].map(([id,name,crestSource])=>Object.freeze({id,name,country:"Bélgica",countryId:"belgium",competitionIds:Object.freeze(["belgium-croky-cup-2026-27"]),crestSource}));

export const belgiumJupilerProLeagueClubs2026_27 = Object.freeze(belgianClubs);
export const belgiumCrokyCupOnlyClubs2026_27 = Object.freeze(belgiumCupOnlyClubs);
export const belgiumCrokyCupClubs2026_27 = Object.freeze([...belgianClubs,...belgiumCupOnlyClubs]);
