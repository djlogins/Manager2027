import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const career = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const liveView = readFileSync(new URL("../js/modules/career/match-live-view.js", import.meta.url), "utf8");

test("telas da carreira calculam apenas os painéis que estão sendo abertos", () => {
  assert.match(career, /needsSeasonData = Boolean\(currentCareer && \["dashboard", "active", "career-area-overview", "career-area-calendar", "career-area-competitions"\]\.includes\(view\)\)/);
  assert.match(career, /view === "career-area-market" && currentCareer && activeMarketEngine/);
  assert.match(career, /view === "career-area-squad-plantel" && currentCareer && activeMarketEngine/);
  assert.match(career, /view === "career-area-squad-contracts" && currentCareer && activeCareerFinance/);
});

test("partida ao vivo limita o trabalho visual a 30 quadros por segundo", () => {
  assert.match(liveView, /TARGET_FRAME_INTERVAL_MS = 1000 \/ 30/);
  assert.match(liveView, /now - lastFrame < TARGET_FRAME_INTERVAL_MS/);
});
