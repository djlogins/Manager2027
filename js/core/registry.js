// Registro central: módulos se identificam e são consultados por chave.
export function createRegistry() {
  const modules = new Map();
  return Object.freeze({
    register(key, module) {
      if (typeof key !== "string" || !key.trim()) throw new Error("Chave de módulo inválida.");
      if (!module || typeof module !== "object") throw new Error(`Módulo inválido: ${key}`);
      if (modules.has(key)) throw new Error(`Módulo já registrado: ${key}`);
      modules.set(key, Object.freeze({ ...module }));
    },
    get(key) { return modules.get(key) ?? null; },
    has(key) { return modules.has(key); },
    list() { return [...modules.keys()]; }
  });
}