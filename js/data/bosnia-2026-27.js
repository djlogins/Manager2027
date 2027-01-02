// Participantes oficiais da Premijer Liga BiH 2026/27 e convidados da Copa.
// Escudos individuais da coleção EscudosFC, sem molduras ou fundos artificiais.
const crest = file => `https://escudosfc.com.br/images/${file}`;
const club = (id,name,file,competitionIds) => Object.freeze({id,name,country:"Bósnia e Herzegovina",countryId:"bosnia-and-herzegovina",competitionIds,crestSource:crest(file)});
export const bosniaPremierLeagueClubs2026_27 = Object.freeze([
 club("ba-borac-banja-luka","Borac Banja Luka","borac_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-bsk-banja-luka","BSK Banja Luka","bsk_bos.gif",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-celik-zenica","Čelik Zenica","celik_zenika_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-radnik-bijeljina","Radnik Bijeljina","radnik_bijeljina_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-sarajevo","Sarajevo","sarajevo_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-sloga-doboj","Sloga Doboj","sloga_doboj_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-siroki-brijeg","Široki Brijeg","siroki_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-velez-mostar","Velež Mostar","velez_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-zeljeznicar-sarajevo","Željezničar Sarajevo","zeljeznicar_bos.jpg",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"]),
 club("ba-zrinjski-mostar","Zrinjski Mostar","zinjski_bos.png",["bosnia-premier-league-2026-27","bosnia-cup-2026-27"])
]);
export const bosniaCupOnlyClubs2026_27 = Object.freeze([
 club("ba-gosk-gabela","GOŠK Gabela","gosk_bos.gif",["bosnia-cup-2026-27"]),
 club("ba-igman-konjic","Igman Konjic","igman_bos.gif",["bosnia-cup-2026-27"]),
 club("ba-kozara-gradiska","Kozara Gradiška","kozara_bos.png",["bosnia-cup-2026-27"]),
 club("ba-leotar-trebinje","Leotar Trebinje","leotar.png",["bosnia-cup-2026-27"]),
 club("ba-zvijezda-09","Zvijezda 09","zvijezda_09_bos.png",["bosnia-cup-2026-27"]),
 club("ba-posusje","HŠK Posušje","posusje_bos.png",["bosnia-cup-2026-27"])
]);
export const bosniaCupClubs2026_27 = Object.freeze([...bosniaPremierLeagueClubs2026_27,...bosniaCupOnlyClubs2026_27]);
