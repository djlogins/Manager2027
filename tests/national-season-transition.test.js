import test from "node:test";
import assert from "node:assert/strict";
import {
  brasileiraoSerieA2027Clubs,
  brasileiraoSerieB2027Clubs,
  brasileiraoSerieC2027Clubs,
  brasileiraoSerieD2027Clubs
} from "../js/data/brazilian-national-competitions.js";
import { getBrazilianSeasonParticipants } from "../js/core/national-season-transition.js";
import { competitions as competitionCatalog } from "../js/data/competitions.js";
import { clubs as clubCatalog } from "../js/data/clubs.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";

function makeFixtureState(previousYear = 2027) {
  const stateClubs = Array.from({ length: 64 }, (_, index) => ({
    id: "state-club-" + String(index + 1).padStart(2, "0"),
    name: "Clube estadual " + (index + 1),
    state: "RJ"
  }));
  const stateCatalog = Array.from({ length: 32 }, (_, index) => ({
    id: "state-competition-" + String(index + 1).padStart(2, "0") + "-2027",
    name: "Campeonato Estadual " + (index + 1),
    federation: "Federação " + (index + 1),
    tier: "Estadual"
  }));
  const stateCompetitions = Object.fromEntries(stateCatalog.map((competition, index) => [
    competition.id,
    { competitionId: competition.id, competitionComplete: true, finalRanking: stateClubs.slice(index * 2, index * 2 + 2).map(club => club.id) }
  ]));
  const aRelegated = brasileiraoSerieA2027Clubs.slice(0, 4).map(club => club.id);
  const bPromoted = brasileiraoSerieB2027Clubs.slice(0, 4).map(club => club.id);
  const bRelegated = brasileiraoSerieB2027Clubs.slice(16, 20).map(club => club.id);
  const cPromoted = brasileiraoSerieC2027Clubs.slice(0, 4).map(club => club.id);
  const cRelegated = brasileiraoSerieC2027Clubs.slice(22, 24).map(club => club.id);
  const dPromoted = brasileiraoSerieD2027Clubs.slice(0, 6).map(club => club.id);
  const dQualified = brasileiraoSerieD2027Clubs.slice(0, 32).map(club => club.id);
  const competitions = {
    "brasileirao-serie-a-2027": { competitionComplete: true, finalRanking: brasileiraoSerieA2027Clubs.map(club => club.id), relegated: aRelegated },
    "brasileirao-serie-b-2027": { competitionComplete: true, finalRanking: brasileiraoSerieB2027Clubs.map(club => club.id), promoted: bPromoted, relegated: bRelegated },
    "brasileirao-serie-c-2027": { competitionComplete: true, finalRanking: brasileiraoSerieC2027Clubs.map(club => club.id), promoted: cPromoted, relegated: cRelegated },
    "brasileirao-serie-d-2027": { competitionComplete: true, finalRanking: brasileiraoSerieD2027Clubs.map(club => club.id), promoted: dPromoted, qualifiedForNextSeason: dQualified },
    ...stateCompetitions
  };
  const globalFootballState = { seasons: { [String(previousYear)]: { seasonYear: previousYear, competitions } } };
  const clubs = [
    ...brasileiraoSerieA2027Clubs,
    ...brasileiraoSerieB2027Clubs,
    ...brasileiraoSerieC2027Clubs,
    ...brasileiraoSerieD2027Clubs,
    ...stateClubs
  ];
  const uniqueClubs = [...new Map(clubs.map(club => [club.id, club])).values()];
  return {
    globalFootballState,
    stateCatalog,
    clubs: uniqueClubs,
    rulesProvider: () => ({ nationalQualification: { serieD: { places: 2, excludeNationalSeries: ["A", "B", "C", "D"], season: 2028 } } })
  };
}

