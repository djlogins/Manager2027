// Estado em memória da sessão. Persistência de carreira será um módulo próprio.
export function createGameState() {
  let state = Object.freeze({ status: "booting", career: null });
  return Object.freeze({
    get() { return state; },
    setStatus(status) { state = Object.freeze({ ...state, status }); },
    setCareer(career) { state = Object.freeze({ ...state, career }); }
  });
}