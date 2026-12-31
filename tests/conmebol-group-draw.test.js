import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { CONMEBOL_ASSOCIATION_BY_CLUB, CONMEBOL_RANKING_2027, LIBERTADORES_2027, SULAMERICANA_2027 } from "../js/data/conmebol-2027.js";
import {
  buildLibertadoresGroupPots, buildSudamericanaGroupPots,
  buildSudamericanaPlayoffFixtures, calculateConmebolGroupStandings,
  drawConmebolGroups, generateConmebolGroupFixtures,
  rankConmebolGroupPlacements, resolveConmebolTwoLegTie
} from "../js/core/conmebol-qualification.js";

const allClubs = [
  ...getClubsForCompetition("libertadores-2027"),
  ...getClubsForCompetition("sul-americana-2027")
];
const teamsById = Object.fromEntries(allClubs.map(club => [club.id, {
  ...club,
  countryId: club.countryId || CONMEBOL_ASSOCIATION_BY_CLUB[club.id]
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
  const groups = drawConmebolGroups({ pots, teamsById, seed: "libertadores-2027", allowSameCountryWithPhase3: true, fixedGroupA: "palmeiras" });
  assert.equal(Object.keys(groups).length, 8);
  assert.equal(groups.A.teams[0].clubId, "palmeiras");
  for (const group of Object.values(groups)) {
    assert.equal(group.teams.length, 4);
    const countries = new Map();
    for (const entry of group.teams) {
      const country = teamsById[entry.clubId].countryId || teamsById[entry.clubId].country;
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


test("Desempate CONMEBOL: aplica mini-tabela entre clubes empatados antes do saldo geral", () => {
  const group = { teams: ["A","B","C","D"] };
  const fixtures = [
    { id:"ab1",home:"A",away:"B" }, { id:"ab2",home:"B",away:"A" },
    { id:"bc1",home:"B",away:"C" }, { id:"bc2",home:"C",away:"B" },
    { id:"ca1",home:"C",away:"A" }, { id:"ca2",home:"A",away:"C" },
    { id:"ad1",home:"D",away:"A" }, { id:"ad2",home:"A",away:"D" },
    { id:"bd1",home:"D",away:"B" }, { id:"bd2",home:"B",away:"D" },
    { id:"cd1",home:"D",away:"C" }, { id:"cd2",home:"C",away:"D" }
  ];
  const results = {
    ab1:{homeGoals:1,awayGoals:0}, ab2:{homeGoals:0,awayGoals:1},
    bc1:{homeGoals:2,awayGoals:0}, bc2:{homeGoals:0,awayGoals:2},
    ca1:{homeGoals:3,awayGoals:0}, ca2:{homeGoals:0,awayGoals:3},
    ad1:{homeGoals:1,awayGoals:0}, ad2:{homeGoals:0,awayGoals:1},
    bd1:{homeGoals:1,awayGoals:0}, bd2:{homeGoals:0,awayGoals:1},
    cd1:{homeGoals:1,awayGoals:0}, cd2:{homeGoals:0,awayGoals:1}
  };
  const table = calculateConmebolGroupStandings({ group, fixtures, results });
  assert.deepEqual(table.map(row => row.clubId), ["D","B","C","A"]);
  assert.deepEqual(table.slice(1).map(row => row.points), [6,6,6]);
});

test("Desempate CONMEBOL: cartões vermelhos e amarelos são aplicados após saldo e gols", () => {
  const group = { teams: ["A","B","C","D"] };
  const fixtures = [];
  const results = {};
  let index = 0;
  for (let i=0;i<4;i++) for (let j=i+1;j<4;j++) {
    const home=group.teams[i], away=group.teams[j];
    for (let leg=0;leg<2;leg++) {
      const id="draw-"+(++index);
      fixtures.push({id,home:leg===0?home:away,away:leg===0?away:home});
      results[id]={homeGoals:0,awayGoals:0};
    }
  }
  results[fixtures[0].id].homeRedCards=1;
  results[fixtures[1].id].homeYellowCards=1;
  const table = calculateConmebolGroupStandings({ group, fixtures, results, seed:"cartoes" });
  assert.equal(table[3].clubId, "A");
  assert.equal(table[3].redCards, 1);
  assert.equal(table.find(row => row.clubId === "B").yellowCards, 1);
});


test("Confronto CONMEBOL: saldo agregado define sem regra de gol fora", () => {
  const result = resolveConmebolTwoLegTie({
    firstLeg: { home:"A", away:"B", result:{homeGoals:1,awayGoals:0} },
    secondLeg: { home:"B", away:"A", result:{homeGoals:2,awayGoals:0} }
  });
  assert.equal(result.winner, "B");
  assert.equal(result.decidedBy, "aggregate");
  assert.equal(result.aggregate.A, 1);
  assert.equal(result.aggregate.B, 2);
});

test("Confronto CONMEBOL: empate agregado exige pênaltis na volta", () => {
  const tied = resolveConmebolTwoLegTie({
    firstLeg: { home:"A", away:"B", result:{homeGoals:1,awayGoals:0} },
    secondLeg: { home:"B", away:"A", result:{homeGoals:1,awayGoals:0} }
  });
  assert.equal(tied.requiresPenalties, true);
  assert.equal(tied.winner, null);
  const decided = resolveConmebolTwoLegTie({
    firstLeg: { home:"A", away:"B", result:{homeGoals:1,awayGoals:0} },
    secondLeg: { home:"B", away:"A", result:{homeGoals:1,awayGoals:0,homePenalties:4,awayPenalties:3} }
  });
  assert.equal(decided.winner, "B");
  assert.equal(decided.decidedBy, "penalties");
});


test("Playoff da Sul-Americana: cruza 9º vs 24º e deixa o terceiro da Libertadores em casa na ida", () => {
  const runners = Array.from({length:8},(_,i)=>"sula-"+(i+9));
  const thirds = Array.from({length:8},(_,i)=>"lib-"+(i+17));
  const ties = buildSudamericanaPlayoffFixtures({
    sudamericanaRunnerUps: runners,
    libertadoresThirds: thirds,
    firstLegDate:"2027-07-13",
    secondLegDate:"2027-07-20"
  });
  assert.equal(ties.length,8);
  assert.equal(ties[0].firstLeg.home,"lib-24");
  assert.equal(ties[0].firstLeg.away,"sula-9");
  assert.equal(ties[7].firstLeg.home,"lib-17");
  assert.equal(ties[7].firstLeg.away,"sula-16");
  assert.equal(ties[0].secondLeg.home,"sula-9");
  assert.equal(ties[0].secondLeg.away,"lib-24");
});


test("CONMEBOL: ordena primeiros, segundos e terceiros por desempenho entre grupos", () => {
  const groups = Object.fromEntries(Array.from({length:8},(_,i)=>["ABCDEFGH"[i],{
    standings:[
      {clubId:"w"+i,rank:1,points:18-i,goalDifference:10,goalsFor:15,redCards:0,yellowCards:1},
      {clubId:"r"+i,rank:2,points:12-i,goalDifference:5,goalsFor:10,redCards:0,yellowCards:2},
      {clubId:"t"+i,rank:3,points:8-i,goalDifference:1,goalsFor:6,redCards:1,yellowCards:3},
      {clubId:"x"+i,rank:4,points:0,goalDifference:-16,goalsFor:1,redCards:2,yellowCards:8}
    ]
  }]));
  const winners = rankConmebolGroupPlacements({groups,position:1});
  const runners = rankConmebolGroupPlacements({groups,position:2});
  const thirds = rankConmebolGroupPlacements({groups,position:3});
  assert.equal(winners[0].clubId,"w0");
  assert.equal(runners[0].clubId,"r0");
  assert.equal(thirds[0].clubId,"t0");
  assert.equal(thirds[7].performanceRank,8);
});
