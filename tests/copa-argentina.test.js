import test from "node:test";
import assert from "node:assert/strict";
import { createCopaArgentinaSeasonEngine } from "../js/core/copa-argentina-engine.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";

const id="copa-argentina-2027";
const teams=getClubsForCompetition(id);

test("Copa Argentina 2027 cadastra os 64 participantes sem duplicidade",()=>{
  assert.equal(teams.length,64);
  assert.equal(new Set(teams.map(team=>team.id)).size,64);
  assert.equal(teams.filter(team=>team.country==="Argentina").length,64);
  assert.equal(getCompetitionById(id).participantCount,64);
  assert.ok(teams.every(team => team.crest || team.crestSource), "Todo participante precisa ter escudo local ou fonte externa.");
});

test("importa os 32 confrontos sorteados e gera 63 jogos eliminatórios",()=>{
  const engine=createCopaArgentinaSeasonEngine({teams});
  const fixtures=engine.getFixtures();
  assert.equal(fixtures.length,32);
  assert.equal(new Set(fixtures.map(match=>match.id)).size,32);
  assert.equal(fixtures[0].home,"san-lorenzo");
  assert.equal(fixtures[0].away,"kimberley");
  assert.equal(fixtures.find(match=>match.home==="boca-juniors").away,"atenas-rio-cuarto");
  assert.equal(fixtures.find(match=>match.home==="river-plate").away,"sol-de-america-formosa");
  assert.ok(fixtures.every(match=>match.neutralVenue&&match.allowPenalties&&!match.homeAdvantage));
  assert.equal(engine.getProgress().totalMatches,63);
});

test("empates exigem pênaltis e o torneio avança até o campeão",()=>{
  const engine=createCopaArgentinaSeasonEngine({teams});
  let matches=engine.getAvailableMatches();
  assert.equal(engine.recordMatchResult(matches[0].id,{homeGoals:1,awayGoals:1}).reason,"draw-requires-penalties");
  for(let round=0;round<6;round++){
    matches=engine.getAvailableMatches().filter(match=>match.phaseRound===round+1);
    assert.equal(matches.length,32/(2**round));
    for(const match of matches){
      const result=engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:1,homePenalties:5,awayPenalties:4});
      assert.equal(result.ok,true);
    }
  }
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.equal(progress.matchesPlayed,63);
  assert.equal(progress.champion,"san-lorenzo");
  assert.equal(engine.getNationalPlaces().places.copaLibertadores2028.clubs[0],"san-lorenzo");
});

test("Copa Argentina está integrada ao motor geral de temporadas",()=>{
  const engine=createSeasonEngine(id);
  assert.equal(engine.getFixtures().length,32);
  assert.equal(engine.getGroups()[0].clubIds.length,64);
  assert.equal(engine.getRules().singleMatch,true);
});
