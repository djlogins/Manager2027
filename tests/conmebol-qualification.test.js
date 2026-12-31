import test from "node:test";
import assert from "node:assert/strict";
import { getParaguayContinentalPlaces } from "../js/core/paraguay-engine.js";
import { CONMEBOL_RANKING_2027_COMPLETE } from "../js/data/conmebol-2027.js";
import {
  allocateConmebolSeason,
  buildSudamericana2027Entry,
  buildSudamericanaGroupEntrants,
  buildSudamericanaPlayoffEntrants,
  collectConmebolNationalPlaces
} from "../js/core/conmebol-qualification.js";

const nationalPlaces = Object.fromEntries([
  ["argentina", 6], ["bolivia", 4], ["brazil", 7], ["chile", 4], ["colombia", 4],
  ["ecuador", 4], ["paraguay", 4], ["peru", 4], ["uruguay", 4], ["venezuela", 4]
].map(([association, count]) => [association, {
  libertadores: Array.from({ length: count }, (_, i) => association + "-lib-" + (i + 1)),
  sudamericana: Array.from({ length: association === "argentina" || association === "brazil" ? 6 : 4 }, (_, i) => association + "-sul-" + (i + 1))
}]));

test("CONMEBOL: respeita as 45 vagas nacionais da Libertadores e não duplica clubes", () => {
  const result = allocateConmebolSeason({ nationalPlaces });
  assert.equal(result.competitions.libertadores.length, 45);
  assert.equal(new Set(result.competitions.libertadores.map(row => row.clubId)).size, 45);
  assert.equal(result.complete, true);
});

test("CONMEBOL: campeões continentais entram sem duplicar vaga nacional", () => {
  const result = allocateConmebolSeason({
    nationalPlaces,
    libertadoresChampion: "argentina-lib-3",
    sudamericanaChampion: "brazil-sul-2"
  });
  assert.equal(result.competitions.libertadores.length, 46);
  assert.equal(result.competitions.libertadores.filter(row => row.clubId === "argentina-lib-3").length, 1);
  assert.equal(result.competitions.libertadores.filter(row => row.clubId === "brazil-sul-2").length, 1);
  assert.equal(result.competitions.sudamericana.some(row => row.clubId === "brazil-sul-2"), false);
});

test("Libertadores 2027/2028: soma os dois campeões continentais às 45 vagas nacionais", () => {
  const result = allocateConmebolSeason({
    nationalPlaces,
    libertadoresChampion: "holder-libertadores",
    sudamericanaChampion: "holder-sudamericana"
  });
  assert.equal(result.competitions.libertadores.length, 47);
  assert.equal(new Set(result.competitions.libertadores.map(row => row.clubId)).size, 47);
});

test("Sul-Americana 2027: total inicial de 44 clubes antes das transferências da Libertadores", () => {
  const result = buildSudamericana2027Entry({ nationalPlaces });
  assert.equal(result.preliminary.length + result.directGroups.length, 44);
});

test("CONMEBOL: repassa vagas nacionais quando campeões continentais já estavam classificados", () => {
  const extended = JSON.parse(JSON.stringify(nationalPlaces));
  extended.argentina.libertadores.push("argentina-lib-7");
  extended.brazil.sudamericana.push("brazil-sul-7");
  const result = allocateConmebolSeason({
    nationalPlaces: extended,
    libertadoresChampion: "argentina-lib-3",
    sudamericanaChampion: "brazil-sul-2"
  });
  assert.equal(result.competitions.libertadores.length, 47);
  assert.equal(new Set(result.competitions.libertadores.map(row => row.clubId)).size, 47);
  assert.ok(result.competitions.libertadores.some(row => row.clubId === "argentina-lib-7"));
  assert.equal(result.competitions.sudamericana.length, 44);
  assert.ok(result.competitions.sudamericana.some(row => row.clubId === "brazil-sul-7"));
  assert.equal(result.competitions.sudamericana.some(row => row.clubId === "brazil-sul-2"), false);
  assert.equal(result.missing.length, 0);
});

test("CONMEBOL: aponta vagas nacionais ausentes sem inventar classificados", () => {
  const result = allocateConmebolSeason({ nationalPlaces: { brazil: { libertadores: ["a"], sudamericana: ["b"] } } });
  assert.ok(result.missing.length > 0);
  assert.equal(result.competitions.libertadores.length, 1);
});

test("Sul-Americana 2027: 32 entram na preliminar e 12 diretamente nos grupos", () => {
  const result = buildSudamericana2027Entry({ nationalPlaces });
  assert.equal(result.preliminaryClubCount, 32);
  assert.equal(result.directGroupClubCount, 12);
  assert.equal(result.complete, true);
});

