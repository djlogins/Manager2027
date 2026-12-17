const STORAGE_KEY = "manager2027.careers";
const STORAGE_VERSION = 2;
const MAX_CAREER_SLOTS = 5;

function normalizeCareers(careers) {
  const used = new Set();
  return careers.map(career => {
    if (!career || typeof career.id !== "string") return null;
    let slot = Number.isInteger(career.slot) && career.slot >= 1 && career.slot <= MAX_CAREER_SLOTS ? career.slot : null;
    if (!slot || used.has(slot)) slot = [1, 2, 3, 4, 5].find(value => !used.has(value));
    if (!slot) return null;
    used.add(slot);
    return { ...career, slot };
  }).filter(Boolean);
}

function readStore() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return { version: STORAGE_VERSION, careers: [] };
    const parsed = JSON.parse(raw);
    if (![1, STORAGE_VERSION].includes(parsed?.version) || !Array.isArray(parsed.careers)) return { version: STORAGE_VERSION, careers: [] };
    return { version: STORAGE_VERSION, careers: normalizeCareers(parsed.careers) };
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
    list() { return readStore().careers; },
    get(careerId) { return readStore().careers.find(career => career.id === careerId) ?? null; },
    save(career) {
      if (!career || typeof career.id !== "string" || !career.id) return { ok: false, reason: "invalid-career" };
      const store = readStore();
      const index = store.careers.findIndex(item => item.id === career.id);
      const existing = index >= 0 ? store.careers[index] : null;
      const slot = existing?.slot ?? [1, 2, 3, 4, 5].find(value => !store.careers.some(item => item.slot === value));
      if (!slot) return { ok: false, reason: "no-free-slot" };
      const savedCareer = { ...career, slot };
      if (index >= 0) store.careers[index] = savedCareer;
      else store.careers.push(savedCareer);
      const ok = writeStore(store);
      return { ok, reason: ok ? null : "storage-unavailable", career: ok ? savedCareer : null, slot };
    },
    remove(careerId) {
      const store = readStore();
      store.careers = store.careers.filter(career => career.id !== careerId);
      return writeStore(store);
    }
  });
}
