import test from "node:test";
import assert from "node:assert/strict";
import { createCareerStorage } from "../js/core/career-storage.js";

function mockStorage(initial = null) {
  const data = new Map();
  if (initial) data.set("manager2027.careers", JSON.stringify(initial));
  globalThis.localStorage = {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, String(value)); }
  };
  return data;
}

test("preserves an existing legacy career in slot 1", () => {
  mockStorage({ version: 1, careers: [{ id: "main", managerName: "Treinador", competitionId: "carioca-2027", clubId: "vasco" }] });
  const storage = createCareerStorage();
  assert.equal(storage.get("main").slot, 1);
});

test("limits storage to five independent slots and reuses a deleted slot", () => {
  mockStorage();
  const storage = createCareerStorage();
  for (let i = 1; i <= 5; i++) {
    const saved = storage.save({ id: `career-${i}`, managerName: `Manager ${i}` });
    assert.equal(saved.ok, true);
    assert.equal(saved.slot, i);
  }
  assert.equal(storage.save({ id: "career-6" }).reason, "no-free-slot");
  assert.equal(storage.remove("career-3"), true);
  const next = storage.save({ id: "career-6" });
  assert.equal(next.ok, true);
  assert.equal(next.slot, 3);
  assert.equal(storage.list().length, 5);
});

test("updates an existing career without moving its slot", () => {
  mockStorage();
  const storage = createCareerStorage();
  storage.save({ id: "career-1", managerName: "Original" });
  const updated = storage.save({ id: "career-1", managerName: "Updated", matchResults: [{ matchId: "m1" }] });
  assert.equal(updated.slot, 1);
  assert.equal(storage.get("career-1").managerName, "Updated");
  assert.equal(storage.get("career-1").matchResults.length, 1);
});

test("grava e recupera carreiras com armazenamento compactado", () => {
  mockStorage();
  const storage = createCareerStorage();
  const career = {
    id: "career-compressed",
    managerName: "Treinador",
    globalFootballState: {
      version: 2,
      fixtureSchedule: Object.fromEntries(Array.from({ length: 1200 }, (_, index) => [
        `match-${index}`, "2026-10-16"
      ])),
      competitions: {
        "belgium-cup": {
          results: Array.from({ length: 500 }, (_, index) => ({
            matchId: `match-${index}`, homeGoals: 2, awayGoals: 1, source: "global-ai"
          }))
        }
      }
    }
  };
  const saved = storage.save(career);
  assert.equal(saved.ok, true);
  assert.deepEqual(storage.get(career.id), { ...career, slot: 1 });
});

test("compactação preserva texto UTF-8 e reinicia o dicionário sem corromper dados", () => {
  mockStorage();
  const storage = createCareerStorage();
  const career = {
    id: "career-lzw-reset",
    managerName: "Técnico — São Paulo",
    payload: Array.from({ length: 9000 }, (_, index) => ({
      id: index,
      label: "Partida da temporada 2026/27 — competição internacional",
      date: "2026-10-16",
      status: "played"
    }))
  };
  assert.equal(storage.save(career).ok, true);
  assert.deepEqual(storage.get(career.id), { ...career, slot: 1 });
});


test("não sobrescreve armazenamento ilegível", () => {
  const data = mockStorage();
  data.set("manager2027.careers", "manager2027.lzw1:conteudo-corrompido");
  const storage = createCareerStorage();
  assert.deepEqual(storage.list(), []);
  assert.equal(storage.getStatus().corrupted, true);
  assert.equal(storage.save({ id: "new-career" }).reason, "corrupted-store");
  assert.equal(data.get("manager2027.careers"), "manager2027.lzw1:conteudo-corrompido");
});

test("mantém backup do último salvamento antes de gravar JSON sem compactação", () => {
  const data = mockStorage();
  const storage = createCareerStorage();
  assert.equal(storage.save({ id: "career-backup", managerName: "Primeira" }).ok, true);
  const firstRaw = data.get("manager2027.careers");
  assert.ok(firstRaw.startsWith("{"));
  assert.equal(storage.save({ id: "career-backup", managerName: "Segunda" }).ok, true);
  assert.equal(data.get("manager2027.careers.backup"), firstRaw);
  assert.equal(storage.get("career-backup").managerName, "Segunda");
});


test("recupera automaticamente o último salvamento válido do backup", () => {
  const data = mockStorage();
  const validStore = { version: 2, careers: [{ id: "belgium-career", managerName: "Treinador", clubId: "club-belgium", globalFootballState: { fixtureSchedule: { m1: "2026-10-02" }, results: [{ matchId: "m1", homeGoals: 1, awayGoals: 0 }] } }] };
  const backupRaw = JSON.stringify(validStore);
  data.set("manager2027.careers", "manager2027.lzw1:conteudo-corrompido");
  data.set("manager2027.careers.backup", backupRaw);
  const storage = createCareerStorage();
  assert.equal(storage.get("belgium-career").managerName, "Treinador");
  assert.equal(storage.get("belgium-career").globalFootballState.results[0].matchId, "m1");
  assert.equal(storage.getStatus().corrupted, false);
  assert.equal(storage.getStatus().recoveredFromBackup, true);
  assert.equal(data.get("manager2027.careers"), backupRaw);
});
