// Participantes oficiais do futebol masculino do Azerbaijão em 2026/27.
// Escudos: imagens individuais da coleção de clubes do EscudosFC, sem molduras adicionadas.
const crest = file => `https://escudosfc.com.br/images/${file}`;
const club = (id,name,division,file) => ({id,name,country:"Azerbaijão",countryId:"azerbaijan",competitionIds:division==="premier"?["azerbaijan-premier-league-2026-27","azerbaijan-cup-2026-27"]:["azerbaijan-cup-2026-27"],crestSource:crest(file)});
export const azerbaijanPremierLeagueClubs2026_27 = Object.freeze([
 club("az-araz-nakhchivan","Araz-Nakhchivan","premier","araz_aze.png"),
 club("az-imishli","Imishli FK","premier","mkt_araz_az.png"),
 club("az-kapaz","Kəpəz PFK","premier","kapaz_aze.png"),
 club("az-neftchi","Neftçi PFK","premier","neftchi_baku.png"),
 club("az-gabala","Qəbələ FK","premier","qabala_az.gif"),
 club("az-qarabag","Qarabağ FK","premier","karabakh_az.png"),
 club("az-sabah","Sabah FK","premier","sabah_az.png"),
 club("az-shafa","Şəfa FK","premier","sffa_az.png"),
 club("az-shamakhi","Şamaxı FK","premier","keshla_az.png"),
 club("az-sumgayit","Sumqayıt FK","premier","sumqayit_aze.png"),
 club("az-turan-tovuz","Turan Tovuz PFK","premier","turantovus_aze.jpg"),
 club("az-zira","Zirə FK","premier","zira_az.png")
]);
export const azerbaijanFirstLeagueCupClubs2026_27 = Object.freeze([
 club("az-baku-sporting","Baku Sportinq FK","cup","sportingbaku_az.jpg"),
 club("az-ganjabasar","Gəncəbasar FK","cup","cebrayil_az.png"),
 club("az-karvan","Karvan-Yevlax FK","cup","karvan_az.gif"),
 club("az-mingachevir","Mingəçevir FK","cup","energetik_az.png"),
 club("az-moik","MOİK Bakı PFK","cup","moik_az.gif"),
 club("az-sabail","Səbail FK","cup","sebail_az.jpg"),
 club("az-shahdag","Şahdağ Qusar FK","cup","shagdag_az.jpg"),
 club("az-shimal","Şimal FK","cup","simal_az.jpg"),
 club("az-xankendi","Xankəndi FK","cup","xankendi_aze.jpg"),
 club("az-zaqatala","Zaqatala PFK","cup","zagatala_az.png")
]);
export const azerbaijanSecondLeagueCupClubs2026_27 = Object.freeze([
 club("az-agdash","Ağdaş FK","cup","agdas_az.jpg"),
 club("az-agstafa-gencleri","Ağstafa Gəncləri PFK","cup","agstafa_az.png"),
 club("az-dinamo-baku","Dinamo Bakı FK","cup","baku.png"),
 club("az-difai","Difai Ağsu FK","cup","agsu_az.png"),
 club("az-hypers","Hypers FK","cup","hypers_aze.png"),
 club("az-kur-araz","Kür-Araz FK","cup","kuraraz_az.jpg"),
 club("az-marafon","Marafon FK","cup","marafon_az.jpg"),
 club("az-qaradag-lokbatan","Qaradağ Lökbatan FK","cup","qaradag_az.png"),
 club("az-sheki-city","Şəki City FK","cup","sheki_az.png"),
 club("az-shamkir","Şəmkir PFK","cup","shamkir_az.png"),
 club("az-shirvan","Şirvan FK","cup","shirvan_aze.jpg"),
 club("az-zangezur","Zəngəzur FK","cup","zangezue_aze.png")
]);
export const azerbaijanCupClubs2026_27 = Object.freeze([
 ...azerbaijanPremierLeagueClubs2026_27,
 ...azerbaijanFirstLeagueCupClubs2026_27,
 ...azerbaijanSecondLeagueCupClubs2026_27
]);
