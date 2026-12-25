import test from "node:test";
import assert from "node:assert/strict";
import { createManagerJourney } from "../js/core/manager-journey.js";

const clubs = [
  { id: "americano", name: "Americano", competitionIds: ["carioca-2027"] },
  { id: "bangu", name: "Bangu", competitionIds: ["carioca-2027"] },
  { id: "vasco", name: "Vasco", competitionIds: ["carioca-2027"] },
  { id: "palmeiras", name: "Palmeiras", competitionIds: ["paulista-a1-2027"] }
];
function fixture(overrides = {}) {
  let career = {
    id: "save-1", managerName: "Treinador", clubId: "americano", competitionId: "carioca-2027",
    currentDate: "2027-01-01", managerMorale: { board: 70, supporters: 70, squad: 70 },
    clubWorldState: { version: 1, managerClubId: "americano", clubs: Object.fromEntries(clubs.map(club => [club.id, { management: { controlMode: club.id === "americano" ? "human" : "computer" } }])) },
    ...overrides
  };
  const storage = {
    get: () => structuredClone(career),
    save: value => { career = structuredClone(value); return { ok: true, career: structuredClone(career) }; }
  };
  const journey = () => createManagerJourney({ career, storage, clubs, hasRoster: id => id !== "palmeiras" });
  return { journey, getCareer: () => structuredClone(career) };
}

test("migra carreira antiga sem perder o clube e cria perfil profissional", () => {
  const x = fixture();
  const profile = x.journey().getProfile();
  assert.equal(profile.reputation, 50);
  assert.equal(profile.currentClubName, "Americano");
  assert.equal(profile.history.length, 1);
});

test("registra resultados e impede duplicar a mesma partida", () => {
  const x = fixture();
  const first = x.journey().recordMatch({ matchId: "m1", date: "2027-01-10", outcome: "win" });
  assert.equal(first.profile.wins, 1);
  assert.equal(first.profile.reputation, 52);
  const duplicate = x.journey().recordMatch({ matchId: "m1", date: "2027-01-10", outcome: "loss" });
  assert.equal(duplicate.duplicate, true);
  assert.equal(x.journey().getProfile().matches, 1);
});

test("reputação elevada libera propostas apenas de clubes da mesma competição com elenco", () => {
  const x = fixture();
  for (let i = 0; i < 8; i++) x.journey().recordMatch({ matchId: "win-" + i, date: "2027-01-10", outcome: "win" });
  const offers = x.journey().consultOffers({ date: "2027-02-01" });
  assert.equal(offers.ok, true);
  assert.equal(offers.offers.length, 2);
  assert.deepEqual(offers.offers.map(item => item.clubId), ["bangu", "vasco"]);
  assert.equal(offers.offers.every(item => item.competitionId === "carioca-2027"), true);
});

test("aceitar proposta muda o treinador e mantém o antigo clube sob IA", () => {
  const x = fixture();
  for (let i = 0; i < 8; i++) x.journey().recordMatch({ matchId: "win-" + i, date: "2027-01-10", outcome: "win" });
  const offer = x.journey().consultOffers({ date: "2027-02-01" }).offers[0];
  const moved = x.journey().respondToOffer({ offerId: offer.id, decision: "accepted", date: "2027-02-02" });
  assert.equal(moved.career.clubId, "bangu");
  assert.equal(moved.career.clubWorldState.managerClubId, "bangu");
  assert.equal(moved.career.clubWorldState.clubs.americano.management.controlMode, "computer");
  assert.equal(moved.career.clubWorldState.clubs.bangu.management.controlMode, "human");
  assert.equal(moved.profile.history.length, 2);
});

test("demissão libera consulta a oportunidades e a nova contratação encerra a condição sem clube", () => {
  const x = fixture();
  const dismissed = x.journey().setDismissed({ date: "2027-01-20" });
  assert.equal(dismissed.profile.dismissed, true);
  assert.equal(dismissed.career.clubWorldState.managerClubId, null);
  assert.equal(dismissed.career.clubWorldState.clubs.americano.management.controlMode, "computer");
  const offer = x.journey().consultOffers({ date: "2027-01-21" }).offers[0];
  const moved = x.journey().respondToOffer({ offerId: offer.id, decision: "accepted", date: "2027-01-22" });
  assert.equal(moved.profile.dismissed, false);
  assert.equal(moved.career.managerMorale.dismissed, false);
  assert.equal(moved.career.clubId, "bangu");
});

test("recusar proposta não altera o clube atual", () => {
  const x = fixture();
  for (let i = 0; i < 8; i++) x.journey().recordMatch({ matchId: "w-" + i, date: "2027-01-10", outcome: "win" });
  const offer = x.journey().consultOffers().offers[0];
  const result = x.journey().respondToOffer({ offerId: offer.id, decision: "rejected" });
  assert.equal(result.career.clubId, "americano");
  assert.equal(result.profile.offers[0].status, "rejected");
});
