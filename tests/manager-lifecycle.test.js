import test from "node:test";
import assert from "node:assert/strict";
import { calculateManagerAge, validateManagerBirthDate, applyManagerRetirement } from "../js/core/manager-lifecycle.js";
test("calcula idade considerando o aniversário",()=>{assert.equal(calculateManagerAge("2000-12-25","2027-12-24"),26);assert.equal(calculateManagerAge("2000-12-24","2027-12-24"),27);});
test("valida idade mínima e limite de entrada",()=>{assert.equal(validateManagerBirthDate("2010-01-01","2027-01-01").reason,"underage");assert.equal(validateManagerBirthDate("1940-01-01","2027-01-01").reason,"age-limit");assert.equal(validateManagerBirthDate("1990-01-01","2027-01-01").ok,true);});
test("aposenta obrigatoriamente aos 85 anos preservando os dados",()=>{const r=applyManagerRetirement({id:"c1",managerBirthDate:"1942-01-01",managerJourney:{reputation:82},clubId:"vasco"},"2027-01-01");assert.equal(r.retired,true);assert.equal(r.career.managerRetirement.retiredAt,"2027-01-01");assert.equal(r.career.managerJourney.reputation,82);assert.equal(r.career.status,"retired");});
test("não aposenta antes de completar 85 anos",()=>{const r=applyManagerRetirement({managerBirthDate:"1942-12-25"},"2027-12-24");assert.equal(r.retired,false);assert.equal(r.age,84);});
