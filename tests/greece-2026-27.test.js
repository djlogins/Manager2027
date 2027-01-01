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
  const cupClubs=getClubsForCompetition("greece-cup-2026-27");
  assert.equal(cupClubs.find(club=>club.id==="gr-levadiakos").cupSeed,5);
  assert.equal(cupClubs.find(club=>club.id==="gr-ofi").cupSeed,6);
  assert.equal(cupClubs.find(club=>club.id==="gr-ao-trikala").cupSeed,28);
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
  assert.equal(engine.getRules().playerEligibility.minimumGreekNationalTeamEligiblePlayers,2);
  assert.equal(engine.getRules().final.venue,"OAKA");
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
  const engine=createGreeceCupSeasonEngine({teams:getClubsForCompetition("greece-cup-2026-27")});
  const rules=getCompetitionRules("greece-cup-2026-27");
  assert.equal(rules.participants.total,28);
  assert.equal(rules.continentalQualification.competition,"UEFA Europa League 2027/28");
  assert.equal(rules.continentalQualification.round,"play-off-round");
  assert.equal(rules.playerEligibility.minimumGreekNationalTeamEligiblePlayers,2);
  assert.equal(rules.playerEligibility.birthDateFrom,"2004-01-01");
  assert.equal(engine.getNationalPlaces().europaLeaguePlayoffRound,1);
  assert.equal(getCompetitionById("greece-cup-2026-27").status,"available");
});

test("Etapa 88: semifinais têm a volta na casa do vencedor do 1º ou 2º quarto e a final exige prorrogação", () => {
  const engine=createGreeceCupSeasonEngine({teams:getClubsForCompetition("greece-cup-2026-27")});
  const first=engine.getFixtures().find(match=>match.phase==="qualifying-1");
  engine.recordMatchResult(first.id,{homeGoals:1,awayGoals:0});
  for(const match of engine.getFixtures().filter(match=>match.phase==="qualifying-2")) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  for(const match of engine.getFixtures().filter(match=>match.phase==="league-phase")) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  for(const match of engine.getFixtures().filter(match=>match.phase==="playoff")) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  for(const match of engine.getFixtures().filter(match=>match.phase==="quarter-final")) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  const semis=engine.getFixtures().filter(match=>match.phase==="semi-final");
  assert.equal(semis.length,4);
  for(const firstLeg of semis.filter(match=>match.leg===1)) {
    const secondLeg=semis.find(match=>match.tieIndex===firstLeg.tieIndex&&match.leg===2);
    assert.equal(secondLeg.home,firstLeg.away);
    assert.equal(secondLeg.away,firstLeg.home);
    engine.recordMatchResult(firstLeg.id,{homeGoals:1,awayGoals:0});
    assert.equal(engine.recordMatchResult(secondLeg.id,{homeGoals:1,awayGoals:0}).reason,"extra-time-required");
    assert.equal(engine.recordMatchResult(secondLeg.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:0,extraTimeAwayGoals:0}).reason,"penalties-required");
    assert.equal(engine.recordMatchResult(secondLeg.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:1,extraTimeAwayGoals:0}).ok,true);
  }
  const final=engine.getFixtures().find(match=>match.phase==="final");
  assert.ok(final);
  assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1}).reason,"extra-time-required");
  assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1,extraTimeHomeGoals:0,extraTimeAwayGoals:0}).reason,"penalties-required");
  assert.equal(engine.recordMatchResult(final.id,{homeGoals:1,awayGoals:1,extraTimeHomeGoals:1,extraTimeAwayGoals:0}).ok,true);
  assert.equal(engine.getProgress().champion,final.home);
});

test("Etapa 88: vaga extra da Europa League passa ao 5º se o campeão da Copa terminar no top 4", () => {
  const engine=createGreeceLeagueSeasonEngine({teams:getClubsForCompetition("greece-super-league-2026-27")});
  const regular=engine.getFixtures();
  for(const match of regular) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const split=engine.getFixtures().filter(match=>match.phase!=="regular");
  for(const match of split) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const ranking=engine.getProgress().finalRanking;
  const cupWinnerInTopFour=engine.getNationalPlaces(ranking[0]);
  assert.equal(cupWinnerInTopFour.places.extraEuropaLeagueCandidate.status,"allocated");
  assert.deepEqual(cupWinnerInTopFour.places.extraEuropaLeagueCandidate.clubs,[ranking[4]]);
  const cupWinnerOutsideTopFour=engine.getNationalPlaces(ranking[4]);
  assert.equal(cupWinnerOutsideTopFour.places.extraEuropaLeagueCandidate.status,"not-eligible");
});
