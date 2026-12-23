const clone = value => JSON.parse(JSON.stringify(value));
const normalize = (message, source) => ({
  ...message,
  id: String(message.id),
  source: message.source ?? source,
  read: message.read === true,
  archived: message.archived === true
});

export function createCareerInbox({ career, storage } = {}) {
  if (!career?.id || typeof storage?.get !== "function" || typeof storage?.save !== "function") {
    throw new TypeError("Carreira e armazenamento são obrigatórios para a central de mensagens.");
  }
  let current = clone(career);
  const readCareer = () => {
    current = clone(storage.get(current.id) ?? current);
    return current;
  };
  const persist = changes => {
    const latest = readCareer();
    const saved = storage.save({ ...latest, ...changes, updatedAt: new Date().toISOString() });
    if (!saved.ok) return { ok: false, reason: saved.reason ?? "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, career: clone(current) };
  };
  const collect = () => {
    const latest = readCareer();
    const own = Array.isArray(latest.inboxMessages) ? latest.inboxMessages.map(item => normalize(item, "club")) : [];
    const contracts = Array.isArray(latest.contractPlayerMessages) ? latest.contractPlayerMessages.map(item => normalize(item, "contracts")) : [];
    const byId = new Map();
    for (const item of [...contracts, ...own]) {
      const previous = byId.get(item.id);
      byId.set(item.id, previous ? { ...previous, ...item, read: previous.read || item.read, archived: previous.archived || item.archived } : item);
    }
    return [...byId.values()].sort((a, b) => String(b.date ?? b.createdAt ?? "").localeCompare(String(a.date ?? a.createdAt ?? "")));
  };
  function getMessages({ archived = false } = {}) {
    return clone(collect().filter(item => item.archived === archived));
  }
  function getUnreadCount() {
    return collect().filter(item => !item.read && !item.archived).length;
  }
  function updateMessage(messageId, changes) {
    if (!messageId) return { ok: false, reason: "message-not-found" };
    const latest = readCareer();
    const own = Array.isArray(latest.inboxMessages) ? clone(latest.inboxMessages) : [];
    const contracts = Array.isArray(latest.contractPlayerMessages) ? clone(latest.contractPlayerMessages) : [];
    let found = false;
    const apply = rows => rows.map(item => {
      if (item.id !== messageId) return item;
      found = true;
      return { ...item, ...changes };
    });
    const nextOwn = apply(own), nextContracts = apply(contracts);
    if (!found) return { ok: false, reason: "message-not-found" };
    return persist({ inboxMessages: nextOwn, contractPlayerMessages: nextContracts });
  }
  function markRead(messageId) { return updateMessage(messageId, { read: true }); }
  function archive(messageId) { return updateMessage(messageId, { archived: true }); }
  function restore(messageId) { return updateMessage(messageId, { archived: false }); }
  function addMessage(message) {
    if (!message || !message.id || !message.title || !message.body) return { ok: false, reason: "invalid-message" };
    const latest = readCareer();
    const rows = Array.isArray(latest.inboxMessages) ? clone(latest.inboxMessages) : [];
    if (rows.some(item => item.id === message.id) || (latest.contractPlayerMessages ?? []).some(item => item.id === message.id)) {
      return { ok: true, duplicate: true, career: clone(latest) };
    }
    rows.push({ ...message, source: message.source ?? "club", read: false, archived: false, createdAt: message.createdAt ?? new Date().toISOString() });
    return persist({ inboxMessages: rows.slice(-200) });
  }
  return Object.freeze({ getMessages, getUnreadCount, markRead, archive, restore, addMessage });
}
