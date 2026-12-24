import test from "node:test";
import assert from "node:assert/strict";
import { createCareerInbox } from "../js/core/career-inbox.js";

function fixture() {
  let career = { id: "inbox-save", contractPlayerMessages: [{ id: "contract-1", playerId: "p1", playerName: "Atleta", title: "Renovação", body: "Quero conversar.", date: "2027-01-02", read: false }] };
  const storage = {
    get: () => structuredClone(career),
    save: value => { career = structuredClone(value); return { ok: true, career: structuredClone(career) }; }
  };
  return { storage, inbox: createCareerInbox({ career, storage }), getCareer: () => structuredClone(career) };
}

test("central reúne mensagens contratuais e conta somente as não lidas ativas", () => {
  const x = fixture();
  assert.equal(x.inbox.getMessages().length, 1);
  assert.equal(x.inbox.getUnreadCount(), 1);
  assert.equal(x.inbox.getMessages()[0].source, "contracts");
});

test("marcar mensagem contratual como lida atualiza a origem persistida", () => {
  const x = fixture();
  assert.equal(x.inbox.markRead("contract-1").ok, true);
  assert.equal(x.inbox.getUnreadCount(), 0);
  assert.equal(x.getCareer().contractPlayerMessages[0].read, true);
});

test("arquivar e restaurar preserva a mensagem", () => {
  const x = fixture();
  assert.equal(x.inbox.archive("contract-1").ok, true);
  assert.equal(x.inbox.getMessages().length, 0);
  assert.equal(x.inbox.getMessages({ archived: true }).length, 1);
  assert.equal(x.inbox.restore("contract-1").ok, true);
  assert.equal(x.inbox.getMessages().length, 1);
});

test("novas mensagens são persistidas e IDs duplicados não criam cópias", () => {
  const x = fixture();
  const message = { id: "board-1", title: "Aviso", body: "A diretoria quer conversar.", date: "2027-01-03", source: "board" };
  assert.equal(x.inbox.addMessage(message).ok, true);
  assert.equal(x.inbox.addMessage(message).duplicate, true);
  assert.equal(x.inbox.getMessages().length, 2);
});
