import { createPlayerMarketEngine } from "./player-market-engine.js";

function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  }
  return value;
}

export function createCareerMarket({ career, storage, baseMarketEngine }) {
  if (!career || typeof career.id !== "string") throw new Error("Carreira inválida.");
  if (!storage || typeof storage.save !== "function") throw new Error("Salvamento da carreira indisponível.");
  if (!career.playerMarketState && !baseMarketEngine) throw new Error("Base de jogadores indisponível.");

  let currentCareer = clone(career);
  let engine = createPlayerMarketEngine([], currentCareer.playerMarketState ?? baseMarketEngine.exportState());
  let transactions = Array.isArray(currentCareer.marketTransactions) ? clone(currentCareer.marketTransactions) : [];
  let sequence = transactions.length;

  function commitMovement({ type, playerId, date, destinationClubId, loanEndDate }) {
    const before = engine.exportState();
    const playerBefore = engine.getPlayer(playerId);
    if (!playerBefore) return { ok: false, reason: "player-not-found" };

    try {
      if (type === "transfer") {
        if (!playerBefore.currentClubId && playerBefore.marketStatus !== "free-agent") {
          return { ok: false, reason: "player-not-available" };
        }
        engine.registerTransfer(playerId, destinationClubId, { date });
      } else if (type === "sign-free-agent") {
        if (playerBefore.marketStatus !== "free-agent") return { ok: false, reason: "not-free-agent" };
        engine.registerTransfer(playerId, destinationClubId, { date });
      } else if (type === "loan") {
        if (!playerBefore.currentClubId || playerBefore.currentClubId !== playerBefore.ownershipClubId) {
          return { ok: false, reason: "player-not-at-owning-club" };
        }
        engine.registerLoan(playerId, destinationClubId, { date, loanEndDate });
      } else if (type === "loan-return") {
        if (playerBefore.movementType !== "loan") return { ok: false, reason: "no-active-loan" };
        engine.endLoan(playerId, { date });
      } else if (type === "release") {
        if (!playerBefore.currentClubId) return { ok: false, reason: "player-not-at-club" };
        engine.releasePlayer(playerId, { date });
      } else {
        return { ok: false, reason: "invalid-movement" };
      }
    } catch (error) {
      return { ok: false, reason: "invalid-movement-data", message: error.message };
    }

    const playerAfter = engine.getPlayer(playerId);
    const transaction = {
      id: `${date}-${sequence + 1}`,
      type,
      playerId,
      playerName: playerBefore.name,
      fromClubId: playerBefore.currentClubId ?? playerBefore.ownershipClubId ?? null,
      toClubId: type === "release" ? null : (type === "loan-return" ? playerAfter.currentClubId : destinationClubId),
      date,
      ...(type === "loan" ? { loanEndDate } : {})
    };
    const nextTransactions = [...transactions, transaction];
    const nextCareer = {
      ...currentCareer,
      worldVersion: 1,
      playerMarketState: engine.exportState(),
      marketTransactions: nextTransactions,
      updatedAt: date
    };
    const saved = storage.save(nextCareer);
    if (!saved.ok) {
      engine = createPlayerMarketEngine([], before);
      return { ok: false, reason: saved.reason ?? "save-failed" };
    }

    currentCareer = saved.career;
    transactions = nextTransactions;
    sequence += 1;
    return { ok: true, career: clone(currentCareer), transaction: clone(transaction), player: engine.getPlayer(playerId) };
  }

  return Object.freeze({
    getCareer() { return clone(currentCareer); },
    getEngine() { return engine; },
    getTransactions() { return clone(transactions); },
    transfer(playerId, destinationClubId, date) {
      return commitMovement({ type: "transfer", playerId, destinationClubId, date });
    },
    signFreeAgent(playerId, destinationClubId, date) {
      return commitMovement({ type: "sign-free-agent", playerId, destinationClubId, date });
    },
    loan(playerId, destinationClubId, date, loanEndDate) {
      return commitMovement({ type: "loan", playerId, destinationClubId, date, loanEndDate });
    },
    returnFromLoan(playerId, date) {
      return commitMovement({ type: "loan-return", playerId, date });
    },
    release(playerId, date) {
      return commitMovement({ type: "release", playerId, date });
    }
  });
}