test("transição de 2027 para 2028 monta 20 clubes na A, 20 na B, 28 na C e 96 na D", () => {
  const fixture = makeFixtureState();
  const participants = getBrazilianSeasonParticipants(fixture.globalFootballState, 2028, {
    catalog: fixture.stateCatalog,
    clubs: fixture.clubs,
    rulesProvider: fixture.rulesProvider
  });
  assert.ok(participants);
  assert.equal(participants.serieA.length, 20);
  assert.equal(participants.serieB.length, 20);
  assert.equal(participants.serieC.length, 28);
  assert.equal(participants.serieD.length, 96);
  assert.equal(participants.transition.serieARelegated.length, 4);
  assert.equal(participants.transition.serieBPromoted.length, 4);
  assert.equal(participants.transition.serieBRelegated.length, 4);
  assert.equal(participants.transition.serieCPromoted.length, 4);
  assert.equal(participants.transition.serieCRelegated.length, 2);
  assert.equal(participants.transition.serieDPromoted.length, 6);
  assert.equal(participants.transition.stateQualified.length, 64);
  assert.equal(participants.transition.rankingPlaces, 4);
  for (const series of ["serieA", "serieB", "serieC", "serieD"]) {
    assert.equal(new Set(participants[series].map(club => club.id)).size, participants[series].length);
  }
});

test("não cria a temporada seguinte enquanto os quatro campeonatos nacionais anteriores não estiverem concluídos", () => {
  const fixture = makeFixtureState();
  fixture.globalFootballState.seasons["2027"].competitions["brasileirao-serie-d-2027"].competitionComplete = false;
  assert.equal(getBrazilianSeasonParticipants(fixture.globalFootballState, 2028, {
    catalog: fixture.stateCatalog,
    clubs: fixture.clubs,
    rulesProvider: fixture.rulesProvider
  }), null);
});

test("participantes calculados ficam estáveis quando gravados no estado da carreira", () => {
  const fixture = makeFixtureState();
  const participants = getBrazilianSeasonParticipants(fixture.globalFootballState, 2028, {
    catalog: fixture.stateCatalog,
    clubs: fixture.clubs,
    rulesProvider: fixture.rulesProvider
  });
  fixture.globalFootballState.seasonParticipants = { "2028": participants };
  const restored = getBrazilianSeasonParticipants(fixture.globalFootballState, 2028, {
    catalog: [],
    clubs: [],
    rulesProvider: () => null
  });
  assert.deepEqual(restored, participants);
});

test("as regras estaduais cadastradas completam as 64 vagas da Série D sem depender de lista externa", () => {
  const fixture = makeFixtureState();
  const stateCompetitions = competitionCatalog.filter(competition =>
    competition.country !== "Bolivia" &&
    competition.country !== "Chile" &&
    competition.country !== "Colômbia" &&
    competition.country !== "Equador" &&
    competition.country !== "Peru" &&
    competition.country !== "Uruguai" &&
    competition.country !== "Venezuela" &&
    competition.country !== "Belarus" &&
    competition.country !== "Cazaquistão" &&
    competition.federation && competition.federation !== "CBF" &&
    competition.federation !== "AFA" &&
    competition.federation !== "CONMEBOL" &&
    String(competition.id).endsWith("-2027") &&
    !/copa|taça|regional|seletivo/i.test(String(competition.tier ?? "") + " " + String(competition.name ?? ""))
  );
  for (const competition of stateCompetitions) {
    fixture.globalFootballState.seasons["2027"].competitions[competition.id] = {
      competitionId: competition.id,
      competitionComplete: true,
      finalRanking: clubCatalog.filter(club => (club.competitionIds ?? []).includes(competition.id)).map(club => club.id)
    };
  }
  const participants = getBrazilianSeasonParticipants(fixture.globalFootballState, 2028, {
    catalog: competitionCatalog,
    clubs: clubCatalog,
    rulesProvider: getCompetitionRules
  });
  assert.ok(participants);
  assert.equal(stateCompetitions.length, 27);
  assert.equal(participants.transition.stateQualified.length, 64);
  assert.equal(participants.serieD.length, 96);
});
