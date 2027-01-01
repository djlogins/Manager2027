import test from "node:test";
import assert from "node:assert/strict";
import {belgiumJupilerProLeagueClubs2026_27,belgiumCrokyCupClubs2026_27} from "../js/data/belgium-2026-27.js";
import {getClubsForCompetition} from "../js/data/clubs.js";
import {getCompetitionById} from "../js/data/competitions.js";
import {getCompetitionRules} from "../js/data/competition-rules.js";
import {getCompetitionsForCountry} from "../js/data/football-geography.js";
import {createSeasonEngine} from "../js/core/season-engine.js";
import {isValidCareerSelection} from "../js/core/career-selection.js";
import {rankRows} from "../js/core/national-league-engine.js";

test("Etapa 89: Jupiler Pro League 2026/27 tem os 18 clubes oficiais e escudos",()=>{
 assert.equal(belgiumJupilerProLeagueClubs2026_27.length,18);
 assert.equal(new Set(belgiumJupilerProLeagueClubs2026_27.map(c=>c.id)).size,18);
 assert.ok(belgiumJupilerProLeagueClubs2026_27.every(c=>c.crestSource?.startsWith("https://")));
 assert.equal(getClubsForCompetition("belgium-jupiler-pro-league-2026-27").length,18);
});
test("Etapa 89: liga belga está disponível para carreira e todos os clubes são selecionáveis",()=>{
 const item=getCompetitionsForCountry("belgium").find(c=>c.id==="belgium-jupiler-pro-league-2026-27");
 assert.equal(item.status,"available");
 for(const club of belgiumJupilerProLeagueClubs2026_27) assert.equal(isValidCareerSelection({continentId:"europe",countryId:"belgium",competitionId:item.id,clubId:club.id}),true,club.name);
});
test("Etapa 89: 18 clubes fazem 34 rodadas e 306 jogos sem playoffs e sem rebaixamento",()=>{
 const e=createSeasonEngine("belgium-jupiler-pro-league-2026-27"),f=e.getFixtures();
 assert.equal(f.length,306);assert.equal(new Set(f.map(m=>m.round)).size,34);
 assert.equal(e.getStandings().length,18);assert.equal(e.getProgress().relegated?.length ?? 0,0);
 assert.equal(f[0].date,"2026-08-07");
 assert.equal(f.at(-1).date,"2027-05-21");
 assert.equal(getCompetitionRules("belgium-jupiler-pro-league-2026-27").relegation.directPlaces,0);
});
test("Etapa 89: classificação UEFA 2027/28 e campeão da Copa são registrados",()=>{
 const r=getCompetitionRules("belgium-jupiler-pro-league-2026-27");
 assert.equal(r.continentalQualification.associationRank,8);
 assert.equal(r.continentalQualification.championsLeague.champion,"league-phase");
 assert.equal(r.continentalQualification.championsLeague.runnerUp,"third-qualifying-round");
 assert.equal(r.continentalQualification.europaLeague.cupWinner,true);
 assert.equal(r.continentalQualification.europaLeague.leaguePosition,3);
 assert.equal(r.continentalQualification.conferenceLeague.leaguePosition,4);
 assert.equal(r.continentalQualification.cupWinnerOverlap.leaguePosition,5);
 const places=createSeasonEngine("belgium-jupiler-pro-league-2026-27").getNationalPlaces();
 assert.equal(places.associationRank,8);
 assert.equal(places.places.championsLeagueQualifying.round,"third-qualifying-round");
 assert.equal(places.places.europaLeagueLeaguePhase.cupWinnerRound,"play-off-round");
 assert.equal(places.places.europaLeagueLeaguePhase.leagueCandidateRound,"second-qualifying-round");
 assert.equal(places.places.conferenceLeagueLeaguePhase.round,"second-qualifying-round");
 assert.equal(places.places.conferenceLeagueLeaguePhase.conditionalIf,"cup-winner-already-qualified-through-league");
 assert.equal(getCompetitionById("belgium-croky-cup-2026-27").status,"available");
 assert.equal(belgiumCrokyCupClubs2026_27.length,33);
 assert.ok(belgiumJupilerProLeagueClubs2026_27.every(c=>c.crestSource?.includes("raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/belgium/")));
 assert.ok(belgiumCrokyCupClubs2026_27.every(c=>c.crestSource?.startsWith("https://")));
 assert.ok(belgiumCrokyCupClubs2026_27.every(c=>c.crestSource?.startsWith("https://")));
 assert.equal(getClubsForCompetition("belgium-croky-cup-2026-27").length,33);
});
test("Etapa 89: Croky Cup cria eliminatórias, mata-mata, semifinais em ida e volta e final",()=>{
 const e=createSeasonEngine("belgium-croky-cup-2026-27"),f=e.getFixtures();
 assert.equal(f.filter(m=>m.phase==="preliminary").length,1);
 assert.equal(f.filter(m=>m.phase==="round-of-32").length,0);
 assert.equal(f[0].home,"be-heist");assert.equal(f[0].away,"be-nijlen");
 assert.equal(e.recordMatchResult(f[0].id,{homeGoals:1,awayGoals:0}).ok,true);
 const round32=e.getFixtures().filter(m=>m.phase==="round-of-32");
 assert.equal(round32.length,16);
 assert.ok(round32.some(m=>m.home==="be-club-brugge"||m.away==="be-club-brugge"));
 assert.ok(round32.some(m=>m.home==="be-kortrijk"||m.away==="be-kortrijk"));
 for(const match of round32) assert.equal(e.recordMatchResult(match.id,{homeGoals:1,awayGoals:0}).ok,true);
 assert.equal(e.getFixtures().filter(m=>m.phase==="round-of-16").length,8);
 assert.equal(e.getRules().participants,33);
 assert.equal(e.getRules().preliminary.extraTime,false);
 assert.equal(e.getRules().roundOf32.matches,16);
 assert.equal(e.getRules().semiFinals.legs,2);
 assert.equal(e.getRules().final.legs,1);
});

test("Etapa 89: desempate oficial belga considera vitórias fora após os critérios gerais",()=>{
 const rows=[
  {clubId:"a",clubName:"A",points:10,wins:3,goalDifference:2,goalsFor:12,awayWins:2,awayGoals:4,awayGoalsAgainst:2,redCards:0,yellowCards:0},
  {clubId:"b",clubName:"B",points:10,wins:3,goalDifference:2,goalsFor:12,awayWins:1,awayGoals:8,awayGoalsAgainst:3,redCards:0,yellowCards:0}
 ];
 const ranked=rankRows(rows,new Map(),[],["wins","goalDifference","goalsFor","awayWins","awayGoalDifference","awayGoals"]);
 assert.equal(ranked[0].clubId,"a");
});
