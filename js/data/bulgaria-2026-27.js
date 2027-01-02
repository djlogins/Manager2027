// Clubes da Parva Liga 2026/27 e dois convidados da Vtora Liga exclusivos da Copa.
const club=(id,name,crest,competitionIds)=>Object.freeze({id,name,country:"Bulgária",countryId:"bulgaria",competitionIds,crest:"assets/crests/"+crest});
export const bulgariaFirstLeagueClubs2026_27=Object.freeze([
 club("bg-arda","Arda Kardzhali","bulgaria-arda.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-botev-plovdiv","Botev Plovdiv","bulgaria-botev-plovdiv.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-botev-vratsa","Botev Vratsa","bulgaria-botev-vratsa.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-cherno-more","Cherno More","bulgaria-cherno-more.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-cska-1948","CSKA 1948","bulgaria-cska-1948.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-cska-sofia","CSKA Sofia","bulgaria-cska-sofia.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-dunav-ruse","Dunav Ruse","bulgaria-dunav-ruse.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-levski-sofia","Levski Sofia","bulgaria-levski-sofia.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-lokomotiv-plovdiv","Lokomotiv Plovdiv","bulgaria-lokomotiv-plovdiv.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-lokomotiv-sofia","Lokomotiv Sofia","bulgaria-lokomotiv-sofia.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-ludogorets","Ludogorets Razgrad","bulgaria-ludogorets.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-septemvri-sofia","Septemvri Sofia","bulgaria-septemvri-sofia.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-slavia-sofia","Slavia Sofia","bulgaria-slavia-sofia.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"]),
 club("bg-spartak-varna","Spartak Varna","bulgaria-spartak-varna.svg",["bulgaria-first-league-2026-27","bulgaria-cup-2026-27"])
]);
export const bulgariaCupOnlyClubs2026_27=Object.freeze([
 club("bg-beroe","Beroe","bulgaria-beroe.svg",["bulgaria-cup-2026-27"]),
 club("bg-hebar","Hebar","bulgaria-hebar.svg",["bulgaria-cup-2026-27"])
]);
export const bulgariaCupClubs2026_27=Object.freeze([...bulgariaFirstLeagueClubs2026_27,...bulgariaCupOnlyClubs2026_27]);
