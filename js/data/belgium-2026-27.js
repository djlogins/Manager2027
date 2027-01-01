// Participantes da Jupiler Pro League 2026/27 e da adaptação da Croky Cup.
// A elite tem 18 clubes; os escudos apontam para arquivos SVG individuais dos clubes.
const belgianClubs = [
  ["be-cercle-brugge","Cercle Brugge","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Cercle_Brugge_KSV.svg"],
  ["be-club-brugge","Club Brugge","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Club_Brugge.svg"],
  ["be-kaagent","KAA Gent","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KAA_Gent.svg"],
  ["be-genk","KRC Genk","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KRC_Genk.svg"],
  ["be-kortrijk","KV Kortrijk","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KV_Kortrijk.svg"],
  ["be-mechelen","KV Mechelen","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KV_Mechelen.svg"],
  ["be-westerlo","KVC Westerlo","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KVC_Westerlo.svg"],
  ["be-lommel","Lommel SK","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Lommel_SK.svg"],
  ["be-oh-leuven","OH Leuven","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Oud-Heverlee_Leuven.svg"],
  ["be-raal-la-louviere","RAAL La Louvière","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/RAAL_La_Louvière.svg"],
  ["be-antwerp","Royal Antwerp FC","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Royal_Antwerp_FC.svg"],
  ["be-union-sg","Royale Union Saint-Gilloise","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Union_Saint-Gilloise.svg"],
  ["be-anderlecht","RSC Anderlecht","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/RSC_Anderlecht.svg"],
  ["be-beveren","SK Beveren","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/S.K._Beveren.svg"],
  ["be-charleroi","Sporting Charleroi","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Royal_Charleroi_S.C..svg"],
  ["be-standard-liege","Standard de Liège","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Standard_Liège.svg"],
  ["be-stvv","STVV","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Sint-Truidense_VV.svg"],
  ["be-zulte-waregem","SV Zulte Waregem","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Zulte_Waregem.svg"]
].map(([id,name,crestSource])=>Object.freeze({
  id,name,country:"Bélgica",countryId:"belgium",competitionIds:Object.freeze(["belgium-jupiler-pro-league-2026-27","belgium-croky-cup-2026-27"]),crestSource
}));

const belgiumCupOnlyClubs = [
  ["be-beerschot","K. Beerschot VA","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Beerschot.svg"],
  ["be-dender","FCV Dender EH","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/FCV_Dender_EH.svg"],
  ["be-eupen","KAS Eupen","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KAS_Eupen.svg"],
  ["be-francs-borains","Royal Francs Borains","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Royal_Francs_Borains.svg"],
  ["be-hasselt","Sporting Hasselt","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Sporting_Hasselt.svg"],
  ["be-lokeren","KSC Lokeren","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/KSC_Lokeren-Temse.svg"],
  ["be-patro-eisden","Patro Eisden Maasmechelen","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Patro_Eisden_Maasmechelen.svg"],
  ["be-rfc-liege","RFC Liège","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/RFC_Liège.svg"],
  ["be-seraing","RFC Seraing","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/RFC_Seraing.svg"],
  ["be-virton","Royal Excelsior Virton","https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/Royal_Excelsior_Virton.svg"],
  ["be-mons","Renaissance Mons","https://fanshop.raecmons44.be/cdn/shop/files/Mons-logo.png?v=1768412580"],
  ["be-heist","KSK Heist","https://primary.jwwb.nl/public/u/p/j/temp-bpazrmsmlmyifrylaudz/k-sk_-heist-transparant-high.png?enable=upscale&enable-io=true&fit=bounds&width=1200"],
  ["be-nijlen","KFC Nijlen","https://www.voetbalinbelgie.be/images/club_logo_van_voetbalvereniging_nijlen-kfc_uit_nijlen.png"],
  ["be-union-rochefortoise","Union Rochefortoise","https://d1e67q5w736kt2.cloudfront.net/belgique/clubs/union-rochefortoise.jpg"],
  ["be-habay-la-neuve","R.S.C. Habay-la-Neuve","https://rschabay.be/wp-content/uploads/2025/01/Logo-Habay-700x1024.png"]
].map(([id,name,crestSource])=>Object.freeze({id,name,country:"Bélgica",countryId:"belgium",competitionIds:Object.freeze(["belgium-croky-cup-2026-27"]),crestSource}));

export const belgiumJupilerProLeagueClubs2026_27 = Object.freeze(belgianClubs);
export const belgiumCrokyCupOnlyClubs2026_27 = Object.freeze(belgiumCupOnlyClubs);
export const belgiumCrokyCupClubs2026_27 = Object.freeze([...belgianClubs,...belgiumCupOnlyClubs]);
