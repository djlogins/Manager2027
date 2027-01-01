// Participantes profissionais dos Países Baixos na temporada 2026/27.
// Os quatro times Jong disputam a Eerste Divisie, mas não são elegíveis à promoção nem à KNVB Beker.
const BASE="https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/netherlands/";
const logo=file=>BASE+encodeURIComponent(file);
const FIRST="netherlands-eredivisie-2026-27",SECOND="netherlands-eerste-divisie-2026-27",CUP="netherlands-knvb-beker-2026-27";
const make=(id,name,division,file,{reserve=false}={})=>Object.freeze({
 id,name,country:"Países Baixos",countryId:"netherlands",
 competitionIds:Object.freeze(reserve?[division]:[division,CUP]),crestSource:logo(file),
 reserveTeam:reserve,promotionEligible:!reserve,cupEligible:!reserve
});
export const netherlandsEredivisieClubs2026_27=Object.freeze([
 make("ado-den-haag","ADO Den Haag",FIRST,"ADO_Den_Haag.svg"),
 make("ajax","AFC Ajax",FIRST,"Ajax.svg"),
 make("az-alkmaar","AZ Alkmaar",FIRST,"AZ_Alkmaar.svg"),
 make("excelsior-rotterdam","Excelsior Rotterdam",FIRST,"Excelsior_Rotterdam.svg"),
 make("fc-groningen","FC Groningen",FIRST,"FC_Groningen.svg"),
 make("fc-twente","FC Twente",FIRST,"Twente.svg"),
 make("fc-utrecht","FC Utrecht",FIRST,"FC_Utrecht.svg"),
 make("feyenoord","Feyenoord",FIRST,"Feyenoord.svg"),
 make("fortuna-sittard","Fortuna Sittard",FIRST,"Fortuna_Sittard.svg"),
 make("go-ahead-eagles","Go Ahead Eagles",FIRST,"Go_Ahead_Eagles.svg"),
 make("nec-nijmegen","N.E.C. Nijmegen",FIRST,"N.E.C._Nijmegen.svg"),
 make("pec-zwolle","PEC Zwolle",FIRST,"PEC_Zwolle.svg"),
 make("psv","PSV Eindhoven",FIRST,"PSV_Eindhoven.svg"),
 make("sc-cambuur","SC Cambuur",FIRST,"SC_Cambuur.svg"),
 make("sc-heerenveen","sc Heerenveen",FIRST,"sc_Heerenveen.svg"),
 make("sparta-rotterdam","Sparta Rotterdam",FIRST,"Sparta_Rotterdam.svg"),
 make("telstar","Telstar",FIRST,"Telstar.svg"),
 make("willem-ii","Willem II",FIRST,"Willem_II.svg")
]);
export const netherlandsEersteDivisieClubs2026_27=Object.freeze([
 make("almere-city","Almere City FC",SECOND,"Almere_City_FC.svg"),
 make("de-graafschap","De Graafschap",SECOND,"De_Graafschap.svg"),
 make("fc-den-bosch","FC Den Bosch",SECOND,"FC_Den_Bosch.svg"),
 make("fc-dordrecht","FC Dordrecht",SECOND,"FC_Dordrecht.svg"),
 make("fc-eindhoven","FC Eindhoven",SECOND,"FC_Eindhoven.svg"),
 make("fc-emmen","FC Emmen",SECOND,"FC_Emmen.svg"),
 make("fc-volendam","FC Volendam",SECOND,"Volendam.svg"),
 make("helmond-sport","Helmond Sport",SECOND,"Helmond_Sport.svg"),
 make("heracles-almelo","Heracles Almelo",SECOND,"Heracles_Almelo.svg"),
 make("jong-ajax","Jong Ajax",SECOND,"Ajax.svg",{reserve:true}),
 make("jong-az","Jong AZ",SECOND,"AZ_Alkmaar.svg",{reserve:true}),
 make("jong-fc-utrecht","Jong FC Utrecht",SECOND,"FC_Utrecht.svg",{reserve:true}),
 make("jong-psv","Jong PSV",SECOND,"PSV_Eindhoven.svg",{reserve:true}),
 make("mvv-maastricht","MVV Maastricht",SECOND,"MVV_Maastricht.svg"),
 make("nac-breda","NAC Breda",SECOND,"NAC_Breda.svg"),
 make("rkc-waalwijk","RKC Waalwijk",SECOND,"RKC_Waalwijk.svg"),
 make("roda-jc","Roda JC Kerkrade",SECOND,"Roda_JC_Kerkrade.svg"),
 make("top-oss","TOP Oss",SECOND,"TOP_Oss.svg"),
 make("vitesse","Vitesse",SECOND,"Vitesse.svg"),
 make("vvv-venlo","VVV-Venlo",SECOND,"VVV-Venlo.svg")
]);
export const netherlandsCupEligibleClubs2026_27=Object.freeze([
 ...netherlandsEredivisieClubs2026_27,
 ...netherlandsEersteDivisieClubs2026_27.filter(c=>c.cupEligible)
]);
export const netherlandsCupParticipantIds2026_27=Object.freeze(netherlandsCupEligibleClubs2026_27.map(c=>c.id));
