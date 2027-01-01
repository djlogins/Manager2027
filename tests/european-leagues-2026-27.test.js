import test from "node:test";
import assert from "node:assert/strict";
import { europeanLeagueClubs2026_27, europeanLeagues2026_27, uefaAccessList2027_28 } from "../js/data/european-leagues-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { rankRows } from "../js/core/national-league-engine.js";
import { getCareerStartDate, getCareerMatchSeasonYear, getTransferWindowForDate } from "../js/core/career-global-agenda.js";

const expected = [
  ["england-premier-league-2026-27",20,380,"2026-08-21","2027-05-28","england"],
  ["spain-laliga-2026-27",20,380,"2026-08-14","2027-05-28","spain"],
  ["germany-bundesliga-2026-27",18,306,"2026-08-28","2027-05-22","germany"],
  ["italy-serie-a-2026-27",20,380,"2026-08-23","2027-05-30","italy"],
  ["belgium-jupiler-pro-league-2026-27",18,306,"2026-08-07","2027-05-21","belgium"]
];

test("Etapa 76: catálogo europeu contém 78 clubes únicos e 4 ligas", () => {
  assert.equal(europeanLeagueClubs2026_27.length,96);
  assert.equal(new Set(europeanLeagueClubs2026_27.map(club => club.id)).size,96);
  assert.equal(europeanLeagues2026_27.length,5);
  for (const [id,count] of expected.map(([id,count])=>[id,count])) {
    assert.equal(getClubsForCompetition(id).length,count,id);
  }
});

test("Etapa 76: cinco ligas aparecem como disponíveis no catálogo geográfico", () => {
  for (const [id,,,,,countryId] of expected) {
    const entry = getCompetitionsForCountry(countryId).find(item => item.id === id);
    assert.ok(entry,id);
    assert.equal(entry.status,"available",id);
  }
});

test("Etapa 76: motor gera todos os jogos, rodadas e datas da temporada partida em 2026", () => {
  for (const [id,count,matches,firstDate,lastDate] of expected) {
    const engine = createSeasonEngine(id);
    const fixtures = engine.getFixtures();
    assert.equal(fixtures.length,matches,id);
    assert.equal(engine.getStandings().length,count,id);
    assert.equal(new Set(fixtures.map(match => match.round)).size,count === 18 ? 34 : 38,id);
    assert.equal(fixtures[0].date,firstDate,id);
    assert.equal(fixtures.at(-1).date,lastDate,id);
    assert.ok(fixtures.every(match => match.date >= "2026-07-01" && match.date <= "2027-05-31"),id);
    assert.equal(engine.getProgress().competitionComplete,false,id);
  }
});

test("Etapa 76: temporadas europeias futuras avançam um ano sem duplicar rodadas", () => {
  for (const [id,, , firstDate] of expected) {
    const current = createSeasonEngine(id, [], { seasonYear: 2027 }).getFixtures();
    const futureParticipants = id === "germany-bundesliga-2026-27" ? { germanyBundesliga: getClubsForCompetition(id) } : {};
    const next = createSeasonEngine(id, [], { seasonYear: 2028, participants: futureParticipants }).getFixtures();
    const nextFirstDate = String(firstDate).replace("2026-", "2027-");
    assert.equal(next.find(match => match.round === 1)?.date, nextFirstDate, id);
    assert.notEqual(next.find(match => match.round === 1)?.date, current.find(match => match.round === 1)?.date, id);
    const currentReturn = current.filter(match => match.round === 20);
    const nextReturn = next.filter(match => match.round === 20);
    assert.equal(nextReturn.length, (id.includes("bundesliga") || id.includes("belgium")) ? 9 : 10, id);
    assert.notEqual(nextReturn[0].date, currentReturn[0].date, id);
    assert.equal(new Set(next.map(match => match.date)).size, next.length / ((id.includes("bundesliga") || id.includes("belgium")) ? 9 : 10), id);
    const rounds = new Map();
    for (const match of next) {
      const list = rounds.get(match.round) ?? [];
      list.push(match);
      rounds.set(match.round, list);
    }
    const half = (id.includes("bundesliga") || id.includes("belgium")) ? 17 : 19;
    assert.equal(rounds.size, half * 2, id);
    for (let round = 1; round <= half * 2; round++) {
      const games = rounds.get(round) ?? [];
      const expectedGames = (id.includes("bundesliga") || id.includes("belgium")) ? 9 : 10;
      assert.equal(games.length, expectedGames, `${id} rodada ${round}`);
      assert.equal(new Set(games.flatMap(match => [match.home, match.away])).size, expectedGames * 2, `${id} clubes repetidos na rodada ${round}`);
    }
    const byPair = new Map(next.map(match => [`${match.round}|${match.home}|${match.away}`, match]));
    for (const match of next.filter(item => item.round <= half)) {
      assert.ok(byPair.has(`${match.round + half}|${match.away}|${match.home}`), `${id} mando não invertido: ${match.home} x ${match.away}`);
    }
  }
  // A próxima temporada brasileira depende dos resultados oficiais da anterior para definir os participantes.
  // Aqui validamos somente a data-base de 2027, sem fabricar classificação ou promover/rebaixar clubes.
  const brazilianBaseSeason = createSeasonEngine("brasileirao-serie-a-2027").getFixtures();
  assert.equal(brazilianBaseSeason[0].date, "2027-01-27");
});