test("Sul-Americana: 16 vencedores, 12 diretos e quatro transferidos completam 32", () => {
  const result = buildSudamericanaGroupEntrants({
    preliminaryWinners: Array.from({ length: 16 }, (_, i) => "winner-" + i),
    directGroups: Array.from({ length: 12 }, (_, i) => "direct-" + i),
    libertadoresThirdQualifyingLosers: Array.from({ length: 4 }, (_, i) => "lib-loser-" + i)
  });
  assert.equal(result.clubs.length, 32);
  assert.equal(result.complete, true);
});

test("Sul-Americana: terceiros dos oito grupos da Libertadores vão ao playoff", () => {
  const groups = Array.from({ length: 8 }, (_, i) => ({
    rows: [{ clubId: "first-" + i }, { clubId: "second-" + i }, { clubId: "third-" + i }, { clubId: "fourth-" + i }]
  }));
  assert.equal(buildSudamericanaPlayoffEntrants(groups).length, 8);
});

test("CONMEBOL: agrega vagas nacionais registradas nos snapshots por associação", () => {
  const catalog = [
    { id: "liga-argentina", country: "Argentina" },
    { id: "copa-argentina", country: "Argentina" },
    { id: "liga-peru", country: "Peru" },
    { id: "liga-uruguai", country: "Uruguai", countryId: "uruguay" }
  ];
  const collected = collectConmebolNationalPlaces({
    competitions: {
      "liga-argentina": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["arg-lib-1", "arg-lib-2"] },
        copaSulAmericana2028: { clubs: ["arg-sul-1"] }
      } } },
      "copa-argentina": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["arg-cup-winner"] }
      } } },
      "liga-peru": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["per-lib-1"] },
        copaSulAmericana2028: { clubs: ["per-sul-1"] }
      } } },
      "liga-uruguai": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["uru-lib-1"] },
        copaSulAmericana2028: { clubs: ["uru-sul-1"] }
      } } }
    }
  }, catalog);
  assert.deepEqual(collected.argentina.libertadores, ["arg-lib-1", "arg-lib-2", "arg-cup-winner"]);
  assert.deepEqual(collected.argentina.sudamericana, ["arg-sul-1"]);
  assert.deepEqual(collected.peru.libertadores, ["per-lib-1"]);
  assert.deepEqual(collected.uruguay.libertadores, ["uru-lib-1"]);
  assert.deepEqual(collected.uruguay.sudamericana, ["uru-sul-1"]);
});


test("CONMEBOL: identifica competições brasileiras sem campo country e prioriza finalistas da Copa", () => {
  const catalog = [
    { id: "brasileirao-serie-a-2027" },
    { id: "copa-do-brasil-2027" }
  ];
  const collected = collectConmebolNationalPlaces({
    competitions: {
      "brasileirao-serie-a-2027": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["br-1", "br-2", "br-3", "br-4", "br-5"] },
        copaSulAmericana2028: { clubs: ["br-1", "br-2", "br-3", "br-4", "br-5", "br-6", "br-7", "br-8"] },
        brazilianLeagueRanking: ["br-1", "br-2", "br-3", "br-4", "br-5", "br-cup-winner", "br-cup-runner-up", "br-8", "br-9", "br-10", "br-11", "br-12", "br-13"]
      } } },
      "copa-do-brasil-2027": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["br-cup-winner", "br-cup-runner-up"] }
      } } }
    }
  }, catalog);
  assert.deepEqual(collected.brazil.libertadores, [
    "br-1", "br-2", "br-3", "br-4", "br-cup-winner", "br-cup-runner-up", "br-5"
  ]);
  assert.deepEqual(collected.brazil.sudamericana, ["br-8", "br-9", "br-10", "br-11", "br-12", "br-13"]);
  assert.deepEqual(collected.brazil.libertadoresEntries.map(row => row.phase),
    ["group", "group", "group", "group", "group", "preliminary", "preliminary"]);
});

test("CONMEBOL: marca vaga da Sul-Americana ausente quando há sobreposição com a Libertadores", () => {
  const overlapping = Object.fromEntries(Object.entries(nationalPlaces).map(([association, places]) => [association, {
    ...places,
    sudamericana: association === "argentina"
      ? [...places.libertadores.slice(0, 6)]
      : places.sudamericana
  }]));
  const result = allocateConmebolSeason({ nationalPlaces: overlapping });
  assert.ok(result.missing.some(item => item.associationId === "argentina" && item.competition === "sudamericana"));
  assert.equal(result.complete, false);
});


