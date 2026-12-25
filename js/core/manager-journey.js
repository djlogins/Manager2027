const clone = value => JSON.parse(JSON.stringify(value));
const clamp = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

function initialState(career) {
  const clubId = career.clubId;
  return career.managerJourney ?? {
    version: 1,
    reputation: 50,
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    titles: 0,
    dismissed: false,
    retired: false,
    history: [{
      clubId,
      clubName: null,
      competitionId: career.competitionId,
      startedAt: career.currentDate ?? career.createdAt?.slice(0, 10) ?? "2027-01-01",
      endedAt: null,
      reason: "Primeiro trabalho da carreira"
    }],
    processedMatchIds: [],
    offers: [],
    objectives: [{
      id: "season-performance",
      season: Number(career.season) || 2027,
      title: "Construir uma campanha competitiva",
      description: "Conquistar resultados consistentes e manter a confiança da diretoria.",
      target: "season",
      status: "active"
    }]
  };
}

export function createManagerJourney({ career, storage, clubs = [], hasRoster = () => false } = {}) {
  if (!career?.id || typeof storage?.get !== "function" || typeof storage?.save !== "function") {
    throw new TypeError("Carreira e armazenamento são obrigatórios para a trajetória do treinador.");
  }
  let current = clone(career);
  const read = () => { current = clone(storage.get(current.id) ?? current); return current; };
  const clubName = id => clubs.find(club => club.id === id)?.name ?? id ?? "Clube";
  function persist(patch) {
    const latest = read();
    const saved = storage.save({ ...latest, ...patch, updatedAt: new Date().toISOString() });
    if (!saved?.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, career: clone(current), profile: getProfile() };
  }
  function getProfile() {
    const latest = read();
    const state = initialState(latest);
    const history = state.history.map(item => ({ ...item, clubName: item.clubName ?? clubName(item.clubId) }));
    const morale = latest.managerMorale ?? {};
    return {
      ...clone(state),
      history,
      reputation: clamp(state.reputation),
      currentClubName: clubName(latest.clubId),
      currentCompetitionId: latest.competitionId,
      boardConfidence: clamp(morale.board ?? 70),
      supportersConfidence: clamp(morale.supporters ?? 70),
      squadConfidence: clamp(morale.squad ?? 70),
      dismissed: state.dismissed === true || morale.dismissed === true,
      retired: state.retired === true || latest.managerRetirement?.retired === true
    };
  }
  function recordMatch({ matchId, outcome, date } = {}) {
    if (!matchId || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !["win", "draw", "loss"].includes(outcome)) {
      return { ok: false, reason: "invalid-match" };
    }
    const latest = read();
    const state = initialState(latest);
    if (state.processedMatchIds.includes(matchId)) return { ok: true, duplicate: true, profile: getProfile() };
    const delta = outcome === "win" ? 2 : outcome === "draw" ? 0 : -2;
    const next = {
      ...state,
      reputation: clamp(state.reputation + delta),
      matches: state.matches + 1,
      wins: state.wins + (outcome === "win" ? 1 : 0),
      draws: state.draws + (outcome === "draw" ? 1 : 0),
      losses: state.losses + (outcome === "loss" ? 1 : 0),
      processedMatchIds: [...state.processedMatchIds, matchId].slice(-300)
    };
    return persist({ managerJourney: next });
  }
  function consultOffers({ date = null } = {}) {
    const latest = read();
    const state = initialState(latest);
    const reputation = clamp(state.reputation);
    if (state.retired || latest.managerRetirement?.retired) return { ok: false, reason: "manager-retired" };
    if (state.dismissed || latest.managerMorale?.dismissed) {
      if (reputation < 15) return { ok: false, reason: "reputation-too-low" };
    } else if (reputation < 65) {
      return { ok: false, reason: "reputation-too-low" };
    }
    const eligible = clubs
      .filter(club => club.id !== latest.clubId && club.competitionIds?.includes(latest.competitionId) && hasRoster(club.id))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    const count = reputation >= 85 ? 3 : reputation >= 65 ? 2 : 1;
    const offers = eligible.slice(0, count).map((club, index) => ({
      id: `manager-offer-${latest.id}-${club.id}-${state.matches}`,
      clubId: club.id,
      clubName: club.name,
      competitionId: latest.competitionId,
      reputationRequired: reputation,
      status: "pending",
      receivedAt: date ?? latest.currentDate ?? "2027-01-01"
    }));
    const next = { ...state, offers: [...state.offers.filter(offer => offer.status !== "pending"), ...offers].slice(-20) };
    const saved = persist({ managerJourney: next });
    return saved.ok ? { ...saved, offers } : saved;
  }
  function respondToOffer({ offerId, decision, date = null } = {}) {
    if (!offerId || !["accepted", "rejected"].includes(decision)) return { ok: false, reason: "invalid-decision" };
    const latest = read();
    const state = initialState(latest);
    if (state.retired || latest.managerRetirement?.retired) return { ok: false, reason: "manager-retired" };
    const offer = state.offers.find(item => item.id === offerId && item.status === "pending");
    if (!offer) return { ok: false, reason: "offer-not-pending" };
    if (decision === "rejected") {
      const next = { ...state, offers: state.offers.map(item => item.id === offerId ? { ...item, status: "rejected", respondedAt: date } : item) };
      return persist({ managerJourney: next });
    }
    const destination = clubs.find(club => club.id === offer.clubId);
    if (!destination || !destination.competitionIds?.includes(latest.competitionId) || !hasRoster(destination.id)) {
      return { ok: false, reason: "club-no-longer-eligible" };
    }
    const currentHistory = state.history.map(item => item.endedAt ? item : { ...item, endedAt: date ?? latest.currentDate ?? null, reason: state.dismissed ? "Fim do vínculo" : "Aceitou proposta de outro clube" });
    const nextHistory = [...currentHistory, {
      clubId: destination.id,
      clubName: destination.name,
      competitionId: latest.competitionId,
      startedAt: date ?? latest.currentDate ?? "2027-01-01",
      endedAt: null,
      reason: "Novo desafio profissional"
    }];
    const next = {
      ...state,
      reputation: clamp(state.reputation + 3),
      dismissed: false,
      history: nextHistory,
      offers: state.offers.map(item => item.id === offerId ? { ...item, status: "accepted", respondedAt: date } : item)
    };
    const managerMorale = { board: 70, supporters: 70, squad: 70, lowBoardMatches: 0, dismissed: false, history: [] };
    const clubWorldState = latest.clubWorldState?.version === 1 ? {
      ...latest.clubWorldState,
      managerClubId: destination.id,
      updatedAt: new Date().toISOString(),
      clubs: Object.fromEntries(Object.entries(latest.clubWorldState.clubs ?? {}).map(([id, clubState]) => [id, {
        ...clubState,
        management: { ...(clubState.management ?? {}), controlMode: id === destination.id ? "human" : "computer" },
        finance: { ...(clubState.finance ?? {}), operationalState: id === destination.id ? "legacy-career-finance" : "not-initialized" },
        departments: { ...(clubState.departments ?? {}), contracts: id === destination.id ? "legacy-career-finance" : "not-initialized", training: id === destination.id ? "legacy-career-training" : "not-initialized", staff: id === destination.id ? "legacy-career-training" : "not-initialized" }
      }]))
    } : latest.clubWorldState;
    const saved = storage.save({
      ...latest,
      clubId: destination.id,
      managerJourney: next,
      managerMorale,
      clubWorldState,
      clubFinanceState: latest.clubFinanceState,
      updatedAt: new Date().toISOString()
    });
    if (!saved?.ok) return { ok: false, reason: "storage-unavailable" };
    current = clone(saved.career);
    return { ok: true, career: clone(current), profile: getProfile(), offer: clone(offer), previousClubId: latest.clubId };
  }
  function setDismissed({ date = null } = {}) {
    const latest = read();
    const state = initialState(latest);
    const next = { ...state, dismissed: true };
    const history = next.history.map(item => item.endedAt ? item : { ...item, endedAt: date ?? latest.currentDate ?? null, reason: "Demissão" });
    const clubWorldState = latest.clubWorldState?.version === 1 ? {
      ...latest.clubWorldState,
      managerClubId: null,
      updatedAt: new Date().toISOString(),
      clubs: Object.fromEntries(Object.entries(latest.clubWorldState.clubs ?? {}).map(([id, clubState]) => [id, {
        ...clubState,
        management: { ...(clubState.management ?? {}), controlMode: "computer" }
      }]))
    } : latest.clubWorldState;
    return persist({ managerJourney: { ...next, history }, clubWorldState });
  }
  return Object.freeze({ getProfile, recordMatch, consultOffers, respondToOffer, setDismissed });
}
