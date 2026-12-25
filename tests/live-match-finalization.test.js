import test from "node:test";
import assert from "node:assert/strict";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { finalizeLiveMatch } from "../js/core/live-match-finalization.js";
import { getPendingPostMatch } from "../js/modules/career/module.js";
import { getPlayerDisciplineRecord, getPlayerDisciplineAvailability } from "../js/core/player-discipline.js";
function finishedState(match) {
 return {status:"finished",score:{home:1,away:0},stats:{home:{shots:5,shotsOnTarget:2,goals:1,passes:80,tackles:9,fouls:4,yellowCards:1,redCards:0},away:{shots:3,shotsOnTarget:1,goals:0,passes:65,tackles:7,fouls:6,yellowCards:0,redCards:0}},events:[{minute:32,type:"goal",playerId:"p1",teamId:match.home,playerName:"Atacante",description:"Atacante marcou"},{minute:71,type:"yellow-card",playerId:"p1",teamId:match.home,playerName:"Atacante",description:"Cartão amarelo"}],matchHighlights:[{minute:32,type:"goal",playerName:"Atacante",description:"Atacante marcou"}]};
}
function fixture(){const career={id:"career-test",competitionId:"carioca-2027",clubId:"vasco",matchResults:[]};const match=createSeasonEngine(career.competitionId,[]).getAvailableMatches().find(item=>item.home===career.clubId||item.away===career.clubId);return{career,match};}
test("finalização ao vivo grava o resultado na partida correspondente",()=>{const{career,match}=fixture();let saved=null;const outcome=finalizeLiveMatch({career,match,state:finishedState(match),storage:{save(value){saved=value;return{ok:true,career:value};}},playerMarketState:{snapshot:true},now:"2027-01-10T12:00:00.000Z"});assert.equal(outcome.ok,true);assert.equal(outcome.alreadyRecorded,false);assert.equal(saved.matchResults.length,1);assert.equal(saved.matchResults[0].matchId,match.id);assert.equal(saved.matchResults[0].homeGoals,1);assert.equal(saved.matchResults[0].simulation.events[0].playerName,"Atacante");assert.equal(saved.matchResults[0].simulation.matchHighlights[0].playerName,"Atacante");assert.deepEqual(saved.playerMarketState,{snapshot:true});});
test("duplo acionamento não registra nem salva a mesma partida novamente",()=>{const{career,match}=fixture();let saves=0;const storage={save(value){saves++;return{ok:true,career:value};}};const first=finalizeLiveMatch({career,match,state:finishedState(match),storage});const second=finalizeLiveMatch({career:first.career,match,state:finishedState(match),storage});assert.equal(first.ok,true);assert.equal(second.ok,true);assert.equal(second.alreadyRecorded,true);assert.equal(saves,1);assert.equal(second.career.matchResults.length,1);});
test("não registra partida antes do apito final nem quando o armazenamento falha",()=>{const{career,match}=fixture();let saves=0;const storage={save(){saves++;return{ok:false};}};assert.equal(finalizeLiveMatch({career,match,state:{status:"playing"},storage}).reason,"match-not-finished");assert.equal(finalizeLiveMatch({career,match,state:finishedState(match),storage}).reason,"storage-unavailable");assert.equal(saves,1);});

test("cartões da partida ao vivo alimentam o histórico disciplinar da carreira",()=>{const{career,match}=fixture();let saved=null;const outcome=finalizeLiveMatch({career,match,state:finishedState(match),storage:{save(value){saved=value;return{ok:true,career:value};}}});assert.equal(outcome.ok,true);const record=getPlayerDisciplineRecord(saved,"carioca-2027","p1");assert.equal(record.yellowCards,1);assert.equal(record.redCards,0);assert.equal(getPlayerDisciplineAvailability(saved,"p1"),null);});

test("finalização ao vivo na Série A persiste a lista de resultados e atualiza a classificação", () => {
 const career = { id:"career-brasileirao-finalization", competitionId:"brasileirao-serie-a-2027", clubId:"vasco", season:2027, currentDate:"2027-01-27", matchResults:[] };
 const season = createSeasonEngine(career.competitionId, career.matchResults, { seasonYear:2027 });
 const match = season.getAvailableMatches().find(item => item.home === career.clubId || item.away === career.clubId);
 let saved = null;
 const outcome = finalizeLiveMatch({
  career, match, state:finishedState(match),
  storage:{ save(value){ saved=value; return {ok:true,career:value}; } },
  now:"2027-01-27T18:00:00.000Z"
 });
 assert.equal(outcome.ok,true);
 assert.equal(saved.matchResults.length,1);
 assert.equal(saved.matchResults[0].matchId,match.id);
 const rebuilt = createSeasonEngine(career.competitionId,saved.matchResults,{seasonYear:2027});
 const clubRow = rebuilt.getStandings().find(row => row.clubId === career.clubId);
 assert.equal(clubRow.played,1);
 assert.equal(rebuilt.getFixtures().find(item => item.id === match.id).status,"played");
});

test("carreira reabre o pós-jogo pendente após recarregar a página", () => {
 const career = {
  matchResults: [],
  postMatchProcessedMatchIds: [],
  lastMatchReport: { matchId:"match-pending", home:"vasco", away:"flamengo", homeGoals:1, awayGoals:0, simulation:{} }
 };
 const match = { id:"match-pending", home:"vasco", away:"flamengo", date:"2027-01-27" };
 const pending = getPendingPostMatch(career,[match]);
 assert.equal(pending.match.id,"match-pending");
 assert.equal(pending.result.homeGoals,1);
 assert.equal(pending.step,0);
 assert.equal(getPendingPostMatch({...career,postMatchProcessedMatchIds:["match-pending"]},[match]),null);
 assert.equal(getPendingPostMatch(career,[]),null);
});

test("partida ao vivo de outra competição grava resultado sem misturar o campeonato inicial", () => {
 const career = { id:"career-multi-competition", competitionId:"carioca-2027", clubId:"vasco", season:2027, currentDate:"2027-01-27", matchResults:[{matchId:"old-carioca",homeGoals:0,awayGoals:0}] };
 const match = { ...createSeasonEngine("brasileirao-serie-a-2027", [], {seasonYear:2027}).getAvailableMatches().find(item => item.home === career.clubId || item.away === career.clubId), competitionId:"brasileirao-serie-a-2027", seasonYear:2027 };
 let saved = null;
 const outcome = finalizeLiveMatch({ career, match, state:finishedState(match), storage:{save(value){saved=value;return{ok:true,career:value};}} });
 assert.equal(outcome.ok,true);
 assert.deepEqual(saved.matchResults,career.matchResults);
 assert.equal(saved.globalFootballState.competitions["brasileirao-serie-a-2027"].results[0].matchId,match.id);
 assert.equal(saved.globalFootballState.competitions["brasileirao-serie-a-2027"].results[0].homeGoals,1);
});
