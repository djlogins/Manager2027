import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { CONMEBOL_ASSOCIATION_BY_CLUB, CONMEBOL_RANKING_2027, LIBERTADORES_2027, SULAMERICANA_2027 } from "../js/data/conmebol-2027.js";
import {
  buildLibertadoresGroupPots, buildSudamericanaGroupPots,
  drawConmebolGroups, generateConmebolGroupFixtures
} from "../js/core/conmebol-qualification.js";

const allClubs = [
  ...getClubsForCompetition("libertadores-2027"),
  ...getClubsForCompetition("sul-americana-2027")
];
const teamsById = Object.fromEntries(allClubs.map(club => [club.id, {
  ...club,
  countryId: club.countryId ?? CONMEBOL_ASSOCIATION_BY_CLUB[club.id]
}]));

test("Ranking CONMEBOL 2027 cobre todos os participantes iniciais", () => {
  const ids = new Set(allClubs.map(club => club.id));
  for (const id of ids) assert.ok(Object.hasOwn(CONMEBOL_RANKING_2027, id), `Ranking ausente para ${id}`);
});

test("Libertadores: quatro potes de oito preservam os campeões e os classificados da Fase 3", () => {
  const qualifiers = ["athletico-pr","america-cali","deportivo-tachira","aucas"];
  const pots = buildLibertadoresGroupPots({
    directTeams: LIBERTADORES_2027.groupDirect,
    phase3Winners: qualifiers,
    libertadoresChampion: "palmeiras",
    sudamericanaChampion: "boca-juniors"
  });
  assert.deepEqual(pots.map(pot => pot.length), [8,8,8,8]);
  assert.ok(pots[0].some(team => team.clubId === "palmeiras"));
  assert.ok(pots[0].some(team => team.clubId === "boca-juniors"));
  assert.deepEqual(pots[3].filter(team => team.source === "libertadores-phase3").map(team => team.clubId).sort(), qualifiers.sort());
});

test("Libertadores: sorteio respeita a restrição de país com exceção para um classificado da Fase 3", () => {
  const pots = buildLibertadoresGroupPots({
    directTeams: LIBERTADORES_2027.groupDirect,
    phase3Winners: ["athletico-pr","america-cali","deportivo-tachira","aucas"],
    libertadoresChampion: "palmeiras",
    sudamericanaChampion: "boca-juniors"
  });
  const groups = drawConmebolGroups({ pots, teamsById, seed: "libertadores-2027", allowSameCountryWithPhase3: true });
  assert.equal(Object.keys(groups).length, 8);
  for (const group of Object.values(groups)) {
    assert.equal(group.teams.length, 4);
    const countries = new Map();
    for (const entry of group.teams) {
      const country = teamsById[entry.clubId].countryId ?? teamsById[entry.clubId].country;
      countries.set(country, [...(countries.get(country) ?? []), entry]);
    }
    for (const entries of countries.values()) {
      if (entries.length > 1) {
        assert.equal(entries.length, 2);
        assert.ok(entries.some(entry => entry.source === "libertadores-phase3"));
      }
    }
  }
  const fixtures = generateConmebolGroupFixtures({ competitionId: "libertadores-2027", groups });
  assert.equal(fixtures.length, 96);
  assert.equal(new Set(fixtures.map(match => match.id)).size, 96);
});

test("Sul-Americana: potes incluem quatro perdedores da Fase 3 e o sorteio evita países repetidos", () => {
  const preliminaryWinners = [
    "nacional-potosi","guabira","universidad-catolica","nublense",
    "independiente-medellin","once-caldas","libertad-fc-ecuador","guayaquil-city",
    "guarani-paraguay","sportivo-ameliano","cienciano","cusco-fc",
    "wanderers-uru","racing-uru","ucv-venezuela","estudiantes-merida"
  ];
  const losers = ["athletico-pr","deportivo-tachira","aucas","coquimbo-unido"];
  const pots = buildSudamericanaGroupPots({
    directAndPreliminaryWinners: [...SULAMERICANA_2027.directGroups, ...preliminaryWinners],
    libertadoresPhase3Losers: losers
  });
  assert.deepEqual(pots.map(pot => pot.length), [8,8,8,8]);
  assert.deepEqual(pots[3].filter(team => team.source === "libertadores-phase3").map(team => team.clubId).sort(), losers.sort());
  const groups = drawConmebolGroups({ pots, teamsById, seed: "sul-americana-2027" });
  for (const group of Object.values(groups)) {
    assert.equal(group.teams.length, 4);
    const countries = group.teams.map(entry => teamsById[entry.clubId].countryId ?? teamsById[entry.clubId].country);
    assert.equal(new Set(countries).size, 4);
  }
  const fixtures = generateConmebolGroupFixtures({ competitionId: "sul-americana-2027", groups });
  assert.equal(fixtures.length, 96);
});
