// Cria um elenco temporário apenas dentro da nova carreira quando o clube ainda não tem cadastro real.
const PROVISIONAL_POSITIONS = Object.freeze([
  "GOL", "GOL", "ZAG", "ZAG", "ZAG", "LD", "LE", "VOL", "VOL", "MC",
  "MEI", "MEI", "PE", "PD", "ATA", "ATA", "ZAG", "VOL", "MC", "ATA"
]);

export function createProvisionalPlayerMarketState(savedState, clubId) {
  if (!savedState || savedState.version !== 1 || typeof clubId !== "string" || !clubId.trim()) {
    throw new TypeError("Estado de carreira ou clube inválido para elenco provisório.");
  }
  const players = Array.isArray(savedState.players) ? [...savedState.players] : [];
  const clubPlayers = players.filter(item => item?.currentClubId === clubId);
  const hasRegisteredRoster = Array.isArray(savedState.rosterClubIds) && savedState.rosterClubIds.includes(clubId);
  if (hasRegisteredRoster || clubPlayers.length >= 20) return savedState;

  const existingIds = new Set(players.map(item => item?.player?.id).filter(Boolean));
  const usedNumbers = new Set(clubPlayers.map(item => item?.shirtNumbersByClub?.[clubId]).filter(Number.isInteger));
  const goalkeeperCount = clubPlayers.filter(item => String(item.player?.position ?? "").toUpperCase() === "GOL").length;
  let index = 0;
  while (clubPlayers.length + index < 20 || goalkeeperCount + players.filter(item =>
    item?.currentClubId === clubId && item?.player?.isProvisional && item.player.position === "GOL"
  ).length < 2) {
    const number = Array.from({ length: 99 }, (_, i) => i + 1).find(value => !usedNumbers.has(value));
    if (!number) throw new Error("Não há números de camisa disponíveis para o elenco provisório.");
    const position = goalkeeperCount + index < 2 ? "GOL" : PROVISIONAL_POSITIONS[(clubPlayers.length + index) % PROVISIONAL_POSITIONS.length];
    const id = `provisional-${clubId}-${String(number).padStart(2, "0")}`;
    if (existingIds.has(id)) throw new Error("Identificador de jogador provisório duplicado.");
    const player = {
      id,
      name: `Jogador provisório ${String(number).padStart(2, "0")}`,
      age: 20 + (number % 13),
      position,
      shirtNumber: number,
      overall: 70,
      potential: 75,
      contractStatus: "candidate",
      selectionStatus: "available",
      squadCategory: "professional",
      academyCategories: [],
      isProvisional: true,
      ratingSource: "temporary-placeholder"
    };
    players.push({
      player,
      ownershipClubId: clubId,
      currentClubId: clubId,
      destinationClubId: null,
      loanEndDate: null,
      movementType: "none",
      marketStatus: "at-club",
      originClubId: clubId,
      history: [],
      sourceRosterClubs: [clubId],
      shirtNumbersByClub: { [clubId]: number }
    });
    existingIds.add(id);
    usedNumbers.add(number);
    index++;
  }
  return {
    ...savedState,
    clubs: [...new Set([...(savedState.clubs ?? []), clubId])],
    rosterClubIds: [...new Set([...(savedState.rosterClubIds ?? []), clubId])],
    players
  };
}
