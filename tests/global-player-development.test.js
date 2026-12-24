import test from "node:test";
import assert from "node:assert/strict";
import { processGlobalPlayerDevelopment } from "../js/core/global-player-development.js";

function makePlayer(id, position = "ATA", overall = 60, potential = 84) {
  return { id, name: id, position, age: 19, overall, potential, physicalCondition: 90 };
}

function makeCareer() {
  return {
    id: "global-development-career",
    clubId: "manager-club",
    playerMarketState: {
      version: 1,
      clubs: ["manager-club", "growth-club", "austerity-club", "free-agent"],
      rosterClubIds: ["manager-club", "growth-club", "austerity-club"],
      players: [
        { player: makePlayer("manager-player"), ownershipClubId: "manager-club", currentClubId: "manager-club", marketStatus: "at-club" },
        { player: makePlayer("growth-player"), ownershipClubId: "growth-club", currentClubId: "growth-club", marketStatus: "at-club" },
        { player: makePlayer("austerity-player"), ownershipClubId: "austerity-club", currentClubId: "austerity-club", marketStatus: "at-club" },
        { player: makePlayer("loan-player", "MC"), ownershipClubId: "owner-club", currentClubId: "growth-club", marketStatus: "loaned", movementType: "loan" },
        { player: makePlayer("free-player"), ownershipClubId: null, currentClubId: null, marketStatus: "free-agent" },
        { player: makePlayer("maxed-player", "ATA", 85, 85), ownershipClubId: "growth-club", currentClubId: "growth-club", marketStatus: "at-club" }
      ]
    },
    clubWorldState: {
      version: 1,
      managerClubId: "manager-club",
      clubs: {
        "manager-club": { clubId: "manager-club", management: { controlMode: "human" } },
        "growth-club": {
          clubId: "growth-club",
          management: { controlMode: "computer" },
          administration: { status: "active", strategy: "growth", squadPlan: "develop-young-core", staffPolicy: "invest-in-performance" }
        },
        "austerity-club": {
          clubId: "austerity-club",
          management: { controlMode: "computer" },
          administration: { status: "active", strategy: "austerity", squadPlan: "retain-core", staffPolicy: "cost-control" }
        },
        "owner-club": { clubId: "owner-club", management: { controlMode: "computer" } }
      }
    }
  };
}

const recordFor = (career, id) => career.playerMarketState.players.find(item => item.player.id === id);

test("evolui jogadores dos clubes da IA e preserva o elenco do treinador", () => {
  const original = makeCareer();
  const managerBefore = structuredClone(recordFor(original, "manager-player"));
  const result = processGlobalPlayerDevelopment(original, { fromDate: "2027-01-01", toDate: "2027-12-31" });

  assert.equal(result.ok, true);
  assert.equal(result.summary.weeksProcessed, 52);
  assert.ok(result.summary.playersProcessed >= 3);
  assert.ok(result.summary.attributeGains > 0);
  assert.deepEqual(recordFor(result.career, "manager-player"), managerBefore);
  assert.ok(recordFor(result.career, "growth-player").player.attributes);
  assert.equal(original.globalPlayerDevelopmentState, undefined);
  assert.equal(original.playerMarketState.players[1].player.attributes, undefined);
});

test("políticas administrativas geram planos e intensidades diferentes por clube", () => {
  const result = processGlobalPlayerDevelopment(makeCareer(), {
    fromDate: "2027-01-01",
    toDate: "2027-03-01"
  });
  const growth = recordFor(result.career, "growth-player").player;
  const austerity = recordFor(result.career, "austerity-player").player;
  assert.equal(growth.developmentFocus, "shooting");
  assert.ok(["moderate", "intense"].includes(growth.trainingIntensity));
  const earlyGrowth = processGlobalPlayerDevelopment(makeCareer(), {
    fromDate: "2027-01-01",
    toDate: "2027-01-08"
  });
  assert.equal(recordFor(earlyGrowth.career, "growth-player").player.trainingIntensity, "intense");
  assert.equal(austerity.developmentFocus, "shooting");
  assert.equal(austerity.trainingIntensity, "light");
  assert.notDeepEqual(growth.developmentProgress, austerity.developmentProgress);
  assert.ok(result.summary.clubs.some(item => item.clubId === "growth-club" && item.staffLevel === "advanced"));
  assert.ok(result.summary.clubs.some(item => item.clubId === "austerity-club" && item.staffLevel === "basic"));
});

test("atletas emprestados evoluem no clube atual e agentes livres ficam fora", () => {
  const result = processGlobalPlayerDevelopment(makeCareer(), {
    fromDate: "2027-01-01",
    toDate: "2027-04-01"
  });
  const loan = recordFor(result.career, "loan-player").player;
  const free = recordFor(result.career, "free-player").player;
  assert.equal(loan.developmentFocus, "passing");
  assert.ok(loan.attributes);
  assert.equal(free.developmentFocus, undefined);
  assert.equal(free.attributes, undefined);
});