test("CONMEBOL: consolida vagas paraguaias da liga e da Copa Paraguay", () => {
  const leagueRanking = ["py-a", "py-b", "py-c", "py-d", "py-e", "py-f", "py-g", "py-h", "py-i", "py-j", "py-k", "py-l"];
  const teams = leagueRanking.map(id => ({ id, competitionIds: ["paraguay-primera-2027"] }));
  const result = getParaguayContinentalPlaces({
    leagueProgress: { competitionComplete: true, aperturaChampion: "py-a", clausuraChampion: "py-b", finalRanking: leagueRanking },
    cupProgress: { competitionComplete: true, finalRanking: ["py-cup", "py-cup-2", "py-cup-3"] },
    teams
  });
  assert.equal(result.status, "completed");
  assert.equal(result.places.copaLibertadores2028.clubs.length, 4);
  assert.equal(result.places.copaLibertadores2028.phase1[0], "py-cup");
  assert.equal(result.places.copaSulAmericana2028.clubs.length, 4);
});


test("Brasil: distribui as sete vagas da Libertadores conforme o REC 2027", async () => {
  const { buildBrazilianContinentalPlaces2028 } = await import("../js/core/conmebol-qualification.js");
  const result = buildBrazilianContinentalPlaces2028({
    leagueRanking: ["br-1","br-2","br-3","br-4","br-5","br-cup-champ","br-cup-runner","br-8","br-9","br-10","br-11","br-12","br-13"],
    cupChampion: "br-cup-champ",
    cupRunnerUp: "br-cup-runner"
  });
  assert.equal(result.libertadores.length, 7);
  assert.deepEqual(result.libertadores.slice(0, 5).map(row => row.clubId),
    ["br-1","br-2","br-3","br-4","br-cup-champ"]);
  assert.deepEqual(result.libertadores.slice(5).map(row => row.clubId),
    ["br-cup-runner","br-5"]);
  assert.deepEqual(result.libertadores.map(row => row.phase),
    ["group","group","group","group","group","preliminary","preliminary"]);
  assert.deepEqual(result.sudamericana.map(row => row.clubId),
    ["br-8","br-9","br-10","br-11","br-12","br-13"]);
  assert.equal(result.complete, true);
});

test("Brasil: se o campeão da Copa também for campeão continental, o vice herda a vaga direta", async () => {
  const { buildBrazilianContinentalPlaces2028 } = await import("../js/core/conmebol-qualification.js");
  const result = buildBrazilianContinentalPlaces2028({
    leagueRanking: ["br-1","br-2","br-3","br-4","br-5","br-6","br-7","br-8","br-9","br-10","br-11","br-12"],
    cupChampion: "br-1",
    cupRunnerUp: "br-7",
    continentalChampions: ["br-1"]
  });
  assert.deepEqual(result.libertadores.slice(0, 5).map(row => row.clubId),
    ["br-2","br-3","br-4","br-7","br-5"]);
  assert.deepEqual(result.libertadores.slice(5).map(row => row.clubId), ["br-6","br-8"]);
  assert.equal(result.sudamericana.some(row => row.clubId === "br-1"), false);
});

test("Brasil: não classifica clube inelegível à Série A 2028 e repassa pela tabela", async () => {
  const { buildBrazilianContinentalPlaces2028 } = await import("../js/core/conmebol-qualification.js");
  const result = buildBrazilianContinentalPlaces2028({
    leagueRanking: ["br-1","br-2","br-3","br-4","br-5","br-6","br-7","br-8","br-9","br-10","br-11","br-12"],
    cupChampion: "br-1",
    cupRunnerUp: "br-6",
    eligibleSerieA2028: ["br-1","br-2","br-3","br-4","br-6","br-7","br-8","br-9","br-10","br-11","br-12"]
  });
  assert.equal(result.libertadores.some(row => row.clubId === "br-5"), false);
  assert.equal(result.libertadores.length, 7);
  assert.equal(result.libertadores.some(row => row.clubId === "br-7"), true);
});


test("CONMEBOL: mantém cinco vagas brasileiras em grupos e duas preliminares após repasse continental", () => {
  const extended = JSON.parse(JSON.stringify(nationalPlaces));
  extended.brazil.leagueRanking = Array.from({ length: 20 }, (_, i) => "brazil-league-" + (i + 1));
  extended.brazil.libertadores = extended.brazil.leagueRanking.slice(0, 7);
  extended.brazil.cupChampion = "brazil-league-1";
  extended.brazil.cupRunnerUp = "brazil-league-2";
  extended.brazil.eligibleSerieA2028 = extended.brazil.leagueRanking;
  const result = allocateConmebolSeason({
    nationalPlaces: extended,
    libertadoresChampion: "brazil-league-1",
    sudamericanaChampion: "continental-sul-winner"
  });
  const brazilRows = result.competitions.libertadores.filter(row => row.associationId === "brazil");
  const brazilNationalRows = brazilRows.filter(row => row.source === "national");
  assert.equal(brazilNationalRows.length, 7);
  assert.equal(brazilNationalRows.filter(row => row.phase === "group").length, 5);
  assert.equal(brazilNationalRows.filter(row => row.phase === "preliminary").length, 2);
  assert.equal(brazilNationalRows.some(row => row.clubId === "brazil-league-1"), false);
  assert.ok(result.competitions.libertadores.some(row => row.clubId === "brazil-league-1" && row.source === "continental-champion"));
  assert.ok(brazilNationalRows.some(row => row.clubId === "brazil-league-2" && row.phase === "group"));
});


