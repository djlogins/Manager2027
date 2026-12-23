import test from "node:test";
import assert from "node:assert/strict";
import { calculateOverall, generatePlayerAttributes, getAttributeModel, validateAttributes } from "../js/core/player-attributes.js";
import { playerMarketEngine } from "../js/data/rosters/index.js";

test("publica os subatributos de linha e goleiro no modelo inspirado no EAFC",()=>{
 const model=getAttributeModel();
 assert.equal(model.scale.min,1);assert.equal(model.scale.max,99);
 assert.ok(model.outfieldAttributes.includes("acceleration"));
 assert.ok(model.outfieldAttributes.includes("defensiveAwareness"));
 assert.ok(model.outfieldAttributes.includes("finishing"));
 assert.deepEqual(model.goalkeeperAttributes,["diving","handling","kicking","reflexes","speed","positioning"]);
 assert.ok(model.positions.includes("ATA"));assert.ok(model.positions.includes("GOL"));
});

test("geração é determinística e respeita o overall cadastrado",()=>{
 const player={id:"teste-atacante-1",name:"Atacante",position:"ATA",age:20,overall:72,potential:86};
 const first=generatePlayerAttributes(player),second=generatePlayerAttributes(player);
 assert.deepEqual(first,second);
 assert.equal(first.overall,72);assert.equal(first.potential,86);assert.equal(first.potentialEstimated,false);
 assert.equal(calculateOverall("ATA",first.attributes),72);
 assert.equal(validateAttributes("ATA",first.attributes),null);
});

test("posição altera o perfil sem inflar o overall-base",()=>{
 const defender=generatePlayerAttributes({id:"def-1",position:"ZAG",age:25,overall:70});
 const striker=generatePlayerAttributes({id:"att-1",position:"ATA",age:25,overall:70});
 assert.equal(defender.overall,70);assert.equal(striker.overall,70);
 assert.ok(defender.attributeGroups.defending>striker.attributeGroups.defending);
 assert.ok(striker.attributeGroups.shooting>defender.attributeGroups.shooting);
 assert.ok(striker.attributes.finishing>defender.attributes.finishing);
});

test("converte as notas agregadas antigas sem perder o overall nem o potencial",()=>{
 const player={id:"legacy-fullback",position:"LD",age:29,overall:71,potential:73,attributes:{pace:79,shooting:48,passing:69,dribbling:68,defending:72,physical:78}};
 const generated=generatePlayerAttributes(player);
 assert.equal(generated.overall,71);assert.equal(generated.potential,73);
 assert.ok(generated.attributes.acceleration>=1&&generated.attributes.acceleration<=99);
 assert.equal(validateAttributes("LD",generated.attributes),null);
});

test("gera goleiros com conjunto próprio e overall coerente",()=>{
 const generated=generatePlayerAttributes({id:"gk-1",position:"GOL",age:22,overall:68});
 assert.equal(generated.overall,68);
 assert.equal(calculateOverall("GOL",generated.attributes),68);
 assert.equal(validateAttributes("GOL",generated.attributes),null);
});

test("estima jogadores sem overall e potencial com origem explicitada",()=>{
 const generated=generatePlayerAttributes({id:"jovem-sem-nota",position:"MEI",age:18,squadCategory:"sub20"});
 assert.equal(generated.ok,true);assert.equal(generated.baseOverallSource,"position-age-estimate");
 assert.equal(generated.potentialEstimated,true);assert.ok(generated.potential>generated.overall);
});

test("todos os atletas cadastrados em posições reconhecidas recebem ficha válida",()=>{
 const supported=new Set(getAttributeModel().positions);
 const players=playerMarketEngine.getAllPlayers().filter(player=>supported.has(player.position));
 assert.ok(players.length>100);
 for(const player of players){
  const generated=generatePlayerAttributes(player);
  assert.equal(generated.ok,true,player.id);
  assert.equal(validateAttributes(generated.position,generated.attributes),null,player.id);
  assert.ok(generated.overall>=1&&generated.overall<=99,player.id);
 }
});
