const clone = value => JSON.parse(JSON.stringify(value));
const clamp = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function createCareerManagerMorale({ career, storage } = {}) {
  if (!career?.id || typeof storage?.get !== "function" || typeof storage?.save !== "function") {
    throw new TypeError("Carreira e armazenamento são obrigatórios para a moral do manager.");
  }
  let current = clone(career);
  const read = () => { current = clone(storage.get(current.id) ?? current); return current; };
  const profile = () => {
    const state = read().managerMorale ?? {};
    return {
      board: clamp(state.board ?? 70),
      supporters: clamp(state.supporters ?? 70),
      squad: clamp(state.squad ?? 70),
      lowBoardMatches: Math.max(0, Number(state.lowBoardMatches) || 0),
      dismissed: state.dismissed === true,
      history: Array.isArray(state.history) ? clone(state.history) : []
    };
  };
  function save(next) {
    const latest = read();
    const saved = storage.save({ ...latest, managerMorale: next, updatedAt: new Date().toISOString() });
    if (!saved.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, career: clone(current), morale: profile() };
  }
  function adjust({ area, delta, reason, date = null } = {}) {
    if (!["board", "supporters", "squad"].includes(area) || !Number.isFinite(delta) || !reason || (date !== null && !validDate(date))) {
      return { ok: false, reason: "invalid-adjustment" };
    }
    const state = profile();
    const previous = state[area], value = clamp(previous + delta);
    const next = { ...state, [area]: value, history: [...state.history, { area, previous, value, delta: value - previous, reason, date }].slice(-100) };
    const saved = save(next);
    return saved.ok ? { ...saved, area, previous, value, change: value - previous } : saved;
  }
  function recordMatch({ matchId, date, outcome, competition = "Competição" } = {}) {
    if (!matchId || !validDate(date) || !["win", "draw", "loss"].includes(outcome)) return { ok: false, reason: "invalid-match" };
    const state = profile();
    if (state.history.some(item => item.matchId === matchId)) return { ok: true, duplicate: true, morale: state };
    const boardDelta = outcome === "win" ? 2 : outcome === "loss" ? -5 : -1;
    const supportersDelta = outcome === "win" ? 5 : outcome === "loss" ? -4 : 1;
    const nextBoard = clamp(state.board + boardDelta);
    const lowBoardMatches = nextBoard < 25 ? state.lowBoardMatches + 1 : 0;
    const dismissed = state.dismissed || (nextBoard <= 10 && lowBoardMatches >= 3);
    const history = [...state.history, { matchId, date, outcome, competition, area: "match", boardDelta, supportersDelta }].slice(-100);
    const next = {
      ...state, board: nextBoard, supporters: clamp(state.supporters + supportersDelta),
      squad: clamp(state.squad + (outcome === "win" ? 2 : outcome === "loss" ? -2 : 0)),
      lowBoardMatches, dismissed, history
    };
    const saved = save(next);
    return saved.ok ? { ...saved, dismissed, warning: nextBoard <= 25, morale: profile() } : saved;
  }
  return Object.freeze({ getProfile: profile, adjust, recordMatch });
}
