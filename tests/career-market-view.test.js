import test from "node:test";
import assert from "node:assert/strict";
import { renderCareerMarketPanel } from "../js/modules/career/market-view.js";

function makeEngine() {
  const players = [
    { id:"p1", name:"Atacante A", position:"ATA", age:24, overall:75, potential:80, currentClubId:"clube-a", ownershipClubId:"clube-a", movementType:"none", selectionStatus:"available", rosterRole:"current" },
    { id:"p2", name:"Meia B", position:"MC", age:21, overall:70, potential:82, currentClubId:"clube-b", ownershipClubId:"clube-a", movementType:"loan", loanEndDate:"2027-12-31", selectionStatus:"available", rosterRole:"current" },
    { id:"p3", name:"Zagueiro C", position:"ZAG", age:29, overall:68, potential:68, currentClubId:"clube-b", ownershipClubId:"clube-a", movementType:"loan", selectionStatus:"unavailable", rosterRole:"owner" },
    { id:"p4", name:"Livre D", position:"ATA", marketStatus:"free-agent", currentClubId:null, movementType:"free-agent" },
    { id:"p5", name:"Emprestado E", position:"VOL", currentClubId:"clube-a", ownershipClubId:"clube-b", movementType:"loan", loanEndDate:"2027-10-01" }
  ];
  return {
    getClubRoster: id => id === "clube-a" ? [players[0], players[2]] : [],
    getSelectablePlayers: id => id === "clube-a" ? [players[0]] : [],
    getAllPlayers: () => players,
    getSemClubePlayers: () => [players[3]],
    getPlayersAwaitingDestination: () => [],
    listClubIds: () => ["clube-a", "clube-b"]
  };
}

test("renderiza elenco, disponibilidade, empréstimos e agente livre da carreira", () => {
  const html = renderCareerMarketPanel({
    career:{ id:"c1", clubId:"clube-a" },
    engine:makeEngine(),
    transactions:[],
    getClubName:id => id === "clube-a" ? "Clube A" : "Clube B"
  });
  assert.match(html, /Elenco de Clube A/);
  assert.match(html, /Atacante A/);
  assert.match(html, /Emprestado a Clube B • indisponível/);
  assert.match(html, /Agente livre/);
  assert.match(html, /Empréstimos/);
});

test("escapa nomes de jogadores e clubes no HTML", () => {
  const engine = makeEngine();
  engine.getClubRoster = () => [{ id:"x", name:"<script>alert(1)</script>", position:"UNK", rosterRole:"current", selectionStatus:"available" }];
  engine.getSelectablePlayers = () => [];
  const html = renderCareerMarketPanel({ career:{id:"c1",clubId:"<clube>"}, engine, getClubName:id => id });
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
});


test("renderiza formulários de contratação, venda e empréstimo com destinos disponíveis", () => {
  const html = renderCareerMarketPanel({
    career: { id: "c1", clubId: "clube-a" },
    engine: makeEngine(),
    transactions: [],
    getClubName: id => id === "clube-a" ? "Clube A" : "Clube B"
  });
  assert.match(html, /data-market-operation="buy"/);
  assert.match(html, /data-market-operation="sell"/);
  assert.match(html, /data-market-operation="loan"/);
  assert.match(html, /Livre D/);
  assert.match(html, /Clube B/);
  assert.match(html, /name="loanEndDate"/);
  assert.match(html, /name="fee"/);
});

test("oferece retorno de empréstimo apenas para jogador pertencente ao clube", () => {
  const html = renderCareerMarketPanel({
    career: { id: "c1", clubId: "clube-a" },
    engine: makeEngine(),
    transactions: [],
    getClubName: id => id
  });
  assert.match(html, /data-market-return-loan="p2"/);
  assert.match(html, /data-market-return-loan="p3"/);
  assert.doesNotMatch(html, /data-market-return-loan="p5"/);
});


test("mostra propostas dos clubes da IA com ações explícitas de aceitar e recusar", () => {
  const html = renderCareerMarketPanel({
    career: { id: "c1", clubId: "clube-a" },
    engine: makeEngine(),
    transactions: [],
    offers: [{
      id: "offer-1",
      status: "pending",
      playerName: "Atacante A",
      fromClubId: "clube-b",
      fee: 125000,
      expiresDate: "2027-02-01"
    }],
    getClubName: id => id === "clube-b" ? "Clube B" : "Clube A"
  });
  assert.match(html, /Propostas recebidas dos clubes da IA/);
  assert.match(html, /data-global-market-offer="accept"/);
  assert.match(html, /data-global-market-offer="reject"/);
  assert.match(html, /Atacante A/);
  assert.match(html, /Clube B/);
});


test("mostra movimentações globais da IA no histórico do mercado", () => {
  const html = renderCareerMarketPanel({
    career: { id: "c1", clubId: "clube-a" },
    engine: makeEngine(),
    globalTransactions: [{
      id: "ai-1",
      type: "transfer",
      playerName: "Meia contratado",
      fromClubId: "clube-b",
      toClubId: "clube-a",
      date: "2027-02-01",
      fee: 45000
    }],
    getClubName: id => id === "clube-b" ? "Clube B" : "Clube A"
  });
  assert.match(html, /Movimentações dos clubes da IA/);
  assert.match(html, /Meia contratado/);
  assert.match(html, /Clube B → Clube A/);
});
