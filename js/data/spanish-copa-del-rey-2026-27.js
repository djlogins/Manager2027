// Copa del Rey 2026/27 — participantes por categoria, conforme às bases RFEF e à lista publicada da edição.
// Clubes de divisões inferiores entram exclusivamente nesta copa; suas ligas não são ativadas.
const item=(id,name,tier,extra={})=>Object.freeze({id,name,country:"Espanha",countryId:"spain",tier,competitionIds:Object.freeze(["spain-copa-del-rey-2026-27"]),...extra});
export const spanishCopaDelRey2026_27=Object.freeze([
 // Primera División — 20
 item("barcelona","FC Barcelona","primera",{supercopa:true}),item("real-madrid","Real Madrid","primera",{supercopa:true}),item("villarreal","Villarreal CF","primera"),
 item("atletico-madrid","Atlético de Madrid","primera",{supercopa:true}),item("real-betis","Real Betis","primera"),item("celta-vigo","RC Celta de Vigo","primera"),
 item("getafe","Getafe CF","primera"),item("rayo-vallecano","Rayo Vallecano","primera"),item("valencia","Valencia CF","primera"),
 item("real-sociedad","Real Sociedad","primera",{supercopa:true}),item("espanyol","RCD Espanyol","primera"),item("athletic-club","Athletic Club","primera"),
 item("sevilla","Sevilla FC","primera"),item("alaves","Deportivo Alavés","primera"),item("elche","Elche CF","primera"),
 item("levante","Levante UD","primera"),item("osasuna","CA Osasuna","primera"),item("cup-mallorca","RCD Mallorca","primera"),
 item("cup-girona","Girona FC","primera"),item("cup-real-oviedo","Real Oviedo","primera"),
 // Segunda División — 21
 item("racing-santander","Racing de Santander","segunda"),item("deportivo-la-coruna","RC Deportivo","segunda"),item("sp2-almeria","UD Almería","segunda"),
 item("malaga","Málaga CF","segunda"),item("sp2-las-palmas","UD Las Palmas","segunda"),item("sp2-castellon","CD Castellón","segunda"),
 item("sp2-burgos","Burgos CF","segunda"),item("sp2-eibar","SD Eibar","segunda"),item("sp2-cordoba","Córdoba CF","segunda"),
 item("sp2-sporting-gijon","Real Sporting de Gijón","segunda"),item("sp2-ceuta","AD Ceuta FC","segunda"),item("sp2-albacete","Albacete Balompié","segunda"),
 item("sp2-andorra","FC Andorra","segunda"),item("sp2-granada","Granada CF","segunda"),item("sp2-leganes","CD Leganés","segunda"),
 item("sp2-valladolid","Real Valladolid","segunda"),item("sp2-cadiz","Cádiz CF","segunda"),item("sp3-mirandes","CD Mirandés","segunda"),
 item("sp3-huesca","SD Huesca","segunda"),item("sp3-cultural-leonesa","Cultural y Deportiva Leonesa","segunda"),item("sp3-real-zaragoza","Real Zaragoza","segunda"),
 // Primera Federación — 11
 item("cup-tenerife","CD Tenerife","primera-federacion"),item("sp3-zamora","Zamora CF","primera-federacion"),
 item("sp3-ponferradina","SD Ponferradina","primera-federacion"),item("sp3-pontevedra","Pontevedra CF","primera-federacion"),
 item("sp3-barakaldo","Barakaldo CF","primera-federacion"),item("sp3-unionista","Unionistas de Salamanca CF","primera-federacion"),
 item("sp2-eldense","CD Eldense","primera-federacion"),item("sp2-sabadell","CE Sabadell FC","primera-federacion"),
 item("sp3-europa","CE Europa","primera-federacion"),item("sp3-cartagena","FC Cartagena","primera-federacion"),
 item("sp3-antequera","Antequera CF","primera-federacion"),
 // Segunda Federación — 25
 item("sp3-ourense","UD Ourense","segunda-federacion"),item("cup-numancia","CD Numancia","segunda-federacion"),
 item("cup-coruxo","Coruxo FC","segunda-federacion"),item("cup-gimnastica-segoviana","Gimnástica Segoviana CF","segunda-federacion"),
 item("cup-real-avila","Real Ávila CF","segunda-federacion"),item("sp3-real-union","Real Unión Club","segunda-federacion"),
 item("sp3-ud-logrones","UD Logroñés","segunda-federacion"),item("cup-utebo","Utebo FC","segunda-federacion"),
 item("cup-tudelano","CD Tudelano","segunda-federacion"),item("cup-amorebieta","SD Amorebieta","segunda-federacion"),
 item("sp3-sant-andreu","UE Sant Andreu","segunda-federacion"),item("cup-atletico-baleares","CD Atlético Baleares","segunda-federacion"),
 item("cup-poblense","UD Poblense","segunda-federacion"),item("cup-reus-fc-reddis","Reus FC Reddis","segunda-federacion"),
 item("cup-alcoyano","CD Alcoyano","segunda-federacion"),item("sp3-extremadura","CD Extremadura","segunda-federacion"),
 item("cup-deportiva-minera","Deportiva Minera","segunda-federacion"),item("sp3-aguilas","Águilas FC","segunda-federacion"),
 item("cup-xerez","Xerez CD","segunda-federacion"),item("sp3-real-jaen","Real Jaén CF","segunda-federacion"),
 item("sp3-rayo-majadahonda","CF Rayo Majadahonda","segunda-federacion"),item("cup-san-se","UD San Sebastián de los Reyes","segunda-federacion"),
 item("cup-conquense","UB Conquense","segunda-federacion"),item("sp3-coria","CD Coria","segunda-federacion"),
 item("cup-rsd-alcala","RSD Alcalá","segunda-federacion"),
 // Tercera Federación — 25
 item("cup-arosa","Arosa SC","tercera-federacion"),item("cup-llanera","UD Llanera","tercera-federacion"),
 item("cup-covadonga","CD Covadonga","tercera-federacion"),item("cup-gimnastica-torrelavega","RS Gimnástica de Torrelavega","tercera-federacion"),
 item("cup-laredo","CD Laredo","tercera-federacion"),item("cup-portugalete","Club Portugalete","tercera-federacion"),
 item("cup-manresa","CE Manresa","tercera-federacion"),item("cup-castellonense","UD Castellonense","tercera-federacion"),
 item("cup-trival-valderas","CF Trival Valderas Alcorcón","tercera-federacion"),item("cup-atletico-tordesillas","Atlético Tordesillas","tercera-federacion"),
 item("cup-guijuelo","CD Guijuelo","tercera-federacion"),item("cup-mijas-las-lagunas","CP Mijas-Las Lagunas","tercera-federacion"),
 item("cup-ciudad-de-lucena","CD Ciudad de Lucena","tercera-federacion"),item("cup-manacor","CD Manacor","tercera-federacion"),
 item("cup-atletico-paso","CD Atlético Paso","tercera-federacion"),item("cup-cieza","CD Cieza","tercera-federacion"),
 item("cup-don-benito","CD Don Benito","tercera-federacion"),item("cup-badajoz","CD Badajoz","tercera-federacion"),
 item("cup-pena-sport","Peña Sport FC","tercera-federacion"),item("cup-pamplona","CD Pamplona","tercera-federacion"),
 item("cup-varea","CD Varea","tercera-federacion"),item("cup-calamocha","CD Calamocha","tercera-federacion"),
 item("cup-cuarte","CD Cuarte","tercera-federacion"),item("cup-calvo-sotelo","Calvo Sotelo Puertollano","tercera-federacion"),
 item("cup-tarancon","CD Tarancón","tercera-federacion"),
 // Semifinalistas da Copa Federación — 4
 item("cup-salamanca-uds","Salamanca CF UDS","copa-federacion"),item("cup-sestao-river","Sestao River Club","copa-federacion"),
 item("cup-navalcarnero","CDA Navalcarnero","copa-federacion"),item("cup-recreativo-huelva","RC Recreativo de Huelva","copa-federacion"),
 // Vinte representantes territoriais — eliminatória prévia
 item("cup-alcazar","Sporting de Alcázar","territorial"),item("cup-anaitasuna","CD Anaitasuna","territorial"),
 item("cup-atletico-calatayud","Atlético Calatayud","territorial"),item("cup-atletico-melilla","Atlético Melilla CF","territorial"),
 item("cup-auriense","Auriense FC","territorial"),item("cup-baztan","CD Baztán","territorial"),
 item("cup-ceuta-6-junio","CD Ceuta 6 de Junio","territorial"),item("cup-san-jose","CD San José","territorial"),
 item("cup-guimar","Atlético Unión Güímar","territorial"),item("cup-hortaleza","AD Sporting Hortaleza","territorial"),
 item("cup-lebrijana","UD Lebrijana","territorial"),item("cup-maracena","UD Maracena","territorial"),
 item("cup-noja","SD Noja","territorial"),item("cup-pinatar","UD Pinatar","territorial"),
 item("cup-prat","AE Prat","territorial"),item("cup-ribadesella","Ribadesella CF","territorial"),
 item("cup-san-rafael","CD San Rafael","territorial"),item("cup-talayuela","CP Talayuela","territorial"),
 item("cup-tavernes","UE Tavernes de la Valldigna","territorial"),item("cup-tedeon","CD Tedeón","territorial")
]);
export const spanishCopaDelReyOnlyClubs2026_27=Object.freeze(spanishCopaDelRey2026_27.filter(club=>club.id.startsWith("cup-")));

export const spanishCopaDelReyReserveClubs2026_27=Object.freeze([
 item("cupreserve-bergantinos","Bergantiños FC","segunda-federacion"),
 item("cupreserve-atletico-astorga","Atlético Astorga","segunda-federacion"),
 item("cupreserve-compostela","SD Compostela","segunda-federacion"),
 item("cupreserve-gernika","SD Gernika Club","segunda-federacion"),
 item("cupreserve-basconia","CD Basconia","segunda-federacion"),
 item("cupreserve-eibar-b","Eibar B","segunda-federacion"),
 item("cupreserve-alaves-b","Deportivo Alavés B","segunda-federacion"),
 item("cupreserve-rayo-cantabria","Rayo Cantabria","segunda-federacion"),
 item("cupreserve-marino-luanco","Marino de Luanco","segunda-federacion")
]);

export function getSpanishCopaDelReyParticipants(){return spanishCopaDelRey2026_27.map(club=>({...club}));}
