import test from "node:test";
import assert from "node:assert/strict";
import { createCareerPlayerMorale, getMoraleLabel, applyPlayerMorale } from "../js/core/career-player-morale.js";

function fixture() {
  let career = { id: "save" };
  const storage = {
    get: () => structuredClone(career),
    save: value => { career = structuredClone(value); return { ok: true, career: structuredClone(career) }; }
  };
  return { storage, engine: createCareerPlayerMorale({ career, storage }) };
}

test("moral começa em nível neutro e respeita a escala de 0 a 100", () => {
  const x = fixture();
  assert.equal(x.engine.get("p1"), 70);
  assert.equal(getMoraleLabel(70).label, "Neutra");
});

test("ajustes de moral são persistidos e limitados", () => {
  const x = fixture();
  assert.equal(x.engine.adjust({ playerId: "p1", delta: 50, date: "2027-01-01" }).value, 100);
  assert.equal(x.engine.adjust({ playerId: "p1", delta: -150, date: "2027-01-02" }).value, 0);
});

test("participação e desempenho influenciam a moral", () => {
  const x = fixture();
  assert.equal(x.engine.recordParticipation({ playerId: "p1", minutes: 90, rating: 8.5, date: "2027-01-01" }).value, 75);
  assert.equal(x.engine.recordParticipation({ playerId: "p2", minutes: 0, date: "2027-01-01" }).value, 68);
});

test("reação contratual modifica a moral", () => {
  const x = fixture();
  assert.equal(x.engine.recordContractReaction({ playerId: "p1", reaction: "angry", date: "2027-01-01" }).value, 58);
});

test("moral é atualizada em lote após a partida e o processamento é idempotente", () => {
  const x = fixture();
  const first = x.engine.recordMatch({ matchId: "match-1", date: "2027-01-02", players: [{ playerId: "starter", minutes: 90, rating: 8.2 }, { playerId: "unused", minutes: 0, rating: null }] });
  assert.equal(first.ok, true);
  assert.equal(x.engine.get("starter"), 75);
  assert.equal(x.engine.get("unused"), 68);
  const again = x.engine.recordMatch({ matchId: "match-1", date: "2027-01-02", players: [{ playerId: "starter", minutes: 90, rating: 8.2 }] });
  assert.equal(again.alreadyProcessed, true);
  assert.equal(x.engine.get("starter"), 75);
});

test("prazo curto de contrato e salário abaixo da expectativa reduzem a moral gradualmente", () => {
  const x = fixture();
  const first = x.engine.evaluateContext({ date: "2027-01-01", players: [{ playerId: "p1", contract: { endDate: "2027-05-01", monthlyWage: 5000 }, player: { expectedMonthlyWage: 10000 }, hasPendingOffer: false }] });
  assert.equal(first.ok, true);
  assert.equal(x.engine.get("p1"), 68);
  const second = x.engine.evaluateContext({ date: "2027-01-05", players: [{ playerId: "p1", contract: { endDate: "2027-05-01", monthlyWage: 5000 }, player: { expectedMonthlyWage: 10000 }, hasPendingOffer: false }] });
  assert.equal(second.changed, false);
  assert.equal(x.engine.get("p1"), 68);
});

test("moral altera discretamente a força efetiva do atleta sem modificar o cadastro original", () => {
  const player = { id: "p1", overall: 80 };
  const low = applyPlayerMorale(player, 20), high = applyPlayerMorale(player, 100);
  assert.ok(low.overall < player.overall);
  assert.ok(high.overall > player.overall);
  assert.equal(player.overall, 80);
});