test("Brasil: não fecha sete vagas enquanto a Copa do Brasil não tiver campeão e vice", () => {
  const catalog = [
    { id: "brasileirao-serie-a-2027" },
    { id: "copa-do-brasil-2027" }
  ];
  const collected = collectConmebolNationalPlaces({
    competitions: {
      "brasileirao-serie-a-2027": { nationalPlaces: { places: {
        copaLibertadores2028: { clubs: ["br-1","br-2","br-3","br-4","br-5"] },
        brazilianLeagueRanking: ["br-1","br-2","br-3","br-4","br-5","br-6","br-7","br-8","br-9","br-10","br-11","br-12"]
      } } }
    }
  }, catalog);
  assert.deepEqual(collected.brazil.libertadores, ["br-1","br-2","br-3","br-4","br-5"]);
  assert.equal(collected.brazil.libertadoresEntries, undefined);
});


test("CONMEBOL: usa vagas consolidadas da liga e ordena a exceção da copa boliviana",()=>{
  const catalog=[
    {id:"liga-profesional-argentina-2027",country:"Argentina"},
    {id:"copa-argentina-2027",country:"Argentina"},
    {id:"division-profesional-bolivia-2027",country:"Bolívia"},
    {id:"copa-division-profesional-bolivia-2027",country:"Bolívia"}
  ];
  const seasonSnapshot={competitions:{
    "liga-profesional-argentina-2027":{nationalPlaces:{places:{
      copaLibertadores2028:{clubs:["arg-lib-1","arg-lib-2","arg-lib-3","arg-lib-4","arg-lib-5","arg-lib-6"]},
      copaSulAmericana2028:{clubs:["arg-sul-1","arg-sul-2","arg-sul-3","arg-sul-4","arg-sul-5","arg-sul-6"]}
    }}},
    "copa-argentina-2027":{nationalPlaces:{places:{copaLibertadores2028:{clubs:["arg-cup-champion"]}}}},
    "division-profesional-bolivia-2027":{nationalPlaces:{places:{
      copaLibertadores2028:{clubs:["bol-lib-1","bol-lib-2"]},
      copaSulAmericana2028:{clubs:["bol-sul-1","bol-sul-2","bol-sul-3","bol-sul-4"]}
    }}},
    "copa-division-profesional-bolivia-2027":{nationalPlaces:{places:{
      copaLibertadores2028:{clubs:["bol-cup-champion","bol-cup-runner-up"]}
    }}}
  }};
  const collected=collectConmebolNationalPlaces(seasonSnapshot,catalog);
  assert.deepEqual(collected.argentina.libertadores,["arg-lib-1","arg-lib-2","arg-lib-3","arg-lib-4","arg-lib-5","arg-lib-6"]);
  assert.deepEqual(collected.bolivia.libertadores,["bol-lib-1","bol-lib-2","bol-cup-champion","bol-cup-runner-up"]);
});


test("Alocação CONMEBOL 2028 não fica completa sem os dois campeões continentais",()=>{
  const allocation=allocateConmebolSeason({
    nationalPlaces:{},
    requireContinentalChampions:true
  });
  assert.equal(allocation.complete,false);
  assert.ok(allocation.missing.some(item=>item.competition==="libertadores"&&item.source==="continental-champion"));
  assert.ok(allocation.missing.some(item=>item.competition==="sudamericana"&&item.source==="continental-champion"));
});


test("potes continentais usam a fotografia oficial consolidada do ranking CONMEBOL 2027", () => {
  assert.equal(CONMEBOL_RANKING_2027_COMPLETE.palmeiras, 1);
  assert.equal(CONMEBOL_RANKING_2027_COMPLETE["boca-juniors"], 3);
  assert.equal(CONMEBOL_RANKING_2027_COMPLETE["botafogo-rj"], 20);
  assert.equal(CONMEBOL_RANKING_2027_COMPLETE["wanderers-uru"], 110);
});