test("reprocessar o mesmo período não duplica semanas nem evolução", () => {
  const first = processGlobalPlayerDevelopment(makeCareer(), {
    fromDate: "2027-01-01",
    toDate: "2027-12-31"
  });
  const second = processGlobalPlayerDevelopment(first.career, {
    fromDate: "2027-01-01",
    toDate: "2027-12-31"
  });
  assert.equal(second.ok, true);
  assert.equal(second.summary.weeksProcessed, 0);
  assert.deepEqual(second.career.playerMarketState, first.career.playerMarketState);
  assert.equal(second.career.globalPlayerDevelopmentState.lastProcessedDate,
    first.career.globalPlayerDevelopmentState.lastProcessedDate);
});

test("respeita o potencial máximo e rejeita contexto inválido", () => {
  const original = makeCareer();
  const result = processGlobalPlayerDevelopment(original, {
    fromDate: "2027-01-01",
    toDate: "2027-12-31"
  });
  const maxed = recordFor(result.career, "maxed-player").player;
  assert.equal(maxed.overall, 85);
  assert.equal(result.career.playerMarketState.players.find(item => item.player.id === "maxed-player").player.overall, 85);
  assert.equal(processGlobalPlayerDevelopment(original, { fromDate: "invalid", toDate: "2027-01-01" }).ok, false);
  assert.equal(processGlobalPlayerDevelopment(original, { fromDate: "2027-02-01", toDate: "2027-01-01" }).ok, false);
});


test("aplica recuperação diária e desgaste das partidas globais aos titulares da IA", () => {
  const original = makeCareer();
  const matchResults = [{
    matchId: "growth-ai-match",
    date: "2027-01-05",
    source: "global-ai",
    simulation: {
      playerRatings: [
        { id: "growth-player", teamId: "growth-club", minutesPlayed: 90 },
        { id: "loan-player", teamId: "growth-club", minutesPlayed: 90 },
        { id: "manager-player", teamId: "manager-club", minutesPlayed: 90 }
      ]
    }
  }];
  const withMatch = processGlobalPlayerDevelopment(original, {
    fromDate: "2027-01-01",
    toDate: "2027-01-08",
    matchResults
  });
  const withoutMatch = processGlobalPlayerDevelopment(original, {
    fromDate: "2027-01-01",
    toDate: "2027-01-08"
  });
  const growth = recordFor(withMatch.career, "growth-player").player;
  const loan = recordFor(withMatch.career, "loan-player").player;
  const manager = recordFor(withMatch.career, "manager-player").player;
  const free = recordFor(withMatch.career, "free-player").player;

  assert.equal(withMatch.ok, true);
  assert.equal(withMatch.summary.matchesProcessed, 1);
  assert.equal(growth.lastMatchFatigue.matchId, "growth-ai-match");
  assert.equal(growth.lastMatchFatigue.minutesPlayed, 90);
  assert.ok(growth.lastMatchFatigue.conditionLost > 11);
  assert.ok(growth.physicalCondition < recordFor(withoutMatch.career, "growth-player").player.physicalCondition);
  assert.equal(loan.lastMatchFatigue.matchId, "growth-ai-match");
  assert.equal(manager.physicalCondition, 90);
  assert.equal(manager.lastMatchFatigue, undefined);
  assert.equal(free.physicalCondition, 90);
  assert.equal(withMatch.career.globalPlayerDevelopmentState.lastConditionDate, "2027-01-08");
});

test("não aplica duas vezes o desgaste de uma partida global já processada", () => {
  const matchResults = [{
    matchId: "idempotent-ai-match",
    date: "2027-01-05",
    source: "global-ai",
    simulation: {
      playerRatings: [{ id: "growth-player", teamId: "growth-club", minutesPlayed: 90 }]
    }
  }];
  const first = processGlobalPlayerDevelopment(makeCareer(), {
    fromDate: "2027-01-01",
    toDate: "2027-01-08",
    matchResults
  });
  const second = processGlobalPlayerDevelopment(first.career, {
    fromDate: "2027-01-01",
    toDate: "2027-01-08",
    matchResults
  });

  assert.equal(first.summary.matchesProcessed, 1);
  assert.equal(second.summary.matchesProcessed, 0);
  assert.deepEqual(second.career.playerMarketState, first.career.playerMarketState);
});

test("elenco do antigo clube passa a evoluir sob gestão da IA após demissão", () => {
  const career = makeCareer();
  career.managerJourney = { dismissed: true };
  career.clubWorldState.managerClubId = null;
  career.clubWorldState.clubs["manager-club"].management.controlMode = "computer";
  const result = processGlobalPlayerDevelopment(career, { fromDate: "2027-01-01", toDate: "2027-01-08" });
  assert.equal(result.ok, true);
  assert.ok(recordFor(result.career, "manager-player").player.attributes);
});
\ntest("envelhece o elenco uma vez na virada da temporada e não duplica a idade", () => {
  const original = makeCareer();
  const first = processGlobalPlayerDevelopment(original, { fromDate: "2027-12-31", toDate: "2028-01-02" });
  assert.equal(first.ok, true);
  assert.equal(recordFor(first.career, "manager-player").player.age, 20);
  assert.equal(first.summary.playersAged, 6);
  const second = processGlobalPlayerDevelopment(first.career, { fromDate: "2027-12-31", toDate: "2028-01-02" });
  assert.equal(second.summary.playersAged, 0);
  assert.equal(recordFor(second.career, "manager-player").player.age, 20);
});
