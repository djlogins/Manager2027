import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";
import { processGlobalMarket, respondToGlobalMarketOffer } from "../js/core/global-market-ai.js";

function makePlayers(prefix, counts, overall = 60) {
  const positions = [
    ...Array(counts.goalkeeper).fill("GOL"),
    ...Array(counts.defense).fill("ZAG"),
    ...Array(counts.midfield).fill("MC"),
    ...Array(counts.attack).fill("ATA")
  ];
  return positions.map((position, index) => ({
    id: prefix + "-" + index,
    name: prefix + " " + index,
    position,
    age: 24,
    overall,
    potential: overall + 8
  }));
}
function profile() {
  return {
    balance: 1000000,
    transferBudget: 300000,
    wageBudgetMonthly: 250000,
    monthlyRevenueEstimate: 100000,
    monthlyExpenseEstimate: 20000
  };
}
function makeWorld({ managerPlayers = [], buyerPlayers = [], sellerPlayers = [] } = {}) {
  const rosters = [
    { clubId: "manager", players: managerPlayers },
    { clubId: "buyer", players: buyerPlayers },
    { clubId: "seller", players: sellerPlayers }
  ];
  const market = createPlayerMarketEngine(rosters);
  return {
    clubId: "manager",
    currentDate: "2027-01-01",
    playerMarketState: market.exportState(),
    clubFinanceState: {
      clubId: "manager",
      balance: 100000,
      transferBudget: 50000,
      wageBudgetMonthly: 30000,
      contracts: managerPlayers.map(player => ({
        playerId: player.id,
        playerName: player.name,
        monthlyWage: 3000,
        startDate: "2027-01-01",
        endDate: "2028-01-01",
        active: true
      })),
      ledger: []
    },
    clubWorldState: {
      version: 1,
      clubs: {
        manager: { clubId: "manager", management: { controlMode: "human" }, roster: { status: "loaded" } },
        buyer: { clubId: "buyer", management: { controlMode: "computer" }, roster: { status: "loaded" }, administration: { strategy: "balanced", budgetPolicy: { maxTransferBudget: 300000, monthlyWageCeiling: 220000 } } },
        seller: { clubId: "seller", management: { controlMode: "computer" }, roster: { status: "loaded" }, administration: { strategy: "balanced", budgetPolicy: { maxTransferBudget: 300000, monthlyWageCeiling: 220000 } } }
      }
    }
  };
}
const clubs = [
  { id: "manager", name: "Meu Clube" },
  { id: "buyer", name: "Comprador" },
  { id: "seller", name: "Vendedor" }
];
const getFinanceProfile = id => id === "buyer" || id === "seller" ? profile() : null;

test("clubes da IA negociam atletas entre si respeitando a profundidade do elenco", () => {
  const career = makeWorld({
    buyerPlayers: makePlayers("buyer", { goalkeeper: 2, defense: 3, midfield: 6, attack: 5 }),
    sellerPlayers: makePlayers("seller", { goalkeeper: 2, defense: 8, midfield: 7, attack: 5 })
  });
  const result = processGlobalMarket(career, {
    fromDate: "2027-01-01",
    toDate: "2027-01-02",
    clubs,
    getFinanceProfile
  });
  assert.equal(result.ok, true);
  assert.equal(result.summary.monthsProcessed, 1);
  assert.equal(result.summary.transfers, 1);
  const moved = result.career.playerMarketState.players.find(item => item.currentClubId === "buyer" && item.ownershipClubId === "buyer" && item.player.id.startsWith("seller-"));
  assert.ok(moved);
  assert.ok(result.career.globalMarketState.clubFinances.buyer.transferBudget < 300000);
  assert.equal(result.career.globalMarketState.clubFinances.seller.contracts[moved.player.id], undefined);
  assert.ok(result.career.globalMarketState.clubFinances.buyer.contracts[moved.player.id]);
});

