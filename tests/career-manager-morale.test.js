import test from "node:test";
import assert from "node:assert/strict";
import { createCareerManagerMorale } from "../js/core/career-manager-morale.js";

function fixture() {
  let career = { id: "manager-save" };
  const storage = {
    get: () => structuredClone(career),
    save: value => { career = structuredClone(value); return { ok: true, career: structuredClone(career) }; }
  };
  return { morale: createCareerManagerMorale({ career, storage }), getCareer: () => structuredClone(career) };
}

test("moral inicial separa diretoria, torcida e elenco", () => {
  const x = fixture();
  assert.deepEqual([x.morale.getProfile().board, x.morale.getProfile().supporters, x.morale.getProfile().squad], [70, 70, 70]);
});

test("vitória e derrota afetam diretoria e torcida de formas diferentes", () => {
  const x = fixture();
  const win = x.morale.recordMatch({ matchId: "m1", date: "2027-01-01", outcome: "win", competition: "Carioca" });
  assert.equal(win.morale.board, 72);
  assert.equal(win.morale.supporters, 75);
  const loss = x.morale.recordMatch({ matchId: "m2", date: "2027-01-05", outcome: "loss" });
  assert.equal(loss.morale.board, 67);
  assert.equal(loss.morale.supporters, 71);
});

test("mesma partida não altera a moral duas vezes", () => {
  const x = fixture();
  x.morale.recordMatch({ matchId: "m1", date: "2027-01-01", outcome: "win" });
  const again = x.morale.recordMatch({ matchId: "m1", date: "2027-01-01", outcome: "loss" });
  assert.equal(again.duplicate, true);
  assert.equal(x.morale.getProfile().board, 72);
});

test("sequência persistente de resultados ruins pode levar à demissão", () => {
  const x = fixture();
  x.morale.adjust({ area: "board", delta: -50, reason: "Meta não cumprida", date: "2027-01-01" });
  x.morale.recordMatch({ matchId: "m1", date: "2027-01-02", outcome: "loss" });
  x.morale.recordMatch({ matchId: "m2", date: "2027-01-04", outcome: "loss" });
  const final = x.morale.recordMatch({ matchId: "m3", date: "2027-01-06", outcome: "loss" });
  assert.equal(final.dismissed, true);
  assert.equal(x.getCareer().managerMorale.dismissed, true);
});
