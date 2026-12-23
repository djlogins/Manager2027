import test from "node:test";import assert from "node:assert/strict";
import {createPlayerPerformance,recordPlayerPerformanceEvent,calculatePlayerMatchRating} from "../js/core/player-match-ratings.js";
import {matchAttribute} from "../js/core/match-player-attributes.js";
import {createLiveMatch} from "../js/core/match-live-engine.js";import {createLiveMatchResult} from "../js/core/match-live-result.js";
const pos=["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD"];function squad(prefix){return pos.map((position,i)=>({id:prefix+"-"+i,name:prefix+" Atleta "+i,position,overall:70,shirtNumber:i+1}));}
test("titular inicia com 6.0 e reserva sem atuação não recebe nota",()=>{const a=createPlayerPerformance({}, {started:true}),b=createPlayerPerformance({});assert.equal(a.rating,6);assert.equal(calculatePlayerMatchRating(b,"ATA"),null);});
test("gols, defesas, ações defensivas e cartões alteram a nota conforme a posição",()=>{const s=createPlayerPerformance({}, {started:true});recordPlayerPerformanceEvent(s,"goal","ATA");assert.equal(s.rating,7.5);const g=createPlayerPerformance({}, {started:true});recordPlayerPerformanceEvent(g,"save","GOL");assert.equal(g.rating,6.3);const d=createPlayerPerformance({}, {started:true});recordPlayerPerformanceEvent(d,"tackle","ZAG");assert.equal(d.rating,6.2);recordPlayerPerformanceEvent(d,"yellow-card","ZAG");assert.equal(d.rating,5.9);});
test("nota fica limitada entre 0.0 e 10.0",()=>{const p=createPlayerPerformance({}, {started:true});for(let i=0;i<20;i++)recordPlayerPerformanceEvent(p,"goal","ATA");assert.equal(p.rating,10);for(let i=0;i<30;i++)recordPlayerPerformanceEvent(p,"red-card","ATA");assert.equal(p.rating,0);});
test("nota pública do atleta acompanha o cálculo após evento de gol",()=>{const ps=squad("g");const engine=createLiveMatch({match:{id:"rating-sync"},homeTeam:{id:"home",name:"Mandante",players:ps},awayTeam:{id:"away",name:"Visitante",players:squad("v")},seed:12});const state=engine.getState();const scorer=state.teams[0].players[9];assert.equal(scorer.rating,6);engine.advance(90);const after=engine.getState();const scorerAfter=after.teams[0].players.find(p=>p.id===scorer.id);assert.equal(scorerAfter.rating,scorerAfter.performance.rating);});
test("motor registra minutos e leva titulares e reservas utilizados ao relatório",()=>{const ps=[...squad("h"),{id:"h-res",name:"Reserva",position:"ATA",overall:68,shirtNumber:18}];const engine=createLiveMatch({match:{id:"rating-sub"},homeTeam:{id:"home",name:"Mandante",players:ps},awayTeam:{id:"away",name:"Visitante",players:squad("a")},seed:31});let state=engine.getState();assert.equal(state.teams[0].players[0].rating,6);assert.equal(state.teams[0].bench[0].rating,null);engine.advance(45);engine.substitute("home","h-10","h-res");state=engine.getState();assert.equal(state.teams[0].players.find(p=>p.id==="h-res").rating,6);engine.startSecondHalf();engine.advance(45);const result=createLiveMatchResult(engine.getState());const rows=result.simulation.playerRatings;assert.ok(rows.some(p=>p.id==="h-10"&&p.minutesPlayed===45));assert.ok(rows.some(p=>p.id==="h-res"&&p.minutesPlayed===45&&Number.isFinite(p.rating)&&p.rating>=0&&p.rating<=10));assert.equal(rows.some(p=>p.id==="a-10"&&p.rating===null),false);});


test("condição física reduz atributos efetivos sem alterar atributos permanentes",()=>{
 const fit={overall:80,physicalCondition:100,attributes:{finishing:80}};
 const tired={...fit,physicalCondition:50};
 assert.equal(matchAttribute(fit,"finishing"),80);
 assert.equal(matchAttribute(tired,"finishing"),71.2);
 assert.equal(tired.attributes.finishing,80);
});

test("condição física define a energia inicial de titulares e reservas",()=>{
 const players=[...squad("cond"),{id:"cond-res",name:"Reserva",position:"ATA",overall:70,physicalCondition:62}];
 const engine=createLiveMatch({match:{id:"condition-start"},homeTeam:{id:"home",players},awayTeam:{id:"away",players:squad("opp")}});
 const home=engine.getState().teams[0];
 assert.equal(home.players.find(p=>p.id==="cond-9").stamina,100);
 assert.equal(home.bench.find(p=>p.id==="cond-res").stamina,62);
});


test("jogador mantém condição física dentro do estado da partida ao vivo",()=>{
 const players=squad("tired");players[9].physicalCondition=50;
 const engine=createLiveMatch({match:{id:"condition-propagation"},homeTeam:{id:"home",players},awayTeam:{id:"away",players:squad("opponent")}});
 const tired=engine.getState().teams[0].players.find(p=>p.id==="tired-9");
 assert.equal(tired.physicalCondition,50);
 assert.equal(matchAttribute(tired,"finishing"),matchAttribute({...tired,physicalCondition:100},"finishing")*.89);
});
