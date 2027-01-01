const STORAGE_KEY = "manager2027.careers";
const STORAGE_VERSION = 2;
const MAX_CAREER_SLOTS = 5;

const COMPRESSED_PREFIX = "manager2027.lzw1:";

function encodeCompressed(text) {
  const bytes = new TextEncoder().encode(text);
  const dictionary = new Map();
  let nextCode = 256;
  let phrase = "";
  const codes = [];
  for (const byte of bytes) {
    const character = String.fromCharCode(byte);
    const combined = phrase + character;
    if (phrase && dictionary.has(combined)) {
      phrase = combined;
      continue;
    }
    if (phrase) {
      codes.push(dictionary.get(phrase) ?? phrase.charCodeAt(0));
      if (nextCode < 65535) dictionary.set(combined, nextCode++);
      else {
        codes.push(65535);
        dictionary.clear();
        nextCode = 256;
      }
    }
    phrase = character;
  }
  if (phrase) codes.push(dictionary.get(phrase) ?? phrase.charCodeAt(0));
  return COMPRESSED_PREFIX + codes.map(code => String.fromCharCode(code)).join("");
}

function decodeCompressed(value) {
  const codes = Array.from(value.slice(COMPRESSED_PREFIX.length), character => character.charCodeAt(0));
  if (!codes.length) return "";
  let dictionary = Array.from({ length: 256 }, (_, index) => String.fromCharCode(index));
  let nextCode = 256;
  let previous = dictionary[codes.shift()];
  let output = [previous];
  for (const code of codes) {
    if (code === 65535) {
      dictionary = Array.from({ length: 256 }, (_, index) => String.fromCharCode(index));
      nextCode = 256;
      previous = "";
      continue;
    }
    const entry = dictionary[code] ?? (previous ? previous + previous[0] : "");
    if (!entry) continue;
    output.push(entry);
    if (previous && nextCode < 65535) dictionary[nextCode++] = previous + entry[0];
    previous = entry;
  }
  const binary = output.join("");
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}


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

const BACKUP_KEY = "manager2027.careers.backup";
let recoveredFromBackupInSession = false;

function parseStoreRaw(raw) {
  if (!raw) return null;
  const decoded = raw.startsWith(COMPRESSED_PREFIX) ? decodeCompressed(raw) : raw;
  const parsed = JSON.parse(decoded);
  if (![1, STORAGE_VERSION].includes(parsed?.version) || !Array.isArray(parsed.careers)) return null;
  return { version: STORAGE_VERSION, careers: normalizeCareers(parsed.careers) };
}

function readStore() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return { version: STORAGE_VERSION, careers: [], corrupted: false, recoveredFromBackup: false };
    try {
      const parsed = parseStoreRaw(raw);
      if (parsed) return { ...parsed, corrupted: false, recoveredFromBackup: false };
    } catch { /* tenta a cópia de segurança antes de declarar perda */ }
    const backup = globalThis.localStorage?.getItem(BACKUP_KEY);
    if (backup) {
      try {
        const parsedBackup = parseStoreRaw(backup);
        if (parsedBackup) {
          // Restaura os bytes originais da última cópia válida sem reserializar a carreira.
          globalThis.localStorage.setItem(STORAGE_KEY, backup);
          recoveredFromBackupInSession = true;
          return { ...parsedBackup, corrupted: false, recoveredFromBackup: true };
        }
      } catch { /* backup também ilegível */ }
    }
    return { version: STORAGE_VERSION, careers: [], corrupted: true, recoveredFromBackup: false, reason: "unreadable-store" };
  } catch (error) {
    return { version: STORAGE_VERSION, careers: [], corrupted: true, recoveredFromBackup: false, reason: "unreadable-store", error };
  }
}
function writeStore(store) {
  try {
    if (!globalThis.localStorage) return false;
    const serialized = JSON.stringify(store);
    const previous = globalThis.localStorage.getItem(STORAGE_KEY);
    if (previous) globalThis.localStorage.setItem(BACKUP_KEY, previous);
    globalThis.localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}
export function createCareerStorage() {
  return Object.freeze({
    list() { return readStore().careers; },
    getStatus() { const store = readStore(); return { corrupted: Boolean(store.corrupted), recoveredFromBackup: Boolean(store.recoveredFromBackup || recoveredFromBackupInSession), reason: store.reason ?? null }; },
    get(careerId) { return readStore().careers.find(career => career.id === careerId) ?? null; },
    save(career) {
      if (!career || typeof career.id !== "string" || !career.id) return { ok: false, reason: "invalid-career" };
      const store = readStore();
      if (store.corrupted) return { ok: false, reason: "corrupted-store" };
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
      if (store.corrupted) return false;
      store.careers = store.careers.filter(career => career.id !== careerId);
      return writeStore(store);
    }
  });
}
