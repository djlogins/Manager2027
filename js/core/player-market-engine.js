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

export function createPlayerMarketEngine(initialRosters = [], savedState = null) {
  const players = new Map();
  const clubs = new Set();
  const rosterClubIds = new Set();
  const errors = [];

  // Registra primeiro todos os clubes para resolver destinos mesmo quando aparecem depois na lista.
  for (const roster of initialRosters) {
    if (roster && typeof roster.clubId === "string" && roster.clubId.trim()) {
      clubs.add(roster.clubId);
      rosterClubIds.add(roster.clubId);
    }
  }

  for (const roster of initialRosters) {
    if (!roster || typeof roster.clubId !== "string" || !roster.clubId.trim() || !Array.isArray(roster.players)) {
      errors.push({ clubId: roster?.clubId ?? null, reason: "invalid-roster" });
      continue;
    }
    for (const raw of roster.players) {
      if (!raw || typeof raw.id !== "string" || !raw.id.trim()) {
        errors.push({ clubId: roster.clubId, reason: "invalid-player-id" });
        continue;
      }
      if (players.has(raw.id)) {
        const existing = players.get(raw.id);
        const mergeProfile = () => {
          existing.shirtNumbersByClub[roster.clubId] = raw.shirtNumber ?? null;
          if (existing.player.overall == null && Number.isInteger(raw.overall)) {
            for (const key of ["overall", "potential", "attributes", "ratingConfidence", "ratingSource", "ratingBasis", "ratingAssessment"]) {
              if (raw[key] !== undefined) existing.player[key] = clone(raw[key]);
            }
          }
          if (existing.player.age == null && raw.age != null) existing.player.age = raw.age;
          if (existing.player.position === "UNK" && raw.position && raw.position !== "UNK") existing.player.position = raw.position;
        };
        const addRosterSource = () => {
          if (!existing.sourceRosterClubs.includes(roster.clubId)) existing.sourceRosterClubs.push(roster.clubId);
        };
        if (existing.movementType === "loan" && existing.destinationClubId === roster.clubId) {
          addRosterSource();
          existing.currentClubId = roster.clubId;
          existing.marketStatus = "loaned";
          existing.player.selectionStatus = "available";
          mergeProfile();
          continue;
        }
        if (existing.currentClubId === raw.destinationClubId && existing.ownershipClubId === raw.destinationClubId && raw.contractStatus === "departed") {
          addRosterSource();
          mergeProfile();
          continue;
        }
        if (["permanent", "loan-return"].includes(existing.movementType) && existing.destinationClubId && existing.destinationClubId === raw.destinationClubId && raw.contractStatus === "departed") {
          addRosterSource();
          existing.originClubId = roster.clubId;
          existing.history = [{ type: existing.movementType, fromClubId: roster.clubId, toClubId: raw.destinationClubId, recordedAt: roster.asOf, effectiveDate: raw.movementDate ?? null }];
          mergeProfile();
          continue;
        }
        errors.push({ playerId: raw.id, clubId: roster.clubId, reason: "duplicate-global-player" });
        continue;
      }

      const player = clone(raw);
      const status = player.contractStatus ?? "candidate";
      let ownershipClubId = roster.clubId;
      let currentClubId = roster.clubId;
      let destinationClubId = player.destinationClubId ?? null;
      let marketStatus = "at-club";
      let movementType = "none";
      const history = [];
      const shirtNumbersByClub = { [roster.clubId]: player.shirtNumber ?? null };

      if (status === "departed") {
        currentClubId = null;
        if (player.departureType === "free-agent") {
          ownershipClubId = null;
          marketStatus = "free-agent";
          movementType = "free-agent";
          history.push({ type: "free-agent", fromClubId: roster.clubId, toClubId: null, recordedAt: roster.asOf, effectiveDate: player.movementDate ?? null });
        } else if (destinationClubId) {
          ownershipClubId = destinationClubId;
          marketStatus = clubs.has(destinationClubId) ? "at-club" : "awaiting-club-inclusion";
          movementType = player.departureType === "loan-return" ? "loan-return" : "permanent";
          if (clubs.has(destinationClubId)) {
            currentClubId = destinationClubId;
            player.contractStatus = "confirmed";
            player.selectionStatus = "available";
          }
          history.push({ type: movementType, fromClubId: roster.clubId, toClubId: destinationClubId, recordedAt: roster.asOf, effectiveDate: player.movementDate ?? null });
        } else {
          ownershipClubId = null;
          marketStatus = "awaiting-destination";
          movementType = "exit-unresolved";
          history.push({ type: "exit-unresolved", fromClubId: roster.clubId, toClubId: null, recordedAt: roster.asOf, effectiveDate: player.movementDate ?? null });
        }
      } else if (status === "loaned-out") {
        currentClubId = destinationClubId && clubs.has(destinationClubId) ? destinationClubId : null;
        marketStatus = currentClubId ? "loaned" : "loan-destination-pending";
        player.selectionStatus = "unavailable";
        movementType = "loan";
        history.push({ type: "loan", fromClubId: roster.clubId, toClubId: destinationClubId, recordedAt: roster.asOf, effectiveDate: player.movementDate ?? null, loanEndDate: player.loanEndDate ?? null });
      } else if (player.selectionStatus === "pending-arrival") {
        ownershipClubId = null;
        currentClubId = null;
        destinationClubId = roster.clubId;
        marketStatus = "pending-arrival";
      } else {
        player.selectionStatus = "available";
      }

      players.set(player.id, {
        player,
        ownershipClubId,
        currentClubId,
        destinationClubId,
        loanEndDate: player.loanEndDate ?? null,
        movementType,
        marketStatus,
        originClubId: roster.clubId,
        history,
        sourceRosterClubs: [roster.clubId],
        shirtNumbersByClub
      });
    }
  }

  // Guarda a ficha-base publicada para recuperar avaliações caso um snapshot antigo
  // tenha persistido texto de faixa etária no campo numérico de overall/potencial.
  const canonicalProfiles = new Map();
  for (const roster of initialRosters) {
    for (const player of roster?.players ?? []) {
      if (player?.id && !canonicalProfiles.has(player.id)) canonicalProfiles.set(player.id, clone(player));
    }
  }

  // Uma carreira pode reconstruir seu próprio mundo sem consultar novamente os elencos globais.
  if (savedState?.version === 1 && Array.isArray(savedState.players) && Array.isArray(savedState.clubs)) {
    players.clear();
    clubs.clear();
    rosterClubIds.clear();
    for (const clubId of savedState.clubs) if (typeof clubId === "string") clubs.add(clubId);
    for (const clubId of (Array.isArray(savedState.rosterClubIds) ? savedState.rosterClubIds : [])) {
      if (typeof clubId === "string") rosterClubIds.add(clubId);
    }
    for (const item of savedState.players) {
      if (!item || typeof item.player?.id !== "string") continue;
      const restoredPlayer = clone(item.player);
      const canonical = canonicalProfiles.get(item.player.id);
      const validRating = value => Number.isInteger(value) && value >= 1 && value <= 99;
      if (canonical) {
        if (!validRating(restoredPlayer.overall) && validRating(canonical.overall)) {
          restoredPlayer.overall = canonical.overall;
          if (canonical.attributes) restoredPlayer.attributes = clone(canonical.attributes);
          for (const key of ["ratingConfidence", "ratingSource", "ratingBasis", "ratingAssessment"]) {
            if (canonical[key] !== undefined) restoredPlayer[key] = clone(canonical[key]);
          }
        }
        if (!validRating(restoredPlayer.potential) && validRating(canonical.potential)) restoredPlayer.potential = canonical.potential;
      }
      players.set(item.player.id, {
        player: restoredPlayer,
        ownershipClubId: item.ownershipClubId ?? null,
        currentClubId: item.currentClubId ?? null,
        destinationClubId: item.destinationClubId ?? null,
        loanEndDate: item.loanEndDate ?? null,
        movementType: item.movementType ?? "none",
        marketStatus: item.marketStatus ?? "at-club",
        originClubId: item.originClubId ?? null,
        history: clone(Array.isArray(item.history) ? item.history : []),
        sourceRosterClubs: [...new Set(Array.isArray(item.sourceRosterClubs) ? item.sourceRosterClubs : [])],
        shirtNumbersByClub: clone(item.shirtNumbersByClub ?? {})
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
      originClubId: record.originClubId,
      history: clone(record.history),
      sourceRosterClubs: [...record.sourceRosterClubs],
      shirtNumbersByClub: clone(record.shirtNumbersByClub)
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
    const previousClubId = record.movementType === "free-agent" ? null : (record.ownershipClubId ?? record.currentClubId ?? record.originClubId);
    record.ownershipClubId = destinationClubId;
    record.currentClubId = clubs.has(destinationClubId) ? destinationClubId : null;
    record.destinationClubId = destinationClubId;
    record.loanEndDate = null;
    record.movementType = "permanent";
    record.marketStatus = clubs.has(destinationClubId) ? "at-club" : "awaiting-club-inclusion";
    record.player.contractStatus = "confirmed";
    record.player.selectionStatus = "available";
    record.history.push({ type: "permanent", fromClubId: previousClubId, toClubId: destinationClubId, recordedAt: options.date ?? null, effectiveDate: options.date ?? null });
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
    record.history.push({ type: "loan", fromClubId: record.ownershipClubId, toClubId: destinationClubId, recordedAt: options.date, effectiveDate: options.date, loanEndDate: options.loanEndDate });
    return snapshot(record);
  }

  function endLoan(playerId, options = {}) {
    const record = requirePlayer(playerId);
    if (record.movementType !== "loan" || !record.ownershipClubId) throw new Error("O jogador não possui empréstimo ativo.");
    if (!validDate(options.date)) throw new Error("Data de encerramento inválida.");
    const returnedFromClubId = record.destinationClubId;
    record.currentClubId = record.ownershipClubId;
    record.destinationClubId = null;
    record.loanEndDate = null;
    record.movementType = "none";
    record.marketStatus = "at-club";
    record.player.contractStatus = "confirmed";
    record.player.selectionStatus = "available";
    record.history.push({ type: "loan-return", fromClubId: returnedFromClubId, toClubId: record.ownershipClubId, recordedAt: options.date ?? null, effectiveDate: options.date ?? null });
    return snapshot(record);
  }

  function releasePlayer(playerId, options = {}) {
    const record = requirePlayer(playerId);
    if (!validDate(options.date)) throw new Error("Data de liberação inválida.");
    const previousClubId = record.currentClubId ?? record.ownershipClubId ?? record.originClubId;
    record.ownershipClubId = null;
    record.currentClubId = null;
    record.destinationClubId = null;
    record.loanEndDate = null;
    record.movementType = "free-agent";
    record.marketStatus = "free-agent";
    record.player.contractStatus = "departed";
    record.player.selectionStatus = "unavailable";
    record.history.push({ type: "free-agent", fromClubId: previousClubId, toClubId: null, recordedAt: options.date ?? null, effectiveDate: options.date ?? null });
    return snapshot(record);
  }

  function registerClub(clubId) {
    if (typeof clubId !== "string" || !clubId.trim()) throw new Error("Identificador de clube inválido.");
    if (clubs.has(clubId)) return { clubId, added: false, resolvedPlayers: [] };
    clubs.add(clubId);
    const resolvedPlayers = [];
    for (const record of players.values()) {
      if (record.destinationClubId !== clubId || record.currentClubId !== null || record.marketStatus === "pending-arrival") continue;
      if (record.movementType === "loan") {
        record.currentClubId = clubId;
        record.marketStatus = "loaned";
        record.player.selectionStatus = "available";
      } else if (record.movementType === "permanent" || record.movementType === "loan-return" || record.movementType === "exit-unresolved") {
        record.ownershipClubId = clubId;
        record.currentClubId = clubId;
        record.marketStatus = "at-club";
        record.player.contractStatus = "confirmed";
        record.player.selectionStatus = "available";
      }
      resolvedPlayers.push(record.player.id);
    }
    return { clubId, added: true, resolvedPlayers };
  }

  return Object.freeze({
    getPlayer(playerId) { return snapshot(players.get(playerId)); },
    getTransferHistory(playerId) { return clone(requirePlayer(playerId).history); },
    registerClub,
    getAllPlayers() { return [...players.values()].map(snapshot); },
    exportState() {
      return {
        version: 1,
        clubs: [...clubs],
        rosterClubIds: [...rosterClubIds],
        players: [...players.values()].map(record => ({
          player: clone(record.player), ownershipClubId: record.ownershipClubId,
          currentClubId: record.currentClubId, destinationClubId: record.destinationClubId,
          loanEndDate: record.loanEndDate, movementType: record.movementType,
          marketStatus: record.marketStatus, originClubId: record.originClubId,
          history: clone(record.history), sourceRosterClubs: [...record.sourceRosterClubs],
          shirtNumbersByClub: clone(record.shirtNumbersByClub)
        }))
      };
    },
    getClubRoster(clubId) {
      return [...players.values()]
        .filter(record => record.currentClubId === clubId || (record.ownershipClubId === clubId && record.movementType === "loan"))
        .map(record => {
          const rosterRole = record.currentClubId === clubId ? "current" : "owner";
          return { ...snapshot(record), shirtNumber: Object.prototype.hasOwnProperty.call(record.shirtNumbersByClub, clubId) ? record.shirtNumbersByClub[clubId] : null, selectionStatus: rosterRole === "current" ? "available" : "unavailable", rosterRole, selectable: rosterRole === "current" };
        });
    },
    getSelectablePlayers(clubId) {
      return [...players.values()]
        .filter(record => record.currentClubId === clubId && record.marketStatus !== "pending-arrival")
        .map(record => ({
          ...snapshot(record),
          shirtNumber: Object.prototype.hasOwnProperty.call(record.shirtNumbersByClub, clubId) ? record.shirtNumbersByClub[clubId] : null,
          selectionStatus: "available"
        }));
    },
    getSemClubePlayers() {
      return [...players.values()]
        .filter(record => record.currentClubId === null && ["awaiting-destination", "awaiting-club-inclusion", "loan-destination-pending", "free-agent"].includes(record.marketStatus))
        .map(snapshot);
    },
    getPlayersAwaitingDestination() {
      return [...players.values()].filter(record => ["awaiting-destination", "awaiting-club-inclusion", "loan-destination-pending"].includes(record.marketStatus)).map(snapshot);
    },
    getPendingArrivals(clubId) {
      return [...players.values()].filter(record => record.marketStatus === "pending-arrival" && record.destinationClubId === clubId).map(snapshot);
    },
    listClubIds() { return [...clubs]; },
    hasRoster(clubId) { return rosterClubIds.has(clubId); },
    getValidationErrors() { return errors.map(error => ({ ...error })); },
    registerTransfer,
    registerLoan,
    endLoan,
    releasePlayer
  });
}
