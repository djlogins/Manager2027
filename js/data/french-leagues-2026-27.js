// Participantes masculinos oficiais da França na temporada 2026/27.
const club = (id,name,competitionId) => Object.freeze({id,name,country:"França",countryId:"france",competitionIds:Object.freeze([competitionId,"france-coupe-de-france-2026-27"])});
export const frenchLigue1Clubs2026_27 = Object.freeze([
  club("fr-psg","Paris Saint-Germain","france-ligue-1-2026-27"),
  club("fr-marseille","Olympique de Marseille","france-ligue-1-2026-27"),
  club("fr-paris-fc","Paris FC","france-ligue-1-2026-27"),
  club("fr-lyon","Olympique Lyonnais","france-ligue-1-2026-27"),
  club("fr-monaco","AS Monaco","france-ligue-1-2026-27"),
  club("fr-rennes","Stade Rennais FC","france-ligue-1-2026-27"),
  club("fr-lille","LOSC Lille","france-ligue-1-2026-27"),
  club("fr-lorient","FC Lorient","france-ligue-1-2026-27"),
  club("fr-brest","Stade Brestois 29","france-ligue-1-2026-27"),
  club("fr-lens","RC Lens","france-ligue-1-2026-27"),
  club("fr-nice","OGC Nice","france-ligue-1-2026-27"),
  club("fr-toulouse","Toulouse FC","france-ligue-1-2026-27"),
  club("fr-le-mans","Le Mans FC","france-ligue-1-2026-27"),
  club("fr-troyes","ESTAC Troyes","france-ligue-1-2026-27"),
  club("fr-strasbourg","RC Strasbourg Alsace","france-ligue-1-2026-27"),
  club("fr-auxerre","AJ Auxerre","france-ligue-1-2026-27"),
  club("fr-angers","Angers SCO","france-ligue-1-2026-27"),
  club("fr-le-havre","Le Havre AC","france-ligue-1-2026-27")
]);
export const frenchLigue2Clubs2026_27 = Object.freeze([
  club("fr-annecy","FC Annecy","france-ligue-2-2026-27"),
  club("fr-boulogne","US Boulogne CO","france-ligue-2-2026-27"),
  club("fr-clermont","Clermont Foot 63","france-ligue-2-2026-27"),
  club("fr-dijon","Dijon FCO","france-ligue-2-2026-27"),
  club("fr-dunkerque","USL Dunkerque","france-ligue-2-2026-27"),
  club("fr-guingamp","EA Guingamp","france-ligue-2-2026-27"),
  club("fr-grenoble","Grenoble Foot 38","france-ligue-2-2026-27"),
  club("fr-laval","Stade Lavallois","france-ligue-2-2026-27"),
  club("fr-metz","FC Metz","france-ligue-2-2026-27"),
  club("fr-montpellier","Montpellier HSC","france-ligue-2-2026-27"),
  club("fr-nancy","AS Nancy-Lorraine","france-ligue-2-2026-27"),
  club("fr-nantes","FC Nantes","france-ligue-2-2026-27"),
  club("fr-pau","Pau FC","france-ligue-2-2026-27"),
  club("fr-red-star","Red Star FC","france-ligue-2-2026-27"),
  club("fr-reims","Stade de Reims","france-ligue-2-2026-27"),
  club("fr-rodez","Rodez AF","france-ligue-2-2026-27"),
  club("fr-saint-etienne","AS Saint-Étienne","france-ligue-2-2026-27"),
  club("fr-sochaux","FC Sochaux-Montbéliard","france-ligue-2-2026-27")
]);
export const frenchLigue3Clubs2026_27 = Object.freeze([
  club("fr-amiens","Amiens SC","france-ligue-3-2026-27"),
  club("fr-aubagne","SC Aubagne Air Bel","france-ligue-3-2026-27"),
  club("fr-bastia","SC Bastia","france-ligue-3-2026-27"),
  club("fr-bourg-peronnas","Football Bourg-en-Bresse Péronnas 01","france-ligue-3-2026-27"),
  club("fr-caen","SM Caen","france-ligue-3-2026-27"),
  club("fr-cannes","AS Cannes","france-ligue-3-2026-27"),
  club("fr-concarneau","US Concarneau","france-ligue-3-2026-27"),
  club("fr-fleury","FC Fleury 91","france-ligue-3-2026-27"),
  club("fr-la-roche","VFC La Roche-sur-Yon","france-ligue-3-2026-27"),
  club("fr-le-puy","Le Puy-en-Velay FC","france-ligue-3-2026-27"),
  club("fr-orleans","US Orléans LF","france-ligue-3-2026-27"),
  club("fr-paris-13","Paris 13 Atletico","france-ligue-3-2026-27"),
  club("fr-quevilly","Quevilly Rouen Métropole","france-ligue-3-2026-27"),
  club("fr-rouen","FC Rouen 1899","france-ligue-3-2026-27"),
  club("fr-thionville","US Thionville Lusitanos","france-ligue-3-2026-27"),
  club("fr-valenciennes","Valenciennes FC","france-ligue-3-2026-27"),
  club("fr-versailles","FC Versailles","france-ligue-3-2026-27"),
  club("fr-villefranche","FC Villefranche-Beaujolais","france-ligue-3-2026-27")
]);
export const frenchLeagueClubs2026_27 = Object.freeze([...frenchLigue1Clubs2026_27,...frenchLigue2Clubs2026_27,...frenchLigue3Clubs2026_27]);
export const frenchLeagues2026_27 = Object.freeze([
  {id:"france-ligue-1-2026-27",countryId:"france",country:"França",name:"Ligue 1 2026/27",shortName:"Ligue 1",season:2027,startDate:"2026-08-21",endDate:"2027-05-29",participantCount:18,relegationPlaces:2,calendarType:"split-year",gameCalendar:{roundIntervals:[...Array(15).fill(7),21,...Array(17).fill(7)],minRestDays:3}},
  {id:"france-ligue-2-2026-27",countryId:"france",country:"França",name:"Ligue 2 2026/27",shortName:"Ligue 2",season:2027,startDate:"2026-08-08",endDate:"2027-05-22",participantCount:18,relegationPlaces:2,calendarType:"split-year",gameCalendar:{roundIntervals:[...Array(14).fill(7),21,...Array(18).fill(7)],minRestDays:3}},
  {id:"france-ligue-3-2026-27",countryId:"france",country:"França",name:"Ligue 3 2026/27",shortName:"Ligue 3",season:2027,startDate:"2026-08-07",endDate:"2027-05-21",participantCount:18,relegationPlaces:0,calendarType:"split-year",gameCalendar:{roundIntervals:[...Array(14).fill(7),35,...Array(18).fill(7)],minRestDays:3}}
]);
export const frenchCupParticipantIds2026_27 = Object.freeze(frenchLeagueClubs2026_27.map(team=>team.id));
