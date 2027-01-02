// Participantes oficiais da Kazakhstan Premier League 2027.
// Escudos individuais transparentes catalogados a partir da coleção EscudosFC.
const crest = file => "https://escudosfc.com.br/images/" + file;
const club = (id,name,file) => Object.freeze({id,name,country:"Cazaquistão",countryId:"kazakhstan",competitionIds:["kazakhstan-premier-league-2027","kazakhstan-cup-2027"],crestSource:crest(file)});
export const kazakhstanPremierLeagueClubs2027 = Object.freeze([
 club("kz-turan","Turan","arys_kaz.jpg"),
 club("kz-altai","Altai Öskemen","altay_ust_kaz.png"),
 club("kz-elimai","Elimai Semey","yelimay_kaz.png"),
 club("kz-okzhetpes","Okzhetpes","okzhetpes_kaz.png"),
 club("kz-atyrau","Atyrau","atyrau_kaz.png"),
 club("kz-ordabasy","Ordabasy","ordabasy_caz.png"),
 club("kz-zhenis","Zhenis Astana","zhenus_astana_kas.png"),
 club("kz-aktobe","Aktobe","aktobe_caz.png"),
 club("kz-astana","Astana","astana_kaz.png"),
 club("kz-ulytau","Ulytau","ulytau_kaz.png"),
 club("kz-caspiy","Caspiy","kaspyi_kaz.png"),
 club("kz-kairat","Kairat Almaty","kairat_caz.jpg"),
 club("kz-tobol","Tobol Kostanay","tobyl_kaz.png"),
 club("kz-kyzylzhar","Kyzylzhar","kyzylzhar_kaz.png"),
 club("kz-shakhter","Shakhter Karagandy","shakhtyor_kaz.png"),
 club("kz-irtysh","Irtysh Pavlodar","irtysh_kaz.png"),
]);
export const kazakhstanCupClubs2027 = kazakhstanPremierLeagueClubs2027;