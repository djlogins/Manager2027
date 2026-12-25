import test from "node:test";
import assert from "node:assert/strict";
import { createCareerMarket } from "../js/core/career-market.js";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { createClubFinance } from "../js/core/club-finance.js";

test("dispensar atleta paga multa, encerra contrato, libera salário e retira do elenco",()=>{
 const base=createPlayerMarketEngine([{clubId:"vasco",asOf:"2027-01-01",players:[{id:"p1",name:"Atleta",position:"ATA",overall:70}]}]);
 const finance=createClubFinance({clubId:"vasco",balance:1000000,transferBudget:100000,wageBudgetMonthly:30000,contracts:[{id:"c1",playerId:"p1",playerName:"Atleta",monthlyWage:10000,startDate:"2027-01-01",endDate:"2028-01-01",active:true}]});
 let career={id:"save",clubId:"vasco",playerMarketState:base.exportState(),clubFinanceState:finance.exportState(),marketTransactions:[]};
 const storage={save:value=>{career=structuredClone(value);return{ok:true,career:structuredClone(career)};}};
 const market=createCareerMarket({career,storage});
 const result=market.release("p1","2027-02-01",30000);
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
 assert.equal(result.transaction.fee,30000);
 assert.equal(finalFinance.getSummary().balance,970000);
 assert.equal(finalFinance.getLedger()[0].category,"contract-termination");
});

test("rescisão solicitada pelo atleta encerra o vínculo e registra compensação como receita",()=>{
 const base=createPlayerMarketEngine([{clubId:"vasco",asOf:"2027-01-01",players:[{id:"p2",name:"Atleta 2",position:"ATA",overall:70}]}]);
 const finance=createClubFinance({clubId:"vasco",balance:500000,transferBudget:100000,wageBudgetMonthly:30000,contracts:[{id:"c2",playerId:"p2",playerName:"Atleta 2",monthlyWage:10000,startDate:"2027-01-01",endDate:"2028-01-01",active:true}]});
 let career={id:"save2",clubId:"vasco",playerMarketState:base.exportState(),clubFinanceState:finance.exportState(),marketTransactions:[]};
 const storage={save:value=>{career=structuredClone(value);return{ok:true,career:structuredClone(career)};}};
 const market=createCareerMarket({career,storage});
 const result=market.playerTermination("p2","2027-02-01",30000);
 assert.equal(result.ok,true);assert.equal(result.player.marketStatus,"free-agent");
 const finalFinance=createClubFinance(result.career.clubFinanceState);
 assert.equal(finalFinance.getSummary().balance,530000);
 assert.equal(finalFinance.getLedger()[0].category,"termination-compensation");
 assert.equal(result.transaction.type,"player-termination");
});
