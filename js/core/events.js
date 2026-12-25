// Comunicação desacoplada entre módulos.
export function createEventBus() {
  const listeners = new Map();
  return Object.freeze({
    on(eventName, callback) {
      if (typeof callback !== "function") throw new Error("O ouvinte precisa ser uma função.");
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(callback);
      return () => listeners.get(eventName)?.delete(callback);
    },
    emit(eventName, payload) {
      for (const callback of listeners.get(eventName) ?? []) callback(payload);
    }
  });
}