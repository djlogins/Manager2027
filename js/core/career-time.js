function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function addCalendarDays(dateString, days = 1) {
  if (!isValidDate(dateString) || !Number.isInteger(days)) return null;
  const date = new Date(dateString + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function normalizeEvents(matches, date) {
  return matches
    .filter(match => match && match.date === date && match.status !== "played")
    .map(match => ({
      id: match.id,
      type: "match",
      title: "Partida programada",
      home: match.homeName ?? match.home ?? "Mandante",
      away: match.awayName ?? match.away ?? "Visitante",
      competitionId: match.competitionId ?? null,
      round: match.round ?? null,
      status: "awaiting-result"
    }));
}

function normalizeCalendarEvents(events, date) {
  return (Array.isArray(events) ? events : [])
    .filter(event => event && event.date <= date && (event.endDate ?? event.date) >= date && event.status !== "cancelled")
    .map(event => ({
      id: event.id,
      type: event.type ?? "event",
      title: event.title ?? event.competitionName ?? "Compromisso",
      home: event.homeName ?? event.home ?? null,
      away: event.awayName ?? event.away ?? null,
      competitionId: event.competitionId ?? null,
      round: event.round ?? null,
      status: event.status === "completed" ? "completed" : event.type === "match" ? "awaiting-result" : "scheduled",
      date: event.date,
      endDate: event.endDate ?? event.date
    }))
    .filter(event => typeof event.id === "string" && event.id);
}

export function createCareerTime({ career, storage, getMatches = () => [], getCalendarEvents = () => [], processAdvancement = null } = {}) {
  if (!career || typeof career.id !== "string" || !career.id) {
    throw new TypeError("Uma carreira válida é necessária para criar o motor de tempo.");
  }
  if (!storage || typeof storage.get !== "function" || typeof storage.save !== "function") {
    throw new TypeError("O armazenamento da carreira é obrigatório.");
  }

  let currentCareer = career;

  function readCareer() {
    currentCareer = storage.get(currentCareer.id) ?? currentCareer;
    return currentCareer;
  }

  function currentDate() {
    const saved = readCareer();
    return isValidDate(saved.currentDate) ? saved.currentDate : "2027-01-01";
  }

  function getMatchesSafely() {
    const matches = getMatches();
    return Array.isArray(matches) ? matches : [];
  }

  function getEventsForDate(date, matches = getMatchesSafely(), careerOverride = null) {
    let calendarEvents = [];
    try {
      const supplied = getCalendarEvents(date, careerOverride);
      calendarEvents = Array.isArray(supplied) ? supplied : [];
    } catch {
      calendarEvents = [];
    }
    const merged = new Map();
    for (const event of normalizeEvents(matches, date)) merged.set(event.id, event);
    for (const event of normalizeCalendarEvents(calendarEvents, date)) merged.set(event.id, event);
    return [...merged.values()].sort((a, b) => String(a.title).localeCompare(String(b.title), "pt-BR") || String(a.id).localeCompare(String(b.id)));
  }

  function getDayPreview() {
    const fromDate = currentDate();
    const toDate = addCalendarDays(fromDate, 1);
    const events = getEventsForDate(toDate);
    return Object.freeze({
      fromDate,
      toDate,
      events,
      hasEvents: events.length > 0,
      matchCount: events.filter(event => event.type === "match").length
    });
  }

  function getNextMatch() {
    const today = currentDate();
    return getMatchesSafely()
      .filter(match => match && match.status !== "played" && isValidDate(match.date) && match.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id)))[0] ?? null;
  }

  function applyAdvancement(saved, fromDate, toDate) {
    if (typeof processAdvancement !== "function") return { ok: true, career: saved };
    const result = processAdvancement(saved, { fromDate, toDate });
    if (result?.ok === false) return { ok: false, reason: result.reason ?? "development-failed" };
    return { ok: true, career: result?.career ?? result ?? saved };
  }

  function advanceUntilNextMatch({ confirmed = false } = {}) {
    if (readCareer().managerRetirement?.retired === true) return { ok: false, reason: "manager-retired" };
    const fromDate = currentDate();
    const nextMatch = getNextMatch();
    if (!nextMatch) return { ok: false, reason: "no-upcoming-match" };
    if (nextMatch.date <= fromDate) return { ok: false, reason: "match-is-today", match: nextMatch };
    const preview = { fromDate, toDate: nextMatch.date, match: { ...nextMatch } };
    if (!confirmed) return { ok: false, reason: "confirmation-required", preview };
    const matches = getMatchesSafely();
    const summaries = [];
    let cursor = fromDate;
    while (cursor < nextMatch.date) {
      const pending = matches.filter(match => match && match.date === cursor && match.status !== "played");
      if (pending.length) return { ok: false, reason: "pending-intermediate-match", matches: pending, preview };
      cursor = addCalendarDays(cursor, 1);
      if (!cursor) return { ok: false, reason: "invalid-target-date", preview };
      const events = getEventsForDate(cursor, matches);
      summaries.push({ date: cursor, events: events.map(event => ({ ...event })), eventCount: events.length, matchCount: events.filter(event => event.type === "match").length, processedAt: new Date().toISOString() });
    }
    const saved = readCareer();
    const progressed = applyAdvancement(saved, fromDate, nextMatch.date);
    if (!progressed.ok) return { ok: false, reason: progressed.reason, preview };
    const updatedSummaries = summaries.map(summary => {
      const events = getEventsForDate(summary.date, matches, progressed.career);
      return {
        ...summary,
        events: events.map(event => ({ ...event })),
        eventCount: events.length,
        matchCount: events.filter(event => event.type === "match").length
      };
    });
    const base = progressed.career;
    const updated = { ...base, currentDate: nextMatch.date, season: Number(nextMatch.date.slice(0, 4)), lastAdvancedDate: nextMatch.date, dayHistory: [...(Array.isArray(base.dayHistory) ? base.dayHistory : []), ...updatedSummaries], updatedAt: new Date().toISOString() };
    const result = storage.save(updated);
    if (!result.ok) return { ok: false, reason: "storage-unavailable", preview };
    currentCareer = result.career;
    return { ok: true, career: result.career, summaries: updatedSummaries, daysAdvanced: updatedSummaries.length, match: { ...nextMatch } };
  }

  function advanceDay({ confirmed = false } = {}) {
    if (readCareer().managerRetirement?.retired === true) return { ok: false, reason: "manager-retired" };
    const preview = getDayPreview();
    const pendingToday = getMatchesSafely().filter(match => match && match.date === preview.fromDate && match.status !== "played");
    if (pendingToday.length) return { ok: false, reason: "pending-current-day-match", matches: pendingToday, preview };
    if (!confirmed) return { ok: false, reason: "confirmation-required", preview };

    const saved = readCareer();
    const progressed = applyAdvancement(saved, preview.fromDate, preview.toDate);
    if (!progressed.ok) return { ok: false, reason: progressed.reason, preview };
    const base = progressed.career;
    const events = getEventsForDate(preview.toDate, getMatchesSafely(), progressed.career);
    const summary = {
      date: preview.toDate,
      events: events.map(event => ({ ...event })),
      eventCount: events.length,
      matchCount: events.filter(event => event.type === "match").length,
      processedAt: new Date().toISOString()
    };
    const updated = {
      ...base,
      currentDate: preview.toDate,
      season: Number(preview.toDate.slice(0, 4)),
      lastAdvancedDate: preview.toDate,
      dayHistory: [...(Array.isArray(base.dayHistory) ? base.dayHistory : []), summary],
      updatedAt: new Date().toISOString()
    };
    const result = storage.save(updated);
    if (!result.ok) return { ok: false, reason: "storage-unavailable", preview };
    currentCareer = result.career;
    return { ok: true, career: result.career, summary };
  }

  return Object.freeze({
    getCareer: () => readCareer(),
    getCurrentDate: currentDate,
    getDayPreview,
    getNextMatch,
    getDayHistory: () => {
      const history = readCareer().dayHistory;
      return Array.isArray(history) ? [...history] : [];
    },
    advanceDay,
    advanceUntilNextMatch
  });
}
