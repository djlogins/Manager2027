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

function readStore() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return { version: STORAGE_VERSION, careers: [] };
    const parsed = JSON.parse(raw.startsWith(COMPRESSED_PREFIX) ? decodeCompressed(raw) : raw);
    if (![1, STORAGE_VERSION].includes(parsed?.version) || !Array.isArray(parsed.careers)) return { version: STORAGE_VERSION, careers: [] };
    return { version: STORAGE_VERSION, careers: normalizeCareers(parsed.careers) };
  } catch {
    return { version: STORAGE_VERSION, careers: [] };
  }
}

function writeStore(store) {
  try {
    if (!globalThis.localStorage) return false;
    const serialized = JSON.stringify(store);
    const compressed = encodeCompressed(serialized);
    globalThis.localStorage.setItem(STORAGE_KEY, compressed.length < serialized.length ? compressed : serialized);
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
