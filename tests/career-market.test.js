import test from "node:test";
import assert from "node:assert/strict";
import { createCareerMarket } from "../js/core/career-market.js";
import { createCareerStorage } from "../js/core/career-storage.js";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";

function setup({ failSave = false } = {}) {
  const data = new Map();
  let shouldFailSave = false;
  globalThis.localStorage = {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) {
      if (shouldFailSave) throw new Error("storage full");
      data.set(key, String(value));
    }
  };
  const storage = createCareerStorage();
  const baseMarketEngine = createPlayerMarketEngine([
    { clubId: "vasco", asOf: "2026-12-18", players: [
      { id: "p1", name: "Jogador 1", age: 24, position: "ATA", overall: 70, potential: 75, contractStatus: "confirmed" },
      { id: "free", name: "Agente Livre", age: 28, position: "MEI", overall: 68, potential: 68, contractStatus: "departed", departureType: "free-agent", selectionStatus: "unavailable" }
    ] },
    { clubId: "flamengo", asOf: "2026-12-18", players: [] }
  ]);
  const saved = storage.save({
    id: "career-1", managerName: "Manager", competitionId: "carioca-2027",
    clubId: "vasco", worldVersion: 1, playerMarketState: baseMarketEngine.exportState()
  });
  shouldFailSave = failSave;
  return { storage, baseMarketEngine, career: saved.career };
}

test("salva transferência e histórico no universo exclusivo da carreira", () => {
  const { storage, baseMarketEngine, career } = setup();
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  const result = market.transfer("p1", "flamengo", "2027-02-01");
  assert.equal(result.ok, true);
  assert.equal(storage.get(career.id).playerMarketState.players.find(item => item.player.id === "p1").currentClubId, "flamengo");
  assert.equal(storage.get(career.id).marketTransactions[0].type, "transfer");
  assert.equal(baseMarketEngine.getPlayer("p1").currentClubId, "vasco");
});

test("contrata agente livre e preserva o acontecimento após reabrir a carreira", () => {
  const { storage, baseMarketEngine, career } = setup();
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  assert.equal(market.signFreeAgent("free", "flamengo", "2027-02-02").ok, true);
  const reopened = createCareerMarket({ career: storage.get(career.id), storage, baseMarketEngine });
  assert.equal(reopened.getEngine().getPlayer("free").currentClubId, "flamengo");
  assert.equal(reopened.getTransactions()[0].type, "sign-free-agent");
});

test("empréstimo, retorno e dispensa são registrados e salvos em sequência", () => {
  const { storage, baseMarketEngine, career } = setup();
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  assert.equal(market.loan("p1", "flamengo", "2027-02-01", "2027-12-31").ok, true);
  assert.equal(market.returnFromLoan("p1", "2027-12-31").ok, true);
  assert.equal(market.release("p1", "2028-01-01").ok, true);
  assert.deepEqual(market.getTransactions().map(item => item.type), ["loan", "loan-return", "release"]);
  assert.equal(storage.get(career.id).playerMarketState.players.find(item => item.player.id === "p1").marketStatus, "free-agent");
});

test("não permite contratar jogador que não seja agente livre pelo fluxo de agente livre", () => {
  const { storage, baseMarketEngine, career } = setup();
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  assert.deepEqual(market.signFreeAgent("p1", "flamengo", "2027-02-01"), { ok: false, reason: "not-free-agent" });
  assert.equal(market.getTransactions().length, 0);
});

test("falha de salvamento reverte a movimentação e não registra transação", () => {
  const { storage, baseMarketEngine, career } = setup({ failSave: true });
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  const result = market.transfer("p1", "flamengo", "2027-02-01");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "storage-unavailable");
  assert.equal(market.getEngine().getPlayer("p1").currentClubId, "vasco");
  assert.equal(market.getTransactions().length, 0);
});

test("recusa empréstimo sem vínculo com clube proprietário", () => {
  const { storage, baseMarketEngine, career } = setup();
  const market = createCareerMarket({ career, storage, baseMarketEngine });
  market.loan("p1", "flamengo", "2027-02-01", "2027-12-31");
  assert.equal(market.loan("p1", "flamengo", "2027-03-01", "2027-12-31").reason, "player-not-at-owning-club");
});


