import test from "node:test";
import assert from "node:assert/strict";
import { renderCareerRankingsPanel } from "../js/modules/career/rankings-view.js";

test("painel exibe os rankings CBF e CONMEBOL recalculados para a carreira", () => {
  const career = {
    clubId: "club-b",
    season: 2027,
    rankingsState: {
      cbf: [
        { clubId: "club-a", position: 1, points: 100 },
        { clubId: "club-b", position: 2, points: 50 }
      ],
      conmebol: [
        { clubId: "club-a", position: 2, historic: 20, performance: 70, total: 90 },
        { clubId: "club-b", position: 1, historic: 80, performance: 120, total: 200 }
      ],
      cbfSeasonRecords: [{ clubId: "club-b", year: 2027, points: 10, source: "brasileirao-serie-a-2027", provisional: true }],
      conmebolSeasonRecords: [{ clubId: "club-b", year: 2027, points: 50, source: "libertadores-2027" }]
    }
  };
  const html = renderCareerRankingsPanel({
    career,
    getClubName: id => ({ "club-a": "Clube A", "club-b": "Clube B" })[id] ?? id
  });
  assert.match(html, /Ranking Nacional de Clubes/);
  assert.match(html, /CONMEBOL/);
  assert.match(html, /pontuação parcial e provisória/);
  assert.match(html, /não são associados por suposição/);
  assert.equal((html.match(/class="user-club"/g) ?? []).length, 2);
  const cbfBody = html.split("Ranking Nacional de Clubes")[1].split("</tbody>")[0];
  assert.ok(cbfBody.indexOf("Clube A") < cbfBody.indexOf("Clube B"));
  const conmebolBody = html.split("Ranking de Clubes")[1].split("</tbody>")[0];
  assert.ok(conmebolBody.indexOf("Clube B") < conmebolBody.indexOf("Clube A"));
  assert.match(cbfBody, /100/);
  assert.match(conmebolBody, /80,0/);
  assert.match(conmebolBody, /170,0/);
  assert.match(conmebolBody, /250,0/);
  assert.match(html, /Histórico/);
  assert.match(html, /Desempenho/);
});
