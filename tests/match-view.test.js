import test from "node:test";
import assert from "node:assert/strict";
import { renderMatchView } from "../js/modules/career/match-view.js";

test("preparação oferece salvar e iniciar a partida em uma única ação", () => {
  const html = renderMatchView({
    match: { id: "match-action-test", date: "2027-01-10", home: "home", away: "away" },
    competitionName: "Carioca 2027",
    homeClub: { name: "Mandante" },
    awayClub: { name: "Visitante" },
    homePlayers: [],
    awayPlayers: [],
    managedClubId: "home"
  });
  assert.match(html, /SALVAR E JOGAR PARTIDA/);
  assert.doesNotMatch(html, />SALVAR PREPARAÇÃO</);
});
