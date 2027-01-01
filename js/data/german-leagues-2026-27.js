// Participantes oficiais da 2. Bundesliga e 3. Liga — temporada 2026/27.
// Fontes: DFL/Bundesliga (2. Bundesliga) e DFB (3. Liga).
const germanClub = (id,name,competitionId) => Object.freeze({id,name,country:"Alemanha",countryId:"germany",competitionIds:Object.freeze([competitionId])});
export const germanSecondDivisionClubs2026_27 = Object.freeze([
  germanClub("de2-arminia-bielefeld","DSC Arminia Bielefeld","germany-2-bundesliga-2026-27"),
  germanClub("de2-vfl-bochum","VfL Bochum 1848","germany-2-bundesliga-2026-27"),
  germanClub("de2-eintracht-braunschweig","Eintracht Braunschweig","germany-2-bundesliga-2026-27"),
  germanClub("de2-energie-cottbus","FC Energie Cottbus","germany-2-bundesliga-2026-27"),
  germanClub("de2-darmstadt-98","SV Darmstadt 98","germany-2-bundesliga-2026-27"),
  germanClub("de2-dynamo-dresden","SG Dynamo Dresden","germany-2-bundesliga-2026-27"),
  germanClub("de2-greuther-furth","SpVgg Greuther Fürth","germany-2-bundesliga-2026-27"),
  germanClub("de2-hannover-96","Hannover 96","germany-2-bundesliga-2026-27"),
  germanClub("de2-heidenheim","1. FC Heidenheim 1846","germany-2-bundesliga-2026-27"),
  germanClub("de2-hertha-bsc","Hertha BSC","germany-2-bundesliga-2026-27"),
  germanClub("de2-kaiserslautern","1. FC Kaiserslautern","germany-2-bundesliga-2026-27"),
  germanClub("de2-karlsruher-sc","Karlsruher SC","germany-2-bundesliga-2026-27"),
  germanClub("de2-holstein-kiel","Holstein Kiel","germany-2-bundesliga-2026-27"),
  germanClub("de2-magdeburg","1. FC Magdeburg","germany-2-bundesliga-2026-27"),
  germanClub("de2-nurnberg","1. FC Nürnberg","germany-2-bundesliga-2026-27"),
  germanClub("de2-osnabruck","VfL Osnabrück","germany-2-bundesliga-2026-27"),
  germanClub("de2-st-pauli","FC St. Pauli","germany-2-bundesliga-2026-27"),
  germanClub("de2-wolfsburg","VfL Wolfsburg","germany-2-bundesliga-2026-27")
]);
export const germanThirdDivisionClubs2026_27 = Object.freeze([
  germanClub("de3-alemannia-aachen","Alemannia Aachen","germany-3-liga-2026-27"),
  germanClub("de3-msv-duisburg","MSV Duisburg","germany-3-liga-2026-27"),
  germanClub("de3-fortuna-dusseldorf","Fortuna Düsseldorf","germany-3-liga-2026-27"),
  germanClub("de3-rot-weiss-essen","Rot-Weiss Essen","germany-3-liga-2026-27"),
  germanClub("de3-sonnenhof-grossaspach","SG Sonnenhof Großaspach","germany-3-liga-2026-27"),
  germanClub("de3-tsv-havelse","TSV Havelse","germany-3-liga-2026-27"),
  germanClub("de3-hoffenheim-ii","TSG Hoffenheim II","germany-3-liga-2026-27"),
  germanClub("de3-ingolstadt","FC Ingolstadt 04","germany-3-liga-2026-27"),
  germanClub("de3-fortuna-koln","SC Fortuna Köln","germany-3-liga-2026-27"),
  germanClub("de3-viktoria-koln","FC Viktoria Köln","germany-3-liga-2026-27"),
  germanClub("de3-waldhof-mannheim","SV Waldhof Mannheim","germany-3-liga-2026-27"),
  germanClub("de3-meppen","SV Meppen","germany-3-liga-2026-27"),
  germanClub("de3-preussen-munster","SC Preußen Münster","germany-3-liga-2026-27"),
  germanClub("de3-jahn-regensburg","SSV Jahn Regensburg","germany-3-liga-2026-27"),
  germanClub("de3-hansa-rostock","F.C. Hansa Rostock","germany-3-liga-2026-27"),
  germanClub("de3-saarbrucken","1. FC Saarbrücken","germany-3-liga-2026-27"),
  germanClub("de3-stuttgart-ii","VfB Stuttgart II","germany-3-liga-2026-27"),
  germanClub("de3-sc-verl","SC Verl","germany-3-liga-2026-27"),
  germanClub("de3-wehen-wiesbaden","SV Wehen Wiesbaden","germany-3-liga-2026-27"),
  germanClub("de3-wurzburger-kickers","FC Würzburger Kickers","germany-3-liga-2026-27")
]);
export const germanLowerDivisionClubs2026_27 = Object.freeze([...germanSecondDivisionClubs2026_27,...germanThirdDivisionClubs2026_27]);
