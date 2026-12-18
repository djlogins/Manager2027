// Elenco preliminar do Fluminense para 2027, snapshot de 17/12/2026.
import { calculateOverall } from "../../core/player-attributes.js";

const sources = [
 "https://www.fluminense.com.br/noticia/fluminense-acerta-a-contratacao-de-everaldo",
 "https://www.fluminense.com.br/noticia/fluminense-acerta-a-contratacao-de-keno",
 "https://www.transfermarkt.com.br/joao-neto/profil/spieler/875339",
 "https://promanager.com.br/player/gustavo-dohmann/",
 "https://www.cbf.com.br/futebol-brasileiro/atletas/campeonato-brasileiro/sub-20/2026/653267",
 "https://cas.internacional.com.br/noticias/masculino/kayky-e-o-novo-reforco-do-inter",
 "https://www.fluminense.com.br/noticia/fluminense-acerta-a-contratacao-de-david-terans",
 "https://www.fluminense.com.br/noticia/fluminense-acerta-a-contratacao-de-ruben-lezcano",
 "https://www.fotmob.com/pt-BR/teams/9863/squad/fluminense",
 "https://www.fotmob.com/pt-BR/leagues/268/stats/season/1000000388/players/mins_played/team/9863/fluminense",
 "https://www.fotmob.com/pt-BR/leagues/268/stats/season/1000000388/players/_goals_and_goal_assist/team/9863/fluminense",
 "https://ge.globo.com/futebol/times/fluminense/noticia/2026/12/04/contratacoes-do-fluminense-para-2027-veja-quem-chega-quem-fica-e-quem-vai-embora.ghtml",
 "https://ge.globo.com/google/amp/futebol/times/fluminense/noticia/2026/12/10/lavega-lima-e-mais-veja-quais-jogadores-emprestados-pelo-fluminense-podem-retornar-em-2027.ghtml",
 "https://ge.globo.com/futebol/times/fluminense/noticia/2026/12/09/fluminense-vai-na-contramao-das-barcas-e-se-debruca-na-manutencao-do-elenco-para-2027.ghtml",
 "https://ge.globo.com/google/amp/futebol/times/fluminense/noticia/2026/08/08/fluminense-atualiza-inscritos-na-libertadores-com-thiago-silva-hulk-e-mais-tres.ghtml",
 "https://www.cbf.com.br/futebol-brasileiro/atletas/campeonato-brasileiro/serie-a/2026/894275",
 "https://www.newyorkcityfc.com/news/new-york-city-fc-ii-acquire-defender-joao-loiola-on-loan-through-2026-season",
 "https://ge.globo.com/futebol/times/fluminense/noticia/2026/12/08/santos-nao-exerce-opcao-de-compra-e-lima-deve-se-reapresentar-ao-fluminense.ghtml",
 "https://bid.cbf.com.br/"
];
function player(id,name,age,position,shirtNumber,contractStatus="candidate",note=null,shirtNumberSource="official"){
 const unavailable=contractStatus==="departed"||contractStatus==="loaned-out", youth=contractStatus==="youth";
 return {id,name,age,ageConfidence:"verified",position,overall:null,potential:null,attributes:null,ratingAssessment:null,shirtNumber,shirtNumberSource,squadCategory:youth?"sub20":"professional",academyCategories:youth?["sub20"]:[],
  status:youth?"youth":"legacy",contractStatus,registrationStatus:youth?"unknown":"unverified",
  selectionStatus:unavailable?"unavailable":"available",bid:null,...(note?{note}:{})};
}
function ratedPlayer(id,name,age,position,shirtNumber,attributes,potential,basis,confidence="medium",contractStatus="candidate",note=null,shirtNumberSource="official",extra={}){
 return {...player(id,name,age,position,shirtNumber,contractStatus,note,shirtNumberSource),overall:calculateOverall(position,attributes),potential,attributes,
  ratingAssessment:{model:"Manager2027-1.0",assessedAt:"2026-12-18",basis,confidence},...extra};
}
export const fluminenseRoster=Object.freeze({
 clubId:"fluminense",asOf:"2026-12-17",snapshotType:"fotmob-2026-squad-plus-verified-market-updates",
 note:"Levantamento preliminar para 2027. A lista combina elenco profissional, jovens integrados e retornos de empréstimo; não representa confirmação individual de BID ou de todos os vínculos.",
 marketStatusAsOf:"2026-12-17",bidSource:"https://bid.cbf.com.br/",bidVerificationAsOf:null,sources,
 players:[
  ratedPlayer("fluminense-fabio","Fábio",46,"GOL",1,{diving:80,handling:82,kicking:75,reflexes:83,speed:48,positioning:82},78,"37 partidas e 3.330 minutos na Série A; referência de regularidade e experiência.","high"),
  ratedPlayer("fluminense-marcelo-pitaluga","Marcelo Pitaluga",23,"GOL",27,{"diving":65,"handling":65,"kicking":65,"reflexes":65,"speed":65,"positioning":65},73,"Goleiro reserva do grupo profissional; avaliação inicial conservadora pela menor amostra recente.","low","candidate" ,null,"official")
  ratedPlayer("fluminense-gustavo-felix","Gustavo Félix",19,"GOL",50,{"diving":60,"handling":60,"kicking":60,"reflexes":60,"speed":60,"positioning":60},75,"Goleiro Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-vitor-eudes","Vitor Eudes",28,"GOL",98,{"diving":64,"handling":64,"kicking":64,"reflexes":64,"speed":64,"positioning":64},67,"Goleiro reserva; nota conservadora considerando a experiência e a utilização limitada.","low","candidate" ,null,"official")
  ratedPlayer("fluminense-samuel-xavier","Samuel Xavier",36,"LD",2,{pace:70,shooting:58,passing:76,dribbling:72,defending:77,physical:73},74,"20 partidas e 1.452 minutos na Série A; contribuição consistente pela direita.","medium"),
  ratedPlayer("fluminense-guga","Guga",28,"LD",23,{pace:78,shooting:60,passing:76,dribbling:78,defending:75,physical:74},76,"23 partidas e 1.720 minutos; 3 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-julio-fidelis","Júlio Fidelis",20,"LD",46,{pace:70,shooting:42,passing:64,dribbling:62,defending:76,physical:72},75,"7 partidas, 4 titularidades e 448 minutos no profissional em 2026; nota provisória pela amostra limitada.","low","candidate",null,"official",{academyCategories:["sub20"]}),
  ratedPlayer("fluminense-leo-jance","Léo Jance",21,"LE",5,{"pace":63,"shooting":61,"passing":63,"dribbling":62,"defending":63,"physical":60},72,"Lateral do grupo; avaliação inicial conservadora pela pouca evidência de minutos profissionais.","low","candidate" ,null,"assigned")
  ratedPlayer("fluminense-jemmes","Jemmes",26,"ZAG",44,{pace:70,shooting:48,passing:68,dribbling:62,defending:79,physical:80},81,"19 partidas e 1.353 minutos na Série A; titularidade frequente no segundo semestre.","medium"),
  ratedPlayer("fluminense-thiago-silva","Thiago Silva",42,"ZAG",3,{pace:62,shooting:50,passing:86,dribbling:74,defending:92,physical:82},84,"10 partidas e 830 minutos; qualidade técnica e leitura defensiva. Contrato renovado para 2027.","medium","confirmed"),
  ratedPlayer("fluminense-inacio","Ignácio",30,"ZAG",4,{pace:72,shooting:50,passing:74,dribbling:66,defending:81,physical:80},80,"22 partidas e 1.745 minutos; 4 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-igor-rabello","Igor Rabello",31,"ZAG",21,{pace:66,shooting:48,passing:68,dribbling:62,defending:78,physical:80},79,"6 partidas e 362 minutos; avaliação contida pela amostra reduzida.","low"),
  ratedPlayer("fluminense-juan-freytes","Juan Freytes",26,"ZAG",22,{pace:75,shooting:48,passing:76,dribbling:68,defending:82,physical:80},84,"21 partidas e 1.809 minutos; presença defensiva e boa saída de bola.","high"),
  ratedPlayer("fluminense-julian-millan","Julián Millán",28,"ZAG",29,{pace:72,shooting:48,passing:70,dribbling:64,defending:78,physical:78},80,"10 partidas e 789 minutos na Série A; amostra intermediária.","medium"),
  ratedPlayer("fluminense-gorgulho","Gorgulho",19,"ZAG",33,{"pace":59,"shooting":56,"passing":60,"dribbling":59,"defending":61,"physical":60},76,"Zagueiro Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-kaio","Kaio",19,"ZAG",12,{"pace":60,"shooting":57,"passing":61,"dribbling":60,"defending":62,"physical":61},77,"Zagueiro Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"assigned")
  ratedPlayer("fluminense-breno","Breno",19,"ZAG",52,{"pace":59,"shooting":56,"passing":60,"dribbling":59,"defending":61,"physical":60},76,"Zagueiro Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  player("fluminense-gabriel-fuentes","Gabriel Fuentes",29,"LE",18 ,"loaned-out","Empréstimo ao Fortaleza prorrogado após lesão grave; indisponível no início de 2027.","assigned"),
  ratedPlayer("fluminense-richard-wendel","Richard Wendel",17,"LE",20,{"pace":61,"shooting":59,"passing":61,"dribbling":60,"defending":61,"physical":58},78,"Lateral Sub-20 muito jovem; nota inicial de formação e potencial de desenvolvimento.","low","youth" ,null,"assigned")
  ratedPlayer("fluminense-rene","Renê",34,"LE",6,{pace:66,shooting:58,passing:78,dribbling:72,defending:78,physical:72},74,"27 partidas e 2.163 minutos; líder do elenco em minutos entre os laterais.","high"),
  ratedPlayer("fluminense-guilherme-arana","Guilherme Arana",29,"LE",13,{pace:82,shooting:72,passing:84,dribbling:84,defending:78,physical:76},83,"22 partidas e 1.293 minutos; qualidade técnica e apoio ofensivo.","medium"),
  ratedPlayer("fluminense-martinelli","Martinelli",25,"VOL",8,{pace:74,shooting:68,passing:83,dribbling:80,defending:80,physical:78},84,"26 partidas e 1.998 minutos; 3 participações em gols e regularidade no meio.","high"),
  ratedPlayer("fluminense-nonato","Nonato",28,"MC",16,{pace:74,shooting:68,passing:80,dribbling:78,defending:72,physical:72},79,"24 partidas e 1.664 minutos; 4 participações em gols.","high"),
  ratedPlayer("fluminense-hercules","Hércules",26,"VOL",35,{pace:78,shooting:70,passing:78,dribbling:76,defending:82,physical:84},85,"33 partidas e 1.987 minutos; 6 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-otavio","Otávio",32,"VOL",94,{pace:65,shooting:60,passing:76,dribbling:70,defending:74,physical:78},74,"16 partidas e 701 minutos no profissional em 2026; amostra intermediária.","low"),
  ratedPlayer("fluminense-stiven-jimenez","Stiven Jimenez",19,"MC",24,{"pace":63,"shooting":59,"passing":63,"dribbling":62,"defending":59,"physical":60},77,"Meio-campista Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"assigned")
  ratedPlayer("fluminense-ruan-sales","Ruan Sales",18,"MC",41,{"pace":62,"shooting":58,"passing":62,"dribbling":61,"defending":58,"physical":59},75,"Meio-campista jovem do grupo; avaliação inicial conservadora pela pouca amostra profissional.","low","candidate" ,null,"official")
  ratedPlayer("fluminense-paulo-guilherme","Paulo Guilherme",18,"MC",47,{"pace":62,"shooting":58,"passing":62,"dribbling":61,"defending":58,"physical":59},76,"Meio-campista Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-peter","Peter",18,"MC",48,{"pace":63,"shooting":59,"passing":63,"dribbling":62,"defending":59,"physical":60},77,"Meio-campista Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-naara","Naarã",18,"MC",58,{"pace":62,"shooting":58,"passing":62,"dribbling":61,"defending":58,"physical":59},76,"Meio-campista Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-luciano-acosta","Luciano Acosta",32,"MEI",32,{pace:80,shooting:78,passing:88,dribbling:89,defending:45,physical:68},82,"32 partidas e 1.824 minutos; 11 participações em gols e destaque criativo.","high"),
  ratedPlayer("fluminense-ganso","Paulo Henrique Ganso",37,"MEI",10,{pace:50,shooting:70,passing:88,dribbling:82,defending:35,physical:58},73,"46 partidas, 20 titularidades, 1.952 minutos e 2 gols no profissional em 2026; nota própria ajustada à idade e à temporada.","medium","departed","Saída confirmada em dezembro de 2026 após desacordo na renovação."),
  ratedPlayer("fluminense-alisson","Alisson",33,"VOL",25,{pace:65,shooting:60,passing:70,dribbling:68,defending:65,physical:72},73,"11 partidas, 4 titularidades e 389 minutos no profissional em 2026; nota provisória pela amostra limitada.","low","departed","Retornou ao São Paulo após o fim do empréstimo; não integra o grupo disponível do Fluminense."),
  ratedPlayer("fluminense-facundo-bernal","Facundo Bernal",23,"VOL",26,{pace:70,shooting:55,passing:72,dribbling:68,defending:76,physical:78},77,"18 partidas, 12 titularidades e 1.018 minutos no profissional em 2026; boa amostra de utilização como volante.","medium","departed","Transferência para o Real Betis em 2026.","assigned"),
  ratedPlayer("fluminense-canobbio","Agustín Canobbio",28,"PD",17,{pace:86,shooting:78,passing:76,dribbling:84,defending:50,physical:78},83,"28 partidas e 2.059 minutos; 10 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-riquelme","Riquelme",19,"PD",28,{pace:76,shooting:65,passing:62,dribbling:72,defending:35,physical:60},75,"12 partidas, 2 titularidades, 361 minutos e 1 gol no profissional em 2026; nota cautelosa pela pouca minutagem.","low","candidate",null,"official",{academyCategories:["sub20"]}),
  ratedPlayer("fluminense-wesley-nata","Wesley Natã",18,"PD",34,{pace:75,shooting:60,passing:58,dribbling:70,defending:32,physical:58},74,"10 partidas, 1 titularidade, 187 minutos e 1 gol no profissional em 2026; avaliação de baixa confiança pela amostra reduzida.","low","confirmed","Contrato renovado até 2030; jovem integrado ao profissional.","official",{academyCategories:["sub20"]}),
  ratedPlayer("fluminense-savarino","Jefferson Savarino",30,"MEI",11,{pace:82,shooting:78,passing:82,dribbling:84,defending:46,physical:70},82,"27 partidas e 1.637 minutos; 9 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-matheus-reis","Matheus Reis",19,"PE",15,{"pace":65,"shooting":64,"passing":63,"dribbling":65,"defending":62,"physical":63},78,"Atacante de lado jovem; quatro partidas profissionais em 2026, nota cautelosa pela amostra curta.","low","candidate",null,"official",{academyCategories:["sub20"]})
  ratedPlayer("fluminense-soteldo","Yeferson Soteldo",29,"PE",30,{pace:85,shooting:72,passing:76,dribbling:86,defending:42,physical:66},80,"37 partidas, 19 titularidades e 1.723 minutos no profissional em 2026; qualidade técnica e criação, sem gols na temporada.","medium","candidate","Nome citado em notícias de mercado como possível negociação; sem saída confirmada no snapshot."),
  ratedPlayer("fluminense-isack","Isack",19,"ATA",38,{"pace":61,"shooting":61,"passing":59,"dribbling":61,"defending":58,"physical":59},76,"Atacante Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-keven-samuel","Keven Samuel",19,"ATA",39,{"pace":61,"shooting":61,"passing":59,"dribbling":61,"defending":58,"physical":59},76,"Atacante Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-joao-lourenco","João Lourenço",21,"ATA",42,{"pace":63,"shooting":63,"passing":61,"dribbling":63,"defending":60,"physical":61},74,"Atacante jovem que já estreou no profissional; avaliação inicial conservadora.","low","candidate",null,"official",{academyCategories:["sub20"]})
  ratedPlayer("fluminense-enzo","Enzo Munerato",21,"ATA",49,{"pace":61,"shooting":61,"passing":59,"dribbling":61,"defending":58,"physical":59},75,"Atacante Sub-20; nota inicial de formação, sem amostra profissional suficiente.","low","youth" ,null,"official")
  ratedPlayer("fluminense-kevin-serna","Kevin Serna",29,"PE",90,{pace:88,shooting:78,passing:74,dribbling:84,defending:42,physical:74},82,"37 partidas e 1.801 minutos; 8 participações em gols na Série A.","high"),
  ratedPlayer("fluminense-hulk","Hulk",40,"ATA",7,{pace:72,shooting:90,passing:84,dribbling:84,defending:42,physical:82},83,"30 partidas e 2.062 minutos; 14 participações em gols, líder ofensivo do time.","high"),
  ratedPlayer("fluminense-john-kennedy","John Kennedy",24,"ATA",9,{pace:82,shooting:78,passing:66,dribbling:78,defending:30,physical:76},82,"18 partidas e 1.128 minutos; 10 participações em gols. Em recuperação de lesão ligamentar no joelho.","medium","candidate","Lesão ligamentar no joelho; previsão de retorno indicada para o fim de abril de 2027."),
  ratedPlayer("fluminense-cano","Germán Cano",38,"ATA",14,{pace:62,shooting:86,passing:68,dribbling:70,defending:28,physical:74},75,"11 partidas e 232 minutos; nota atual conservadora pela baixa minutagem, apesar da capacidade de finalização.","low","confirmed","Contrato renovado por seis meses, até meados de 2027."),
  ratedPlayer("fluminense-rodrigo-castillo","Rodrigo Castillo",27,"ATA",19,{pace:76,shooting:80,passing:66,dribbling:74,defending:32,physical:78},81,"24 partidas e 1.019 minutos; 7 participações em gols na Série A.","medium"),
  ratedPlayer("fluminense-lavega","Joaquín Lavega",21,"PE",31,{"pace":66,"shooting":65,"passing":64,"dribbling":66,"defending":63,"physical":64},77,"Ponta que retorna de empréstimo; avaliação inicial prática, considerando experiência profissional recente.","low","candidate" ,null,"assigned")
  ratedPlayer("fluminense-lima","Lima",30,"MC",36,{pace:65,shooting:60,passing:70,dribbling:68,defending:60,physical:65},70,"4 partidas, 2 titularidades e 153 minutos no profissional em 2026; nota de baixa confiança pela amostra curta.","low","candidate","Retorno confirmado para reapresentação; há tendência de negociação, mas sem destino concluído no snapshot.","assigned"),
  ratedPlayer("fluminense-loiola","João Loiola",21,"ZAG",37,{"pace":61,"shooting":58,"passing":62,"dribbling":61,"defending":63,"physical":62},75,"Zagueiro jovem que retorna de empréstimo; nota conservadora pela amostra limitada no profissional.","low","candidate" ,null,"assigned")
  ratedPlayer("fluminense-santi-moreno","Santi Moreno",26,"PD",40,{pace:80,shooting:66,passing:66,dribbling:74,defending:40,physical:66},75,"8 partidas, 2 titularidades e 274 minutos no profissional em 2026; nota de baixa confiança pela amostra reduzida.","low","loaned-out","Empréstimo ao FC Dallas prorrogado; não disponível para escalação.","assigned"),
  {...player("fluminense-ruben-lezcano","Rubén Lezcano",22,"MEI",43,"candidate","Empréstimo ao Olimpia termina em dezembro de 2026; retorno ou novo destino ainda não confirmado.","assigned"),selectionStatus:"pending-arrival"},
  {...player("fluminense-terans","David Terans",32,"MEI",45,"candidate","Empréstimo ao Atlético-GO terminou em novembro de 2026; situação contratual para 2027 precisa ser confirmada.","assigned"),selectionStatus:"pending-arrival"},
  {...player("fluminense-kayky-almeida","Kayky Almeida",21,"ZAG",51,"candidate","Empréstimo ao Sport terminou em novembro de 2026; situação para 2027 pendente de confirmação.","assigned"),selectionStatus:"pending-arrival"},
  {...player("fluminense-gustavo-dohmann","Gustavo Dohmann",21,"MC",53,"candidate","Empréstimo ao Houston Dynamo previsto até o fim de dezembro de 2026; retorno ou novo destino pendente.","assigned"),selectionStatus:"pending-arrival"},
  player("fluminense-joao-neto","João Neto",23,"ATA",54 ,"loaned-out","Empréstimo ao CRB foi estendido; indisponível enquanto durar a cessão.","assigned"),
  player("fluminense-keno","Keno",37,"PE",55 ,"departed","Vínculo com o Fluminense termina em dezembro de 2026; não integra a base disponível para 2027.","assigned"),
  player("fluminense-everaldo","Everaldo",35,"ATA",56,"departed","Vínculo com o Fluminense termina em dezembro de 2026; não integra a base disponível para 2027.","assigned")
 ]
});
