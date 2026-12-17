const STORAGE_KEY = "manager2027.careers";
const STORAGE_VERSION = 1;

function readStore() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return { version: STORAGE_VERSION, careers: [] };
    const parsed = JSON.parse(raw);
    if (parsed?.version !== STORAGE_VERSION || !Array.isArray(parsed.careers)) {
      return { version: STORAGE_VERSION, careers: [] };
    }
    return parsed;
  } catch {
    return { version: STORAGE_VERSION, careers: [] };
  }
}

function writeStore(store) {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function createCareerStorage() {
  return Object.freeze({
    list() {
      return readStore().careers;
    },
    get(careerId) {
      return readStore().careers.find(career => career.id === careerId) ?? null;
    },
    save(career) {
      if (!career || typeof career.id !== "string" || !career.id) {
        return { ok: false, reason: "invalid-career" };
      }
      const store = readStore();
      const index = store.careers.findIndex(item => item.id === career.id);
      if (index >= 0) store.careers[index] = career;
      else store.careers.push(career);
      const ok = writeStore(store);
      return { ok, reason: ok ? null : "storage-unavailable" };
    },
    remove(careerId) {
      const store = readStore();
      store.careers = store.careers.filter(career => career.id !== careerId);
      return writeStore(store);
    }
  });
}
