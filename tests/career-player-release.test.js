import test from "node:test";
import assert from "node:assert/strict";
import { createCareerMarket } from "../js/core/career-market.js";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { createClubFinance } from "../js/core/club-finance.js";

test("dispensar atleta encerra contrato, libera salário e retira do elenco",()=>{
 const base=createPlayerMarketEngine([{clubId:"vasco",asOf:"2027-01-01",players:[{id:"p1",name:"Atleta",position:"ATA",overall:70}]}]);
 const finance=createClubFinance({clubId:"vasco",wageBudgetMonthly:30000,contracts:[{id:"c1",playerId:"p1",playerName:"Atleta",monthlyWage:10000,startDate:"2027-01-01",endDate:"2028-01-01",active:true}]});
 let career={id:"save",clubId:"vasco",playerMarketState:base.exportState(),clubFinanceState:finance.exportState(),marketTransactions:[]};
 const storage={save:value=>{career=structuredClone(value);return{ok:true,career:structuredClone(career)};}};
 const market=createCareerMarket({career,storage});
 const result=market.release("p1","2027-02-01");
 assert.equal(result.ok,true);
 assert.equal(result.player.currentClubId,null);
 assert.equal(result.player.marketStatus,"free-agent");
 const finalFinance=createClubFinance(result.career.clubFinanceState);
 assert.equal(finalFinance.getContracts()[0].active,false);
 assert.equal(finalFinance.getContracts()[0].terminatedAt,"2027-02-01");
 assert.equal(finalFinance.getSummary().monthlyWageBill,0);
 assert.equal(market.getEngine().getClubRoster("vasco").some(player=>player.id==="p1"),false);
 assert.equal(market.getEngine().getSelectablePlayers("vasco").some(player=>player.id==="p1"),false);
 assert.equal(result.transaction.type,"release");
});