test("o mesmo mês não repete transferências nem cobra novamente os clubes", () => {
  const career = makeWorld({
    buyerPlayers: makePlayers("buyer", { goalkeeper: 2, defense: 3, midfield: 6, attack: 5 }),
    sellerPlayers: makePlayers("seller", { goalkeeper: 2, defense: 8, midfield: 7, attack: 5 })
  });
  const first = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  const second = processGlobalMarket(first.career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  assert.equal(first.summary.transfers, 1);
  assert.equal(second.summary.monthsProcessed, 0);
  assert.equal(second.summary.transfers, 0);
  assert.deepEqual(second.career.globalMarketState.clubFinances, first.career.globalMarketState.clubFinances);
});

test("a IA envia proposta pelo jogador do treinador sem transferi-lo automaticamente", () => {
  const career = makeWorld({
    managerPlayers: [{ id: "manager-star", name: "Craque do Treinador", position: "ZAG", age: 23, overall: 75, potential: 85 }],
    buyerPlayers: makePlayers("buyer", { goalkeeper: 2, defense: 3, midfield: 6, attack: 5 })
  });
  const result = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  assert.equal(result.ok, true);
  assert.equal(result.summary.offersCreated, 1);
  const offer = result.career.globalMarketState.offers.find(item => item.status === "pending");
  assert.ok(offer);
  const player = result.career.playerMarketState.players.find(item => item.player.id === "manager-star");
  assert.equal(player.currentClubId, "manager");
  assert.equal(result.career.inboxMessages.some(item => item.id === offer.id && item.source === "market"), true);
});

test("o treinador pode aceitar proposta e a transferência atualiza os dois clubes", () => {
  const career = makeWorld({
    managerPlayers: [{ id: "manager-star", name: "Craque do Treinador", position: "ZAG", age: 23, overall: 75, potential: 85 }],
    buyerPlayers: makePlayers("buyer", { goalkeeper: 2, defense: 3, midfield: 6, attack: 5 })
  });
  const generated = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  const offer = generated.career.globalMarketState.offers.find(item => item.status === "pending");
  const accepted = respondToGlobalMarketOffer(generated.career, { offerId: offer.id, decision: "accept", date: "2027-01-03" });
  assert.equal(accepted.ok, true);
  const player = accepted.career.playerMarketState.players.find(item => item.player.id === "manager-star");
  assert.equal(player.currentClubId, "buyer");
  assert.equal(player.ownershipClubId, "buyer");
  assert.equal(accepted.career.globalMarketState.offers.find(item => item.id === offer.id).status, "accepted");
  assert.equal(accepted.career.clubFinanceState.contracts.find(item => item.playerId === "manager-star").active, false);
  assert.ok(accepted.career.globalMarketState.clubFinances.buyer.balance < generated.career.globalMarketState.clubFinances.buyer.balance);
});

test("o treinador pode recusar proposta sem alterar o vínculo do atleta", () => {
  const career = makeWorld({
    managerPlayers: [{ id: "manager-star", name: "Craque do Treinador", position: "ZAG", age: 23, overall: 75, potential: 85 }],
    buyerPlayers: makePlayers("buyer", { goalkeeper: 2, defense: 3, midfield: 6, attack: 5 })
  });
  const generated = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  const offer = generated.career.globalMarketState.offers.find(item => item.status === "pending");
  const rejected = respondToGlobalMarketOffer(generated.career, { offerId: offer.id, decision: "reject", date: "2027-01-03" });
  assert.equal(rejected.ok, true);
  assert.equal(rejected.career.globalMarketState.offers.find(item => item.id === offer.id).status, "rejected");
  assert.equal(rejected.career.playerMarketState.players.find(item => item.player.id === "manager-star").currentClubId, "manager");
});

test("empréstimos vencidos retornam automaticamente ao clube proprietário", () => {
  const market = createPlayerMarketEngine([
    { clubId: "manager", players: [] },
    { clubId: "buyer", players: [] },
    { clubId: "seller", players: [{ id: "loaned", name: "Emprestado", position: "MC", age: 22, overall: 60, potential: 70 }] }
  ]);
  market.registerLoan("loaned", "buyer", { date: "2026-12-01", loanEndDate: "2027-01-01" });
  const career = makeWorld();
  career.playerMarketState = market.exportState();
  const result = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs: [], getFinanceProfile });
  const player = result.career.playerMarketState.players.find(item => item.player.id === "loaned");
  assert.equal(result.summary.loanReturns, 1);
  assert.equal(player.currentClubId, "seller");
  assert.equal(player.movementType, "none");
});

test("clubes sem elenco ou perfil financeiro aguardam dados em vez de inventar recursos", () => {
  const career = makeWorld();
  career.clubWorldState.clubs.buyer.roster.status = "pending";
  const result = processGlobalMarket(career, { fromDate: "2027-01-01", toDate: "2027-01-02", clubs, getFinanceProfile });
  assert.equal(result.ok, true);
  assert.equal(result.summary.clubsWaitingForData, 1);
  assert.equal(result.career.globalMarketState.clubFinances.buyer, undefined);
});
