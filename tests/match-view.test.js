import test from "node:test";
import assert from "node:assert/strict";
import { renderMatchView } from "../js/modules/career/match-view.js";

test("preparação oferece salvar e iniciar a partida em uma única ação", () => {
  const html = renderMatchView({
    match: { id: "match-action-test", date: "2027-01-10", home: "home", away: "away" },
    competitionName: "Carioca 2027",
    homeClub: { name: "Mandante" },
    awayClub: { name: "Visitante" },
    homePlayers: [],
    awayPlayers: [],
    managedClubId: "home"
  });
  assert.match(html, /SALVAR E JOGAR PARTIDA/);
  assert.doesNotMatch(html, />SALVAR PREPARAÇÃO</);
});

test("não exibe como reserva selecionável jogador sem vínculo atual com o clube",()=>{
 const players=Array.from({length:12},(_,i)=>({id:"eligible-"+i,name:"Atleta "+i,position:i===0?"GOL":i<5?"ZAG":i<8?"MEI":"ATA",overall:60+i,currentClubId:"home"}));
 players.push({id:"former-player",name:"Sem vínculo",position:"ATA",overall:99,currentClubId:null});
 const html=renderMatchView({match:{id:"eligibility-view",date:"2027-01-10",home:"home",away:"away"},homeClub:{name:"Mandante"},awayClub:{name:"Visitante"},homePlayers:players,awayPlayers:[],managedClubId:"home"});
 assert.doesNotMatch(html,/data-match-player="former-player"/);
});