test("compra debita caixa e orçamento na mesma gravação da transferência",()=>{const {storage,baseMarketEngine,career}=setup();const saved=storage.save({...career,clubId:"flamengo",clubFinanceState:{clubId:"flamengo",balance:500000,transferBudget:200000,wageBudgetMonthly:100000,contracts:[],ledger:[]}});const market=createCareerMarket({career:saved.career,storage,baseMarketEngine});assert.equal(market.transfer("p1","flamengo","2027-02-01",75000).ok,true);const result=storage.get(career.id);assert.equal(result.clubFinanceState.balance,425000);assert.equal(result.clubFinanceState.transferBudget,125000);assert.equal(result.clubFinanceState.ledger[0].category,"transfer-fee");});
test("venda credita caixa e orçamento e encerra contrato",()=>{const {storage,baseMarketEngine,career}=setup();const saved=storage.save({...career,clubFinanceState:{clubId:"vasco",balance:100000,transferBudget:20000,wageBudgetMonthly:100000,contracts:[{id:"c1",playerId:"p1",playerName:"Jogador 1",monthlyWage:10000,startDate:"2027-01-01",active:true}],ledger:[]}});const market=createCareerMarket({career:saved.career,storage,baseMarketEngine});assert.equal(market.transfer("p1","flamengo","2027-02-01",50000).ok,true);const result=storage.get(career.id);assert.equal(result.clubFinanceState.balance,150000);assert.equal(result.clubFinanceState.transferBudget,70000);assert.equal(result.clubFinanceState.contracts[0].active,false);});
test("taxa de empréstimo entra no financeiro e retorno não cria lançamento",()=>{const {storage,baseMarketEngine,career}=setup();const saved=storage.save({...career,clubFinanceState:{clubId:"vasco",balance:100000,transferBudget:30000,wageBudgetMonthly:100000,contracts:[],ledger:[]}});const market=createCareerMarket({career:saved.career,storage,baseMarketEngine});assert.equal(market.loan("p1","flamengo","2027-02-01","2027-12-31",10000).ok,true);assert.equal(storage.get(career.id).clubFinanceState.balance,110000);assert.equal(storage.get(career.id).clubFinanceState.ledger[0].category,"loan-fee");assert.equal(market.returnFromLoan("p1","2027-12-31").ok,true);assert.equal(storage.get(career.id).clubFinanceState.ledger.length,1);});
test("compra sem caixa suficiente reverte jogador e não persiste metade da operação",()=>{const {storage,baseMarketEngine,career}=setup();const saved=storage.save({...career,clubId:"flamengo",clubFinanceState:{clubId:"flamengo",balance:1000,transferBudget:500,wageBudgetMonthly:100000,contracts:[],ledger:[]}});const market=createCareerMarket({career:saved.career,storage,baseMarketEngine});const result=market.transfer("p1","flamengo","2027-02-01",2000);assert.equal(result.ok,false);assert.equal(result.reason,"insufficient-balance");assert.equal(market.getEngine().getPlayer("p1").currentClubId,"vasco");assert.equal(storage.get(career.id).marketTransactions,undefined);assert.equal(storage.get(career.id).clubFinanceState.ledger.length,0);});
test("orçamento de transferência insuficiente bloqueia compra sem alterar caixa",()=>{const {storage,baseMarketEngine,career}=setup();const saved=storage.save({...career,clubId:"flamengo",clubFinanceState:{clubId:"flamengo",balance:100000,transferBudget:1000,wageBudgetMonthly:100000,contracts:[],ledger:[]}});const market=createCareerMarket({career:saved.career,storage,baseMarketEngine});const result=market.transfer("p1","flamengo","2027-02-01",2000);assert.equal(result.ok,false);assert.equal(result.reason,"insufficient-transfer-budget");assert.equal(market.getEngine().getPlayer("p1").currentClubId,"vasco");assert.equal(storage.get(career.id).clubFinanceState.balance,100000);});
test("taxa inválida é recusada antes da movimentação",()=>{const {storage,baseMarketEngine,career}=setup();const market=createCareerMarket({career,storage,baseMarketEngine});assert.equal(market.transfer("p1","flamengo","2027-02-01",-1).reason,"invalid-fee");assert.equal(market.getEngine().getPlayer("p1").currentClubId,"vasco");});
