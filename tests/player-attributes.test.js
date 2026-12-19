import test from "node:test";
import assert from "node:assert/strict";
import {calculateOverall,createPlayerRating,validateAttributes,getAttributeModel} from "../js/core/player-attributes.js";
test("calculates outfield overall with positional weighting",()=>{
 const defender={pace:70,shooting:40,passing:68,dribbling:60,defending:85,physical:82};
 const striker={...defender,shooting:90,defending:40};
 assert.ok(calculateOverall("ZAG",defender)>calculateOverall("ATA",defender));
 assert.ok(calculateOverall("ATA",striker)>calculateOverall("ZAG",striker));
});
test("goalkeeper uses a dedicated attribute set",()=>{
 const gk={diving:80,handling:78,kicking:65,reflexes:84,speed:50,positioning:82};
 assert.equal(calculateOverall("GOL",gk),73);
});
test("rejects incomplete and out-of-range attributes",()=>{
 assert.equal(validateAttributes("ATA",{pace:100}),"invalid-pace");
 assert.equal(calculateOverall("ATA",{pace:80}),null);
});
test("potential remains separate from current overall",()=>{
 const result=createPlayerRating("MEI",{pace:70,shooting:75,passing:82,dribbling:85,defending:35,physical:65},91);
 assert.equal(result.potential,91);assert.notEqual(result.potential,result.overall);
});
test("publishes model scale and positions",()=>{
 const model=getAttributeModel();assert.deepEqual(model.scale,{min:1,max:99});assert.ok(model.positions.includes("ATA"));
});
