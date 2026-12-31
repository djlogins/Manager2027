import test from "node:test";
import assert from "node:assert/strict";
import { italianSerieB2026_27, italianSerieC2026_27, italianSerieCGroups2026_27 } from "../js/data/italian-leagues-2026-27.js";
import { getClubsForCompetition } from "../js/data/clubs.js";
import { getCompetitionById } from "../js/data/competitions.js";
import { getCompetitionRules } from "../js/data/competition-rules.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";
import { createSeasonEngine } from "../js/core/season-engine.js";
import { getCareerStartDate } from "../js/core/career-global-agenda.js";
import { getItalianSeasonParticipants } from "../js/core/italian-season-transition.js";

const bId = "italy-serie-b-2026-27";
const cId = "italy-serie-c-2026-27";

test("Etapa 77: Serie B e Serie C italianas têm 20 e 60 clubes oficiais únicos", () => {
  assert.equal(italianSerieB2026_27.length,20);
  assert.equal(italianSerieC2026_27.length,60);
  assert.equal(new Set([...italianSerieB2026_27,...italianSerieC2026_27].map(club=>club.id)).size,80);
  assert.equal(getClubsForCompetition(bId).length,20);
  assert.equal(getClubsForCompetition(cId).length,60);
});

test("Etapa 77: os 80 clubes usam escudos publicados pelas ligas oficiais", () => {
  assert.ok(italianSerieB2026_27.every(club => /^https:\/\/d5rzfs5ck83rq\.cloudfront\.net\/legab\.it\//.test(club.crestSource ?? "")));
  assert.ok(italianSerieC2026_27.every(club => /^https:\/\/www\.seriec\.com\/storage\/app\/media\//.test(club.crestSource ?? "")));
});

test("Etapa 77: Serie C mantém os três grupos oficiais com 20 clubes cada", () => {
  assert.deepEqual(Object.keys(italianSerieCGroups2026_27),["A","B","C"]);
  for (const [groupId,clubIds] of Object.entries(italianSerieCGroups2026_27)) {
    assert.equal(clubIds.length,20,groupId);
    assert.equal(new Set(clubIds).size,20,groupId);
    assert.ok(clubIds.every(id=>italianSerieC2026_27.some(club=>club.id===id)),groupId);
  }
  assert.ok(italianSerieC2026_27.some(club=>club.id==="itc-juventus-next-gen"));
  assert.ok(italianSerieC2026_27.some(club=>club.id==="itc-atalanta-u23"));
  assert.ok(italianSerieC2026_27.some(club=>club.id==="itc-inter-u23"));
});

test("Etapa 77: as duas divisões aparecem disponíveis na carreira italiana", () => {
  for (const id of [bId,cId]) {
    const competition = getCompetitionById(id);
    assert.ok(competition);
    assert.equal(competition.status,"available");
    assert.equal(getCompetitionsForCountry("italy").find(item=>item.id===id)?.status,"available");
    assert.equal(getCareerStartDate(competition,{countryId:"italy"}),"2026-07-01");
    assert.ok(getCompetitionRules(id));
  }
});

test("Etapa 77: Serie B gera 38 rodadas e 380 jogos sem duplicar clubes na rodada", () => {
  const engine=createSeasonEngine(bId);
  const fixtures=engine.getFixtures();
  assert.equal(fixtures.length,380);
  assert.equal(engine.getStandings().length,20);
  assert.equal(new Set(fixtures.map(match=>match.round)).size,38);
  for(let round=1;round<=38;round++){
    const games=fixtures.filter(match=>match.round===round);
    assert.equal(games.length,10);
    assert.equal(new Set(games.flatMap(match=>[match.home,match.away])).size,20);
  }
  assert.equal(fixtures[0].date,"2026-08-21");
});

test("Etapa 77: Serie C gera 1.140 jogos, separados em três calendários independentes", () => {
  const engine=createSeasonEngine(cId);
  const fixtures=engine.getFixtures();
  assert.equal(fixtures.length,1140);
  assert.equal(fixtures[0].date,"2026-08-23");
  assert.equal(engine.getGroups().length,3);
  assert.equal(engine.getStandings("A").length,20);
  assert.equal(engine.getStandings("B").length,20);
  assert.equal(engine.getStandings("C").length,20);
  for(const group of ["A","B","C"]){
    const matches=fixtures.filter(match=>match.groupId===group);
    assert.equal(matches.length,380,group);
    for(let round=1;round<=38;round++){
      const games=matches.filter(match=>match.round===round);
      assert.equal(games.length,10,group+" rodada "+round);
      assert.equal(new Set(games.flatMap(match=>[match.home,match.away])).size,20,group+" rodada "+round);
    }
  }
});

test("Etapa 77: regras de acesso e rebaixamento registram as particularidades italianas", () => {
  const b=getCompetitionRules(bId), c=getCompetitionRules(cId);
  assert.equal(b.promotion.direct,2);
  assert.deepEqual(b.promotion.playoff.places,[3,4,5,6,7,8]);
  assert.equal(b.relegation.direct,3);
  assert.equal(c.promotion.direct,3);
  assert.deepEqual(c.promotion.playoff.ineligibleClubs,["itc-juventus-next-gen","itc-atalanta-u23","itc-inter-u23"]);
  assert.equal(c.promotion.playoff.teams,4);
  assert.equal(c.promotion.playoff.finalVenue,"neutral");
  assert.equal(c.relegation.direct,0);
  assert.equal(c.relegation.playout,null);
  assert.equal(c.relegation.total,0);
});


test("Etapa 77: Serie B abre playoffs e play-out depois das 38 rodadas", () => {
  const engine=createSeasonEngine(bId);
  const regular=engine.getFixtures();
  for(const match of regular) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  const postseason=engine.getAvailableMatches().filter(match=>match.id.includes("-post-"));
  assert.equal(postseason.length,4);
  assert.equal(postseason.filter(match=>match.phase==="promotion-playoff-preliminary").length,2);
  assert.equal(postseason.filter(match=>match.phase==="relegation-playout").length,2);
});


test("Etapa 77: Serie B conclui o playoff de acesso e o play-out antes de fechar a temporada", () => {
  const engine=createSeasonEngine(bId);
  for(const match of engine.getFixtures()) engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
  for(let pass=0;pass<10;pass++){
    const pending=engine.getAvailableMatches().filter(match=>match.id.includes("-post-"));
    if(!pending.length) break;
    for(const match of pending){
      let result=engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0});
      if(result.reason==="extra-time-required") result=engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:1,extraTimeAwayGoals:0});
      if(result.reason==="penalties-required") result=engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0,extraTimeHomeGoals:1,extraTimeAwayGoals:0,homePenalties:5,awayPenalties:4});
      assert.equal(result.ok,true,match.id+" "+result.reason);
    }
  }
  const progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.equal(progress.promoted.length,3);
  assert.equal(progress.relegated.length,4);
  assert.ok(progress.promotionPlayoffWinner);
  assert.equal(progress.relegationPending,false);
  const table=engine.getStandings();
  assert.ok(progress.relegated.includes(table[15].clubId));
  assert.ok(!progress.relegated.includes(table[16].clubId));
});

