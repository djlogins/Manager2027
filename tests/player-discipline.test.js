import test from "node:test";
import assert from "node:assert/strict";
import { processMatchDiscipline, getPlayerDisciplineAvailability, getPlayerDisciplineRecord, rebuildCareerDiscipline } from "../js/core/player-discipline.js";

const match = (id, round = 1) => ({ id, home: "club-a", away: "club-b", date: "2027-01-10", round, phase: "taça-guanabara" });
const result = (...events) => ({ simulation: { events } });
const yellow = (playerId = "p1", teamId = "club-a") => ({ type: "cartao-amarelo", playerId, teamId });
const red = (playerId = "p1", teamId = "club-a", description = "Cartão vermelho direto") => ({ type: "cartao-vermelho", playerId, teamId, description });

test("acumula amarelos por atleta e competição até a suspensão automática", () => {
  let career = { competitionId: "carioca-2027", season: 2027 };
  career = processMatchDiscipline(career, match("m1", 1), result(yellow()));
  career = processMatchDiscipline(career, match("m2", 2), result(yellow()));
  assert.equal(getPlayerDisciplineRecord(career, "carioca-2027", "p1").yellowCards, 2);
  assert.equal(getPlayerDisciplineAvailability(career, "p1"), null);
  career = processMatchDiscipline(career, match("m3", 3), result(yellow()), { roundComplete: true });
  const record = getPlayerDisciplineRecord(career, "carioca-2027", "p1");
  assert.equal(record.yellowCards, 0);
  assert.equal(record.suspendedMatches, 1);
  assert.match(record.suspensionReason, /acúmulo/);
  assert.equal(getPlayerDisciplineAvailability(career, "p1").status, "suspended");
});

test("consome suspensão no próximo jogo da mesma equipe e competição", () => {
  let career = { competitionId: "carioca-2027", season: 2027 };
  career = processMatchDiscipline(career, match("m1", 1), result(red()));
  assert.equal(getPlayerDisciplineAvailability(career, "p1").suspendedMatches, 1);
  career = processMatchDiscipline(career, match("m2", 2), result());
  assert.equal(getPlayerDisciplineAvailability(career, "p1"), null);
  assert.equal(getPlayerDisciplineRecord(career, "carioca-2027", "p1").suspendedMatches, 0);
});

test("expulsão por segundo amarelo gera uma suspensão, sem duplicar a punição", () => {
  let career = { competitionId: "carioca-2027", season: 2027 };
  career = processMatchDiscipline(career, match("m1"), result(
    yellow(), yellow(), red("p1", "club-a", "Jogador recebe o segundo amarelo e é expulso.")
  ));
  const record = getPlayerDisciplineRecord(career, "carioca-2027", "p1");
  assert.equal(record.yellowCards, 2);
  assert.equal(record.redCards, 1);
  assert.equal(record.suspendedMatches, 1);
});

test("cartões vermelhos são registrados por jogador e suspensão não se repete ao reprocessar partida", () => {
  let career = { competitionId: "paulista-a1-2027", season: 2027 };
  const played = match("p1", 2);
  career = processMatchDiscipline(career, played, result(red()));
  const repeated = processMatchDiscipline(career, played, result(red()));
  assert.deepEqual(repeated.playerDiscipline, career.playerDiscipline);
  assert.equal(getPlayerDisciplineRecord(career, "paulista-a1-2027", "p1").redCards, 1);
});

test("zeragem de amarelos no encerramento da fase não remove suspensão pendente", () => {
  let career = { competitionId: "paulista-a1-2027", season: 2027 };
  career = processMatchDiscipline(career, match("m1", 7), result(yellow()));
  career = processMatchDiscipline(career, match("m2", 7), result(yellow()));
  career = processMatchDiscipline(career, match("m3", 7), result(yellow()));
  career = processMatchDiscipline(career, { ...match("m4", 8), home: "club-c", away: "club-d" }, result());
  const record = getPlayerDisciplineRecord(career, "paulista-a1-2027", "p1");
  assert.equal(record.yellowCards, 0);
  assert.equal(record.suspendedMatches, 1);
});

test("não mistura cartões entre competições ou temporadas", () => {
  let career = { competitionId: "carioca-2027", season: 2027 };
  career = processMatchDiscipline(career, match("m1"), result(yellow()));
  assert.equal(getPlayerDisciplineRecord(career, "paulista-a1-2027", "p1"), null);
  const nextSeason = { ...career, season: 2028 };
  assert.equal(getPlayerDisciplineRecord(nextSeason, "carioca-2027", "p1"), null);
});

test("reconstrói cartões de partidas antigas ao migrar uma carreira já iniciada",()=>{const career={competitionId:"carioca-2027",season:2027,matchResults:[{matchId:"old-1",simulation:{events:[yellow()]}},{matchId:"old-2",simulation:{events:[yellow()]}},{matchId:"old-3",simulation:{events:[yellow()]}}]};const matches=[match("old-1",1),match("old-2",2),match("old-3",3)];const rebuilt=rebuildCareerDiscipline(career,matches);assert.equal(rebuilt.disciplineVersion,1);assert.equal(getPlayerDisciplineRecord(rebuilt,"carioca-2027","p1").suspendedMatches,1);assert.equal(rebuilt.playerDiscipline["carioca-2027"].processedMatchIds.length,3);});
test("zeragem da rodada afeta os clubes que já disputaram a rodada, sem apagar a contagem dos demais",()=>{let career={competitionId:"carioca-2027",season:2027};career=processMatchDiscipline(career,{...match("a1",3),home:"club-a",away:"club-x"},result(yellow("p1","club-a")));career=processMatchDiscipline(career,{...match("a2",4),home:"club-a",away:"club-x"},result(yellow("p1","club-a")));career=processMatchDiscipline(career,{...match("b1",3),home:"club-c",away:"club-y"},result(yellow("p2","club-c")));career=processMatchDiscipline(career,{...match("b2",4),home:"club-c",away:"club-y"},result(yellow("p2","club-c")));career=processMatchDiscipline(career,{...match("a3",5),home:"club-a",away:"club-x"},result());assert.equal(getPlayerDisciplineRecord(career,"carioca-2027","p1").yellowCards,0);assert.equal(getPlayerDisciplineRecord(career,"carioca-2027","p2").yellowCards,2);});
