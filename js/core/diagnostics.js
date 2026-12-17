export function runDiagnostics({ registry, events }) {
  const checks = [
    ["Núcleo central carregado", true],
    ["Registro de módulos disponível", typeof registry.register === "function"],
    ["Sistema de eventos disponível", typeof events.emit === "function"],
    ["Módulo de diagnóstico conectado", registry.has("system-health")],
    ["JavaScript modular ativo", true]
  ];
  return checks.map(([label, passed]) => ({ label, passed }));
}