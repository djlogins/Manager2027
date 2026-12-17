import test from "node:test";
import assert from "node:assert/strict";
import { createRosterEngine } from "../js/core/roster-engine.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";

const registered = { id:"vasco-1", name:"Jogador Teste", age:24, position:"ATA", overall:78, status:"registered", shirtNumber:9,
  bid:{ status:"confirmed", checkedAt:"2026-12-17", publicationDate:"2026-12-16", clubName:"Vasco da Gama SAF", sourceUrl:"https://bid.cbf.com.br/" } };
const validRoster = { clubId:"vasco", asOf:"2026-12-17", sources:["BID CBF"], players:[registered] };

test("Vasco players from match sheet remain pending until BID verification", () => {
 const engine=createRosterEngine([vascoRoster]);
 assert.equal(engine.getValidationErrors().length,0);
 assert.equal(engine.getRoster("vasco").players.length,46);
 assert.equal(engine.getEligiblePlayers("vasco").length,0);
 assert.equal(engine.getPendingPlayers("vasco").length,46);
 assert.equal(engine.getSquadSummary("vasco").pendingBidCount,46);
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

test("registered status requires publication date and club identity", () => {
 const invalid={...validRoster,players:[{...registered,bid:{...registered.bid,publicationDate:null}}]};
 const engine=createRosterEngine([invalid]);
 assert.equal(engine.getValidationErrors()[0].reason,"missing-bid-proof");
});

test("loaned and released players are not eligible for the current squad", () => {
 const players=[
  {...registered,id:"loaned",status:"loaned-out",bid:null},
  {...registered,id:"released",status:"released",bid:null},
  {...registered,id:"youth",status:"youth",bid:null}
 ];
 const engine=createRosterEngine([{...validRoster,players}]);
 assert.equal(engine.getEligiblePlayers("vasco").length,0);
 const summary=engine.getSquadSummary("vasco");
 assert.equal(summary.loanedOutCount,1);
 assert.equal(summary.releasedCount,1);
 assert.equal(summary.youthCount,1);
});

test("rejects malformed BID evidence dates", () => {
 const invalid={...validRoster,players:[{...registered,bid:{...registered.bid,checkedAt:"2026-02-31"}}]};
 const engine=createRosterEngine([invalid]);
 assert.equal(engine.getValidationErrors()[0].reason,"invalid-bid-evidence");
});

test("rejects evidence links outside the official CBF BID domain", () => {
 const invalid={...validRoster,players:[{...registered,bid:{...registered.bid,sourceUrl:"https://example.com/fake-bid"}}]};
 const engine=createRosterEngine([invalid]);
 assert.equal(engine.getValidationErrors()[0].reason,"invalid-bid-evidence");
});

test("rejects a BID verification date earlier than the publication date", () => {
 const invalid={...validRoster,players:[{...registered,bid:{...registered.bid,checkedAt:"2026-12-15",publicationDate:"2026-12-16"}}]};
 const engine=createRosterEngine([invalid]);
 assert.equal(engine.getValidationErrors()[0].reason,"invalid-bid-date-order");
});
