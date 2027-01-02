// Clubes oficiais da Vysshaya Liga da Bielorrússia 2027.
// Escudos individuais da coleção EscudosFC; sem molduras ou fundos adicionados.
const crest = file => `https://escudosfc.com.br/images/${file}`;
const club = (id,name,file) => Object.freeze({id,name,country:"Belarus",countryId:"belarus",competitionIds:["belarus-premier-league-2027","belarus-cup-2027-28"],crestSource:crest(file)});
export const belarusPremierLeagueClubs2027 = Object.freeze([
 club("by-arsenal-dzerzhinsk","Arsenal Dzerzhinsk","arsenal_bie.png"),
 club("by-baranovichi","Baranovichi","baranovichi_bie.gif"),
 club("by-belshina","Belshina Bobruisk","belshina_bie.png"),
 club("by-dinamo-brest","Dinamo Brest","dinbrest.png"),
 club("by-dnepr-mogilev","Dnepr Mogilev","dnyapro_bie.png"),
 club("by-ml-vitebsk","ML Vitebsk","maxline_bie.png"),
 club("by-dinamo-minsk","Dinamo Minsk","dinminsk.png"),
 club("by-gomel","Gomel","gomel.png"),
 club("by-isloch","Isloch","isloch_bie.png"),
 club("by-lida","Lida","lida_bie.gif"),
 club("by-minsk","Minsk","minsk.png"),
 club("by-neman-grodno","Neman Grodno","nemangrodno.png"),
 club("by-niva-dolbizno","Niva Dolbizno","niva_bie.png"),
 club("by-slavia-mozyr","Slavia Mozyr","mozyr_zlin_bie.png"),
 club("by-torpedo-belaz","Torpedo-BelAZ","torp_zhodino_bie.png"),
 club("by-vitebsk","Vitebsk","vitebsk.png")
]);
export const belarusCupClubs2027_28 = belarusPremierLeagueClubs2027;