test("Etapa 77: Serie C usa playoff próprio de quatro clubes e não tem rebaixamento", () => {
  const engine=createSeasonEngine(cId);
  for(const match of engine.getFixtures()) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  let progress=engine.getProgress();
  assert.equal(progress.regularSeasonComplete,true);
  assert.equal(progress.directPromoted.length,3);
  assert.equal(progress.promotionPlayoffQualifiers.length,4);
  assert.equal(progress.relegated.length,0);
  assert.equal(progress.relegationPending,false);
  assert.equal(progress.promotionPlayoffStatus,"not-started");
  let postseason=engine.getAvailableMatches().filter(match=>match.id.includes("-post-"));
  assert.equal(postseason.length,2);
  assert.ok(postseason.every(match=>match.extraTimeAllowed));
  for(const match of postseason) assert.equal(engine.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
  postseason=engine.getAvailableMatches().filter(match=>match.id.includes("-post-"));
  assert.equal(postseason.length,1);
  assert.equal(postseason[0].phase,"promotion-playoff-final");
  assert.equal(postseason[0].neutralVenue,true);
  assert.equal(engine.recordMatchResult(postseason[0].id,{homeGoals:1,awayGoals:0}).ok,true);
  progress=engine.getProgress();
  assert.equal(progress.competitionComplete,true);
  assert.equal(progress.promoted.length,4);
  assert.equal(progress.relegated.length,0);
  assert.equal(progress.relegationPending,false);
});

test("Etapa 77: transição italiana mantém Serie B com 20 e Serie C com 60 clubes sem Serie D", () => {
  const a=getClubsForCompetition("italy-serie-a-2026-27"), b=getClubsForCompetition(bId), cc=getClubsForCompetition(cId);
  const aDown=a.slice(0,3).map(club=>club.id), bUp=b.slice(0,3).map(club=>club.id);
  const bDown=b.slice(3,7).map(club=>club.id), cUp=cc.slice(0,4).map(club=>club.id);
  const state={seasonParticipants:{"2027":{serieA:a,italySerieB:b,italySerieC:cc}},seasons:{"2027":{competitions:{
    "italy-serie-a-2026-27":{competitionComplete:true,relegated:aDown},
    [bId]:{competitionComplete:true,promoted:bUp,relegated:bDown},
    [cId]:{competitionComplete:true,promoted:cUp,relegated:[]}
  }}}};
  const next=getItalianSeasonParticipants(state,2028,{clubs:[...a,...b,...cc]});
  assert.equal(next.status,"complete");
  assert.equal(next.serieB.length,20);
  assert.equal(next.serieC.length,60);
  assert.ok(bDown.every(id=>next.serieC.some(club=>club.id===id)));
  assert.ok(cUp.every(id=>next.serieB.some(club=>club.id===id)));
});


test("Etapa 77: transição italiana conecta Serie A, B e C e aguarda nove promovidos da Serie D", () => {
  const a=getClubsForCompetition("italy-serie-a-2026-27");
  const b=getClubsForCompetition(bId);
  const cc=getClubsForCompetition(cId);
  const aDown=a.slice(0,3).map(club=>club.id);
  const bUp=b.slice(0,3).map(club=>club.id);
  const bDown=b.slice(3,7).map(club=>club.id);
  const cUp=cc.slice(0,4).map(club=>club.id);
  const cDown=cc.slice(4,13).map(club=>club.id);
  const dUp=Array.from({length:9},(_,i)=>({id:"itd-promoted-"+i,name:"Serie D promoted "+i,country:"Itália",countryId:"italy"}));
  const state={
    seasonParticipants:{"2027":{serieA:a,italySerieB:b,italySerieC:cc}},
    seasons:{"2027":{competitions:{
      "italy-serie-a-2026-27":{competitionComplete:true,relegated:aDown},
      [bId]:{competitionComplete:true,promoted:bUp,relegated:bDown},
      [cId]:{competitionComplete:true,promoted:cUp,relegated:cDown}
    }}}
  };
  const allClubs=[...a,...b,...cc,...dUp];
  const pending=getItalianSeasonParticipants(state,2028,{clubs:allClubs});
  assert.equal(pending.status,"awaiting-serie-d");
  assert.equal(pending.serieB.length,20);
  assert.equal(pending.missingSerieDPlaces,9);
  const complete=getItalianSeasonParticipants(state,2028,{clubs:allClubs,serieDPromoted:dUp.map(club=>club.id)});
  assert.equal(complete.status,"complete");
  assert.equal(complete.serieB.length,20);
  assert.equal(complete.serieC.length,60);
  assert.ok(bDown.every(id=>complete.serieC.some(club=>club.id===id)));
  assert.ok(cUp.every(id=>complete.serieB.some(club=>club.id===id)));
});
