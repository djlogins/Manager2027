// Estrutura universal dos clubes dentro de uma carreira.
// Este registro organiza os departamentos sem duplicar elencos ou livros financeiros.
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, item] of Object.entries(value)) result[key] = clone(item);
    return result;
  }
  return value;
}

function validObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export function createClubWorldState({
  clubs = [],
  managerClubId = null,
  savedState = null,
  hasRoster = () => false,
  getFinanceProfile = () => null,
  now = new Date().toISOString()
} = {}) {
  const previous = savedState?.version === 1 && validObject(savedState.clubs) ? savedState : null;
  const clubStates = previous ? clone(previous.clubs) : {};

  for (const club of clubs) {
    if (!club || typeof club.id !== "string" || !club.id) continue;
    const old = validObject(clubStates[club.id]) ? clubStates[club.id] : {};
    const financeProfile = getFinanceProfile(club.id);
    const rosterLoaded = Boolean(hasRoster(club.id));
    const isManagerClub = club.id === managerClubId;

    clubStates[club.id] = {
      ...old,
      clubId: club.id,
      identity: {
        ...(validObject(old.identity) ? old.identity : {}),
        name: club.name,
        state: club.state ?? null,
        competitionIds: Array.isArray(club.competitionIds) ? [...club.competitionIds] : [],
        crest: club.crest ?? null
      },
      management: {
        ...(validObject(old.management) ? old.management : {}),
        controlMode: isManagerClub ? "human" : "computer",
        status: "structure-ready",
        automationStatus: "not-implemented"
      },
      roster: {
        ...(validObject(old.roster) ? old.roster : {}),
        status: rosterLoaded ? "loaded" : "pending",
        source: "global-player-market"
      },
      finance: {
        ...(validObject(old.finance) ? old.finance : {}),
        profileStatus: financeProfile ? "available" : "pending",
        profileDataQuality: financeProfile?.dataQuality ?? null,
        operationalState: isManagerClub ? "legacy-career-finance" : "not-initialized"
      },
      departments: {
        ...(validObject(old.departments) ? old.departments : {}),
        squad: "global-player-market",
        contracts: isManagerClub ? "legacy-career-finance" : "not-initialized",
        training: isManagerClub ? "legacy-career-training" : "not-initialized",
        staff: isManagerClub ? "legacy-career-training" : "not-initialized"
      }
    };
  }

  return {
    version: 1,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    managerClubId,
    clubs: clubStates
  };
}

export function isValidClubWorldState(value) {
  return value?.version === 1 && validObject(value.clubs);
}
