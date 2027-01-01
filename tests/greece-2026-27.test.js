import test from "node:test";
import assert from "node:assert/strict";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { greeceSuperLeagueClubs2026_27, greeceCupOnlyClubs2026_27 } from "../js/data/greece-2026-27.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { createGreeceLeagueSeasonEngine, createGreeceCupSeasonEngine } from "../js/core/greece-engine.js";

test("Etapa 88: Grécia cadastra 14 clubes da primeira divisão e 28 participantes da Copa", () => {
  assert.equal(greeceSuperLeagueClubs2026_27.length,14);
  assert.equal(greeceCupOnlyClubs2026_27.length,14);
  assert.equal(getClubsForCompetition("greece-super-league-2026-27").length,14);
  assert.equal(getClubsForCompetition("greece-cup-2026-27").length,28);
  assert.ok(greeceSuperLeagueClubs2026_27.every(club=>club.crestSource));
  assert.ok(greeceCupOnlyClubs2026_27.some(club=>club.id==="gr-ao-trikala"));
  assert.ok(greeceCupOnlyClubs2026_27.every(club=>club.crestSource));
  assert.deepEqual(greeceSuperLeagueClubs2026_27.filter(club=>club.uelLeaguePhase).map(club=>club.id).sort(),["gr-ofi","gr-olympiacos"]);
  assert.ok(greeceCupOnlyClubs2026_27.every(club=>club.competitionIds.length===1&&club.competitionIds[0]==="greece-cup-2026-27"));
});

test("Etapa 88: Super League aplica 26 rodadas, divisão 4-4-6 e nenhum rebaixamento", () => {
  const teams=getClubsForCompetition("greece-super-league-2026-27");
  const engine=createGreeceLeagueSeasonEngine({teams});
  const regular=engine.getFixtures();
  assert.equal(regular.length,182);
  assert.ok(regular.every(match=>match.phase==="regular"));
  for(const match of regular) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const all=engine.getFixtures();
  assert.equal(all.length,236);
  const standings=engine.getStandings();
  assert.equal(standings.championship.length,4);
  assert.equal(standings.europeanPlayoff.length,4);
  assert.equal(standings.playout.length,6);
  assert.equal(engine.getRules().relegationPlaces,0);
  assert.deepEqual(engine.getProgress().relegated,[]);
});

test("Etapa 88: vagas europeias gregas 2027/28 seguem o coeficiente-base da associação", () => {
  const engine=createGreeceLeagueSeasonEngine({teams:getClubsForCompetition("greece-super-league-2026-27")});
  const places=engine.getNationalPlaces();
  assert.equal(places.associationRank,11);
  assert.equal(places.places.championsLeaguePlayoff.round,"play-off-round");
  assert.equal(places.places.championsLeagueQualifying.round,"second-qualifying-round");
  assert.equal(places.places.europaLeague.round,"second-qualifying-round");
  assert.equal(places.places.conferenceLeague.round,"second-qualifying-round");
  assert.equal(getCompetitionRules("greece-super-league-2026-27").continentalQualification.europaLeague.cupWinnerRound,"play-off-round");
});

test("Etapa 88: Copa da Grécia cria 11 classificados e League Phase de 16 clubes com 2 jogos em casa e 2 fora", () => {
  const engine=createGreeceCupSeasonEngine({teams:getClubsForCompetition("greece-cup-2026-27")});
  assert.equal(engine.getRules().participants,28);
  const first=engine.getFixtures().find(match=>match.phase==="qualifying-1");
  assert.ok(first);
  assert.equal(first.home,"gr-ao-trikala");
  assert.equal(first.away,"gr-ael");
  assert.equal(engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0}).ok,true);
  const second=engine.getFixtures().filter(match=>match.phase==="qualifying-2");
  assert.equal(second.length,11);
  for(const match of second) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const fixtures=engine.getFixtures().filter(match=>match.phase==="league-phase");
  assert.equal(fixtures.length,32);
  const uelMatch=fixtures.find(match=>[match.home,match.away].includes("gr-ofi")&&[match.home,match.away].includes("gr-olympiacos"));
  assert.equal(uelMatch.date,"2026-09-16");
  assert.equal(fixtures.filter(match=>match.round===5&&match.date==="2026-10-28").length,7);
  const clubs=new Set(fixtures.flatMap(match=>[match.home,match.away]));
  assert.equal(clubs.size,16);
  for(const clubId of clubs) {
    const played=fixtures.filter(match=>match.home===clubId||match.away===clubId);
    assert.equal(played.length,4);
    assert.equal(played.filter(match=>match.home===clubId).length,2);
    assert.equal(played.filter(match=>match.away===clubId).length,2);
  }
});

test("Etapa 88: Copa da Grécia dá ao campeão a vaga-base no play-off da Europa League", () => {
  const rules=getCompetitionRules("greece-cup-2026-27");
  assert.equal(rules.participants.total,28);
  assert.equal(rules.continentalQualification.competition,"UEFA Europa League 2027/28");
  assert.equal(rules.continentalQualification.round,"play-off-round");
  assert.equal(rules.playerEligibility.minimumGreekNationalTeamEligiblePlayers,2);
  assert.equal(rules.playerEligibility.birthDateFrom,"2004-01-01");
  assert.equal(getCompetitionById("greece-cup-2026-27").status,"available");
});
