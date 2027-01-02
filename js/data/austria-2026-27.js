// Clubes oficiais da Bundesliga e 2. Liga austríacas 2026/27.
// Escudos: CDN oficial da Bundesliga para a elite; fontes públicas dos clubes para a 2. Liga.
const official = "https://cdn.bundesliga.at/website_content/";
export const austriaBundesligaClubs2026_27 = Object.freeze([
{id:"at-salzburg",name:"FC Red Bull Salzburg",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2026-06-04/FCRBS_Logo_2026_RGB.jpg"},
{id:"at-sturm-graz",name:"SK Puntigamer Sturm Graz",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-25/STU_Logo_1c.jpg"},
{id:"at-austria-wien",name:"FK Austria Wien",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-10-01/FK_Austria_Wien_RGB.jpg"},
{id:"at-rapid-wien",name:"SK Rapid",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-25/skrw_4c_jpg.jpg"},
{id:"at-ried",name:"SV OBERBANK Ried 1912",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2025-06-16/SV-Oberbank-Ried_Vereinswappen_24-25_600dpi%20%281%29.jpg"},
{id:"at-wolfsberger",name:"RZ Pellets Wolfsberger AC",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-10-01/wac_wappen_4c_schwarz.jpg"},
{id:"at-wsg-tirol",name:"WSG Tirol",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://football-logos.cc/logos/austria/wsg-tirol.svg"},
{id:"at-lask",name:"LASK",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-25/LASK_neu.jpg"},
{id:"at-lustenau",name:"SC Austria Lustenau",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://football-logos.cc/logos/austria/austria-lustenau.svg"},
{id:"at-hartberg",name:"TSV Egger Glas Hartberg",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-26/Logo-HTB.jpg"},
{id:"at-altach",name:"SCR Altach",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://football-logos.cc/logos/austria/altach.svg"},
{id:"at-gak",name:"GAK 1902",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://football-logos.cc/logos/austria/grazer-ak.svg"}
]);
export const austriaSecondLeagueCupClubs2026_27 = Object.freeze([
["at-blau-weiss-linz","FC Blau-Weiß Linz","https://football-logos.cc/logos/austria/blau-weiss-linz.svg"],
["at-admira","Admira Wacker","https://football-logos.cc/logos/austria/admira.svg"],
["at-fac","FAC Wien","https://football-logos.cc/logos/austria/fac-wien.svg"],
["at-skn-st-poelten","SKN St. Pölten","https://football-logos.cc/logos/austria/st-poelten.svg"],
["at-wacker-innsbruck","FC Wacker Innsbruck","https://football-logos.cc/logos/austria/wacker-innsbruck.svg"],
["at-amstetten","SKU Ertl Glas Amstetten","https://football-logos.cc/logos/austria/amstetten.svg"],
["at-kapfenberg","KSV 1919","https://football-logos.cc/logos/austria/kapfenberg.svg"],
["at-first-vienna","First Vienna Football-Club 1894","https://football-logos.cc/logos/austria/first-vienna.svg"],
["at-voitsberg","ASK Voitsberg","https://football-logos.cc/logos/austria/voitsberg.svg"],
["at-austria-salzburg","SV Austria Salzburg","https://football-logos.cc/logos/austria/austria-salzburg.svg"],
["at-hertha-wels","FC HOGO Hertha Wels","https://football-logos.cc/logos/austria/hertha-wels.svg"],
["at-sw-bregenz","SC Schwarz Weiß Bregenz","https://football-logos.cc/logos/austria/sw-bregenz.svg"]
].map(([id,name,crestSource])=>({id,name,country:"Áustria",countryId:"austria",competitionIds:["austria-oefb-cup-2026-27"],crestSource})));
