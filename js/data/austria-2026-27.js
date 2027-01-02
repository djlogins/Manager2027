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
{id:"at-wsg-tirol",name:"WSG Tirol",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://cdn.bundesliga.at/website_content/2024-10-01/wsg_TIROL.jpg"},
{id:"at-lask",name:"LASK",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-25/LASK_neu.jpg"},
{id:"at-lustenau",name:"SC Austria Lustenau",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://cdn.bundesliga.at/website_content/2024-10-02/WAPPEN_RGB_ALU_neu.jpg"},
{id:"at-hartberg",name:"TSV Egger Glas Hartberg",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:official+"2024-09-26/Logo-HTB.jpg"},
{id:"at-altach",name:"SCR Altach",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://cdn.bundesliga.at/website_content/2025-06-16/SCRA-Logo_2025_RGB.jpg"},
{id:"at-gak",name:"GAK 1902",country:"Áustria",countryId:"austria",competitionIds:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],crestSource:"https://cdn.bundesliga.at/website_content/2025-06-25/GAK1902-Logo.jpg"}
]);
export const austriaSecondLeagueCupClubs2026_27 = Object.freeze([
["at-blau-weiss-linz","FC Blau-Weiß Linz","https://cdn.bundesliga.at/website_content/2024-10-01/logo_blauweiss_linz-LARGE.jpg"],
["at-admira","Admira Wacker","https://cdn.bundesliga.at/website_content/2026-06-12/ADM.jpg"],
["at-fac","FAC Wien","https://cdn.bundesliga.at/website_content/2025-06-27/LOGO_FAC_2018%20%282%29.jpg"],
["at-skn-st-poelten","SKN St. Pölten","https://cdn.bundesliga.at/website_content/2024-10-02/skn_logo_cmyk%20%282%29.jpg"],
["at-wacker-innsbruck","FC Wacker Innsbruck","https://cdn.bundesliga.at/website_content/2026-06-25/FCW_Wappen.jpg"],
["at-amstetten","SKU Ertl Glas Amstetten","https://cdn.bundesliga.at/website_content/2024-10-02/sku_blau_wei%C3%9Ferhintergrund-Ertl-org.jpg"],
["at-kapfenberg","KSV 1919","https://cdn.bundesliga.at/website_content/2024-10-02/ksv_4c.jpg"],
["at-first-vienna","First Vienna Football-Club 1894","https://cdn.bundesliga.at/website_content/2024-10-02/First_Vienna_FC_1894_CMYK.jpg"],
["at-voitsberg","ASK Voitsberg","https://cdn.bundesliga.at/website_content/2026-06-25/ASK%20Voitsberg_Logo%20schwarz_mHG.jpg"],
["at-austria-salzburg","SV Austria Salzburg","https://cdn.bundesliga.at/website_content/2025-06-27/SV-Austria-Salzburg_Wappen%5B41889%5D.jpg"],
["at-hertha-wels","FC HOGO Hertha Wels","https://cdn.bundesliga.at/website_content/2025-06-27/LOGO%20FC%20Hertha%20Wels%20%281%29-2.jpg"],
["at-sw-bregenz","SC Schwarz Weiß Bregenz","https://cdn.bundesliga.at/website_content/2024-10-02/Logo_SW_Bregenz-frei.jpg"]
].map(([id,name,crestSource])=>({id,name,country:"Áustria",countryId:"austria",competitionIds:["austria-oefb-cup-2026-27"],crestSource})));