test("Etapa 76: início da carreira europeia é 01/07/2026", () => {
  for (const [id,,,,,countryId] of expected) {
    const competition = getCompetitionById(id);
    assert.equal(getCareerStartDate(competition,{countryId}),"2026-07-01",id);
  }
});

test("Etapa 76: regras e referências UEFA estão registradas sem fixar vagas", () => {
  for (const [id] of expected) {
    const rules = getCompetitionRules(id);
    assert.ok(rules?.firstPhase);
    if (id === "belgium-jupiler-pro-league-2026-27") assert.equal(rules.continentalQualification.associationRank,8);
    else assert.equal(rules.continentalQualification.dynamic,true);
  }
});

test("Etapa 76: os 20 clubes da LaLiga usam escudos oficiais da LALIGA", () => {
  const clubs = getClubsForCompetition("spain-laliga-2026-27");
  assert.equal(clubs.length,20);
  assert.ok(clubs.every(club => /^https:\/\/assets\.laliga\.com\//.test(club.crestSource ?? "")));
});

test("Etapa 76: carreira europeia inicia no primeiro dia da janela de verão", () => {
  const start = getTransferWindowForDate("2026-07-01");
  assert.deepEqual(start,{id:"mid-year",label:"Janela do meio do ano",startDate:"2026-07-01",endDate:"2026-08-31"});
  assert.equal(getTransferWindowForDate("2026-08-31")?.id,"mid-year");
});

test("Etapa 76: partidas em 2026 usam o identificador da temporada europeia 2027", () => {
  for (const [id] of expected) {
    const seasonYear = getCareerMatchSeasonYear(
      { competitionId:id, season:2027, currentDate:"2026-07-01" },
      { competitionId:id, date:"2026-08-23" }
    );
    assert.equal(seasonYear,2027,id);
    assert.doesNotThrow(() => createSeasonEngine(id,[],{seasonYear}));
  }
});

test("Etapa 76: os 20 clubes da Premier League usam escudos oficiais da liga", () => {
  const clubs = getClubsForCompetition("england-premier-league-2026-27");
  assert.equal(clubs.length,20);
  assert.ok(clubs.every(club => /^https:\/\/resources\.premierleague\.com\/premierleague25\/badges-alt\/\d+\.svg$/.test(club.crestSource ?? "")));
});

test("Etapa 76: os 20 clubes da Serie A usam escudos oficiais da Lega Serie A", () => {
  const clubs = getClubsForCompetition("italy-serie-a-2026-27");
  assert.equal(clubs.length,20);
  assert.ok(clubs.every(club => /^https:\/\/media-sdp\.legaseriea\.it\/clubLogos\//.test(club.crestSource ?? "")));
});

test("Etapa 76: os 18 clubes da Bundesliga usam escudos atuais", () => {
  const clubs = getClubsForCompetition("germany-bundesliga-2026-27");
  assert.equal(clubs.length,18);
  assert.ok(clubs.every(club => /^https:\/\/assets\.football-logos\.cc\/logos\/germany\/1500x1500\/.+\.png$/.test(club.crestSource ?? "")));
});

test("Etapa 76: aplica o desempate direto da Espanha e Itália antes do saldo geral", () => {
  const rows = [
    {clubId:"a",clubName:"A",points:20,wins:5,goalDifference:-5,goalsFor:10,awayGoals:1,redCards:0,yellowCards:0},
    {clubId:"b",clubName:"B",points:20,wins:5,goalDifference:5,goalsFor:20,awayGoals:4,redCards:0,yellowCards:0}
  ];
  const fixtures = [
    {id:"a-home",home:"a",away:"b"},
    {id:"b-home",home:"b",away:"a"}
  ];
  const results = new Map([
    ["a-home",{homeGoals:2,awayGoals:0}],
    ["b-home",{homeGoals:1,awayGoals:1}]
  ]);
  assert.deepEqual(rankRows(rows,results,fixtures,["headToHeadPoints","headToHeadGoalDifference","goalDifference"]).map(row=>row.clubId),["a","b"]);
  assert.deepEqual(rankRows(rows,results,fixtures,["goalDifference","goalsFor","headToHead"]).map(row=>row.clubId),["b","a"]);
});

test("Etapa 76: quatro ligas recebem a distribuição-base UEFA 2027/28", () => {
  for (const countryId of ["england","italy","spain","germany"]) {
    const allocation = uefaAccessList2027_28[countryId];
    assert.equal(allocation.championsLeagueLeaguePhase,4);
    assert.equal(allocation.europaLeague.leaguePosition,5);
    assert.equal(allocation.europaLeague.cupWinner,true);
    assert.equal(allocation.conferenceLeague.leaguePosition,6);
  }
  const engine = createSeasonEngine("england-premier-league-2026-27");
  const places = engine.getNationalPlaces();
  assert.equal(places.accessList,"UEFA 2027/28");
  assert.equal(places.associationRank,1);
  assert.equal(places.status,"awaiting-season-completion");
});
