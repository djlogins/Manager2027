import test from "node:test";
import assert from "node:assert/strict";
import { createRosterEngine } from "../js/core/roster-engine.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";

const registered = { id:"vasco-1", name:"Jogador Teste", age:24, position:"ATA", overall:78, status:"registered", shirtNumber:9,
  bid:{ status:"confirmed", checkedAt:"2026-12-17", sourceUrl:"https://bid.cbf.com.br/" } };
const validRoster = { clubId:"vasco", asOf:"2026-12-17", sources:["BID CBF"], players:[registered] };

test("Vasco players from match sheet remain pending until BID verification", () => {
 const engine=createRosterEngine([vascoRoster]);
 assert.equal(engine.getValidationErrors().length,0);
 assert.equal(engine.getRoster("vasco").players.length,19);
 assert.equal(engine.getEligiblePlayers("vasco").length,0);
 assert.equal(engine.getPendingPlayers("vasco").length,19);
 assert.equal(engine.getSquadSummary("vasco").pendingBidCount,19);
});

test("only players with explicit BID proof are eligible", () => {
 const engine=createRosterEngine([validRoster]);
 assert.equal(engine.getEligiblePlayers("vasco").length,1);
 assert.equal(engine.getSquadSummary("vasco").playerCount,1);
});

test("rejects registered player without BID evidence", () => {
 const invalid={...validRoster,players:[{...registered,bid:null}]};
 const engine=createRosterEngine([invalid]);
 assert.equal(engine.getValidationErrors()[0].reason,"missing-bid-proof");
});

test("returns defensive copies", () => {
 const engine=createRosterEngine([validRoster]);
 const roster=engine.getRoster("vasco"); roster.players[0].bid.status="changed";
 assert.equal(engine.getPlayer("vasco","vasco-1").bid.status,"confirmed");
});
