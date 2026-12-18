// Cadastro global de jogadores e controle de vínculos entre clubes.
// O perfil do atleta é único; propriedade, clube atual e disponibilidade são dimensões distintas.
function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, item] of Object.entries(value)) result[key] = clone(item);
    return result;
  }
  return value;
}

function validDate(value) {
  if (value == null) return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function createPlayerMarketEngine(initialRosters = []) {
  const players = new Map();
  const clubs = new Set();
  const errors = [];

  for (const roster of initialRosters) {
    if (!roster || typeof roster.clubId !== "string" || !roster.clubId.trim() || !Array.isArray(roster.players)) {
      errors.push({ clubId: roster?.clubId ?? null, reason: "invalid-roster" });
      continue;
    }
    clubs.add(roster.clubId);
    for (const raw of roster.players) {
      if (!raw || typeof raw.id !== "string" || !raw.id.trim()) {
        errors.push({ clubId: roster.clubId, reason: "invalid-player-id" });
        continue;
      }
      if (players.has(raw.id)) {
        errors.push({ playerId: raw.id, clubId: roster.clubId, reason: "duplicate-global-player" });
        continue;
      }

      const player = clone(raw);
      const status = player.contractStatus ?? "candidate";
      let ownershipClubId = roster.clubId;
      let currentClubId = roster.clubId;
      let destinationClubId = null;
      let marketStatus = "at-club";

      if (status === "departed") {
        ownershipClubId = null;
        currentClubId = null;
        marketStatus = "awaiting-destination";
      } else if (status === "loaned-out") {
        currentClubId = null;
        marketStatus = "loan-destination-pending";
      } else if (player.selectionStatus === "pending-arrival") {
        ownershipClubId = null;
        currentClubId = null;
        destinationClubId = roster.clubId;
        marketStatus = "pending-arrival";
      }

      players.set(player.id, {
        player,
        ownershipClubId,
        currentClubId,
        destinationClubId,
        loanEndDate: null,
        movementType: status === "loaned-out" ? "loan" : status === "departed" ? "exit-unresolved" : "none",
        marketStatus,
        originClubId: roster.clubId
      });
    }
  }

  function snapshot(record) {
    if (!record) return null;
    return {
      ...clone(record.player),
      ownershipClubId: record.ownershipClubId,
      currentClubId: record.currentClubId,
      destinationClubId: record.destinationClubId,
      loanEndDate: record.loanEndDate,
      movementType: record.movementType,
      marketStatus: record.marketStatus,
      originClubId: record.originClubId
    };
  }

  function requirePlayer(playerId) {
    const record = players.get(playerId);
    if (!record) throw new Error("Jogador não encontrado no cadastro global.");
    return record;
  }

  function registerTransfer(playerId, destinationClubId, options = {}) {
    const record = requirePlayer(playerId);
    if (typeof destinationClubId !== "string" || !destinationClubId.trim()) throw new Error("Clube de destino inválido.");
    if (!validDate(options.date)) throw new Error("Data da transferência inválida.");
    record.ownershipClubId = clubs.has(destinationClubId) ? destinationClubId : null;
    record.currentClubId = clubs.has(destinationClubId) ? destinationClubId : null;
    record.destinationClubId = destinationClubId;
    record.loanEndDate = null;
    record.movementType = "permanent";
    record.marketStatus = clubs.has(destinationClubId) ? "at-club" : "awaiting-club-inclusion";
    record.player.contractStatus = "confirmed";
    record.player.selectionStatus = "available";
    return snapshot(record);
  }

  function registerLoan(playerId, destinationClubId, options = {}) {
    const record = requirePlayer(playerId);
    if (typeof destinationClubId !== "string" || !destinationClubId.trim()) throw new Error("Clube de destino inválido.");
    if (!record.ownershipClubId) throw new Error("O jogador precisa ter um clube proprietário antes do empréstimo.");
    if (destinationClubId === record.ownershipClubId) throw new Error("O destino do empréstimo deve ser diferente do clube proprietário.");
    if (!validDate(options.date) || !validDate(options.loanEndDate) || !options.loanEndDate) throw new Error("Período do empréstimo inválido.");
    record.currentClubId = clubs.has(destinationClubId) ? destinationClubId : null;
    record.destinationClubId = destinationClubId;
    record.loanEndDate = options.loanEndDate;
    record.movementType = "loan";
    record.marketStatus = clubs.has(destinationClubId) ? "loaned" : "loan-destination-pending";
    record.player.contractStatus = "loaned-out";
    record.player.selectionStatus = "available";
    return snapshot(record);
  }

  function endLoan(playerId, options = {}) {
    const record = requirePlayer(playerId);
    if (record.movementType !== "loan" || !record.ownershipClubId) throw new Error("O jogador não possui empréstimo ativo.");
    if (!validDate(options.date)) throw new Error("Data de encerramento inválida.");
    record.currentClubId = record.ownershipClubId;
    record.destinationClubId = null;
    record.loanEndDate = null;
    record.movementType = "none";
    record.marketStatus = "at-club";
    record.player.contractStatus = "confirmed";
    record.player.selectionStatus = "available";
    return snapshot(record);
  }

  function releasePlayer(playerId, options = {}) {
    const record = requirePlayer(playerId);
    if (!validDate(options.date)) throw new Error("Data de liberação inválida.");
    record.ownershipClubId = null;
    record.currentClubId = null;
    record.destinationClubId = null;
    record.loanEndDate = null;
    record.movementType = "free-agent";
    record.marketStatus = "free-agent";
    record.player.contractStatus = "departed";
    record.player.selectionStatus = "unavailable";
    return snapshot(record);
  }

  return Object.freeze({
    getPlayer(playerId) { return snapshot(players.get(playerId)); },
    getAllPlayers() { return [...players.values()].map(snapshot); },
    getClubRoster(clubId) {
      return [...players.values()]
        .filter(record => record.currentClubId === clubId || (record.ownershipClubId === clubId && record.movementType === "loan"))
        .map(record => {
          const rosterRole = record.currentClubId === clubId ? "current" : "owner";
          return { ...snapshot(record), selectionStatus: rosterRole === "current" ? "available" : "unavailable", rosterRole, selectable: rosterRole === "current" };
        });
    },
    getSelectablePlayers(clubId) {
      return [...players.values()]
        .filter(record => record.currentClubId === clubId && record.marketStatus !== "pending-arrival" && record.player.selectionStatus === "available")
        .map(snapshot);
    },
    getSemClubePlayers() {
      return [...players.values()]
        .filter(record => record.currentClubId === null && ["awaiting-destination", "awaiting-club-inclusion", "loan-destination-pending", "free-agent"].includes(record.marketStatus))
        .map(snapshot);
    },
    getPlayersAwaitingDestination() {
      return [...players.values()].filter(record => ["awaiting-destination", "loan-destination-pending"].includes(record.marketStatus)).map(snapshot);
    },
    getPendingArrivals(clubId) {
      return [...players.values()].filter(record => record.marketStatus === "pending-arrival" && record.destinationClubId === clubId).map(snapshot);
    },
    listClubIds() { return [...clubs]; },
    getValidationErrors() { return errors.map(error => ({ ...error })); },
    registerTransfer,
    registerLoan,
    endLoan,
    releasePlayer
  });
}
