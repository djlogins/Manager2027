// Motor determinístico de datas do Manager2027.
// A federação define o formato e os confrontos; o jogo define as datas simuladas.
function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0,10);
}

function dayDifference(a, b) {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
}

export function scheduleFixtures(fixtures, options = {}) {
  const { startDate, intervalDays = 4, roundIntervals = [], minRestDays = 3, reservedDates = [], existingFixtures = [] } = options;
  if (!Array.isArray(fixtures)) return [];
  if (fixtures.length && fixtures.every(match => match.date && match.dateSource === "official-base")) return fixtures.map(match => ({ ...match }));
  if (!startDate) return fixtures.map(match => ({ ...match }));
  const occupied = new Map();
  for (const match of existingFixtures) {
    if (!match.date) continue;
    for (const clubId of [match.home, match.away]) {
      const dates = occupied.get(clubId) ?? [];
      dates.push(match.date);
      occupied.set(clubId, dates);
    }
  }
  const rounds = [...new Set(fixtures.map(match => match.round))].sort((a,b) => a-b);
  const scheduled = [];
  let cursor = startDate;
  for (let roundIndex = 0; roundIndex < rounds.length; roundIndex++) {
    const round = rounds[roundIndex];
    const roundMatches = fixtures.filter(match => match.round === round);
    let attempts = 0;
    while (attempts < 120) {
      const conflictsWithReservation = reservedDates.includes(cursor);
      const conflictsWithClub = roundMatches.some(match => [match.home,match.away].some(clubId =>
        (occupied.get(clubId) ?? []).some(date => Math.abs(dayDifference(date,cursor)) < minRestDays)
      ));
      if (!conflictsWithReservation && !conflictsWithClub) break;
      cursor = addDays(cursor,1);
      attempts++;
    }
    for (const match of roundMatches) {
      const scheduledMatch = { ...match, date: cursor, dateSource: "game-generated" };
      scheduled.push(scheduledMatch);
      for (const clubId of [match.home,match.away]) {
        const dates = occupied.get(clubId) ?? [];
        dates.push(cursor);
        occupied.set(clubId,dates);
      }
    }
    cursor = addDays(cursor,roundIntervals[roundIndex] ?? intervalDays);
  }
  return scheduled;
}
