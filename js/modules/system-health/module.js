export const systemHealthModule = {
  id: "system-health",
  name: "Diagnóstico do sistema",
  version: "0.1.0",
  init({ events }) {
    events.emit("system:module-ready", { id: this.id, name: this.name });
  }
};