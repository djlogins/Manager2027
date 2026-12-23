import test from "node:test";
import assert from "node:assert/strict";
import { renderPostMatchScreen } from "../js/modules/career/post-match-view.js";
import { createSeasonEngine } from "../js/core/season-engine.js";

function setup() {
  const career={id:"post-match-career",competitionId:"carioca-2027",clubId:"vasco",matchResults:[]};
  const season=createSeasonEngine(career.competitionId,[]);
  const match=season.getAvailableMatches().find(item=>item.home===career.clubId||item.away===career.clubId);
  const result={homeGoals:2,awayGoals:1,simulation:{duration:90,stats:{homeShots:8,awayShots:5,homeShotsOnTarget:4,awayShotsOnTarget:2,homePasses:100,awayPasses:90,homeTackles:12,awayTackles:10,homeFouls:7,awayFouls:8,homeYellowCards:1,awayYellowCards:2,homeRedCards:0,awayRedCards:0},events:[{minute:20,type:"goal",playerName:"Atacante",description:"Atacante marcou",teamName:"Vasco"}],matchHighlights:[{minute:20,type:"goal",playerName:"Atacante",description:"Atacante marcou",teamName:"Vasco"}]}};
  const recorded=season.recordMatchResult(match.id,result);
  assert.equal(recorded.ok,true);
  career.matchResults=recorded.results;
  return {career,match,result,season};
}
test("relatório pós-jogo mostra placar, estatísticas e acontecimentos registrados",()=>{
 const {career,match,result,season}=setup();
 const html=renderPostMatchScreen({step:0,match,result,career,competition:{name:"Carioca",shortName:"Carioca"},season,players:[],clubName:"Vasco"});
 assert.match(html,/Relatório da partida/);assert.match(html,/2 x 1/);assert.match(html,/Atacante marcou/);assert.match(html,/Finalizações/);assert.match(html,/Notas individuais não estão disponíveis/);
});
test("resultados da rodada mostram placares salvos e não inventam resultados futuros",()=>{
 const {career,match,result,season}=setup();
 const html=renderPostMatchScreen({step:1,match,result,career,competition:{name:"Carioca"},season,players:[],clubName:"Vasco"});
 assert.match(html,/Resultados da rodada/);assert.match(html,/Resultado registrado/);assert.match(html,/CLASSIFICAÇÃO GERAL|GRUPO A|GRUPO B/);
 assert.doesNotMatch(html,/0 x 0/);
});
test("desenvolvimento consulta indicadores reais sem aplicar evolução fictícia",()=>{
 const {career,match,result,season}=setup();
 const players=[{id:"p1",name:"Jogador Teste",position:"ATA",overall:72,potential:81},{id:"p2",name:"Sem potencial",position:"MEI",overall:null,potential:null}];
 const html=renderPostMatchScreen({step:2,match,result,career,competition:{name:"Carioca"},season,players,clubName:"Vasco"});
 assert.match(html,/Jogador Teste/);assert.match(html,/OVER 72/);assert.match(html,/Potencial: 81/);assert.match(html,/Sem potencial/);assert.match(html,/Potencial: Não cadastrado/);assert.match(html,/Nenhum OVER ou potencial foi modificado/);
});
test("processamento apresenta tarefas reais e começa sem declarar progresso concluído",()=>{
 const {career,match,result,season}=setup();
 const html=renderPostMatchScreen({step:3,match,result,career,competition:{name:"Carioca"},season,players:[],clubName:"Vasco"});
 assert.match(html,/data-post-match-progress-value>0%/);assert.match(html,/data-process-post-match/);
 assert.equal((html.match(/data-post-match-task=/g)||[]).length,4);
});

test("relatório pós-jogo exibe notas finais de titulares e reservas que entraram",()=>{const {career,match,result,season}=setup();result.simulation.playerRatings=[{id:"p1",name:"Titular",shirtNumber:9,position:"ATA",side:"home",minutesPlayed:90,rating:8.4},{id:"p2",name:"Reserva",shirtNumber:18,position:"ATA",side:"home",minutesPlayed:25,rating:7.2},{id:"p3",name:"Visitante",shirtNumber:1,position:"GOL",side:"away",minutesPlayed:90,rating:6.1}];const html=renderPostMatchScreen({step:0,match,result,career,competition:{name:"Carioca"},season,players:[],clubName:"Vasco"});assert.match(html,/NOTAS INDIVIDUAIS/);assert.match(html,/Titular/);assert.match(html,/Reserva/);assert.match(html,/8\.4/);assert.match(html,/7\.2/);assert.match(html,/MÉDIA/);});

test("placar pós-jogo mostra os escudos e o autor do gol", () => {
 const {career,match,result,season}=setup();
 const html=renderPostMatchScreen({step:0,match,result,career,competition:{name:"Carioca"},season,players:[],clubName:"Vasco",getClubCrest:id=>'<span class="club-crest">'+id+'</span>'});
 assert.match(html,/club-crest/);
 assert.match(html,/Autor: Atacante/);
});
