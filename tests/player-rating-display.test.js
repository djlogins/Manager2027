import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { renderPostMatchScreen } from "../js/modules/career/post-match-view.js";

test("recupera overall e potencial numéricos da ficha-base quando snapshot salvo contém faixas textuais", () => {
  const roster = { clubId:"vasco", asOf:"2026-12-17", sources:["base"], players:[
    { id:"leo", name:"Léo Jardim", position:"GOL", age:31, overall:76, potential:78, contractStatus:"confirmed", shirtNumber:1 }
  ]};
  const savedState = { version:1, clubs:["vasco"], rosterClubIds:["vasco"], players:[
    { player:{ id:"leo", name:"Léo Jardim", position:"GOL", age:31, overall:"MAIS DE 76", potential:"ACIMA DE 78", contractStatus:"confirmed" }, ownershipClubId:"vasco", currentClubId:"vasco", movementType:"none", marketStatus:"at-club", sourceRosterClubs:["vasco"], shirtNumbersByClub:{vasco:1} }
  ]};
  const engine = createPlayerMarketEngine([roster], savedState);
  const player = engine.getSelectablePlayers("vasco")[0];
  assert.equal(player.overall,76);
  assert.equal(player.potential,78);
  assert.equal(player.currentClubId,"vasco");
});

test("tela de desenvolvimento apresenta barra de OVER e marca de potencial sem inventar evolução", () => {
  const html = renderPostMatchScreen({
    step:2,
    match:{home:"vasco",away:"bangu",round:1},
    result:{homeGoals:1,awayGoals:0},
    career:{clubId:"vasco"},
    competition:{name:"Carioca",shortName:"CAR"},
    season:{},
    players:[{id:"leo",name:"Léo Jardim",position:"GOL",overall:76,potential:78}],
    clubName:"Vasco"
  });
  assert.match(html,/data-player-development-meter/);
  assert.match(html,/OVER 76/);
  assert.match(html,/Potencial: 78/);
  assert.match(html,/Não representa treino realizado/);
});

test("dados textuais inválidos não são exibidos como overall ou potencial", () => {
  const html = renderPostMatchScreen({
    step:2, match:{home:"vasco",away:"bangu"}, result:{}, career:{clubId:"vasco"},
    competition:{name:"Carioca"}, season:{},
    players:[{id:"x",name:"Atleta",position:"MEI",overall:"MAIS DE 69",potential:"ACIMA —"}],
    clubName:"Vasco"
  });
  assert.match(html,/OVER —/);
  assert.match(html,/Potencial: Não cadastrado/);
  assert.doesNotMatch(html,/MAIS DE 69|ACIMA —/);
});
