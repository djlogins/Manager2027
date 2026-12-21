import test from "node:test";
import assert from "node:assert/strict";
import { renderCareerContractsPanel } from "../js/modules/career/contracts-view.js";
const finance={getContracts:()=>[{playerId:"p1",playerName:"Atleta Um",monthlyWage:12000,startDate:"2027-01-01",endDate:"2027-03-01",active:true},{playerId:"p2",playerName:"Atleta Dois",monthlyWage:8000,startDate:"2026-01-01",endDate:null,active:false,terminatedAt:"2026-12-01"}],getSummary:()=>({wageBudgetAvailable:5000})};
const engine={getClubRoster:()=>[{id:"p1",name:"Atleta Um",currentClubId:"vasco"},{id:"p3",name:"Atleta Três",currentClubId:"vasco"}]};
test("Contratos exibe vínculos ativos, folha e histórico usando o motor financeiro",()=>{
 const html=renderCareerContractsPanel({career:{clubId:"vasco"},finance,engine,currentDate:"2027-01-01"});
 assert.match(html,/Contratos e vínculos/); assert.match(html,/Atleta Um/); assert.match(html,/Atleta Dois/);
 assert.match(html,/Vence em até 90 dias/); assert.match(html,/data-finance-contract/); assert.match(html,/data-finance-terminate="p1"/);
 assert.match(html,/name="endDate"/); assert.match(html,/value="p3"/); assert.match(html,/<option value="p1" disabled/);
});
test("Contratos não inventa prazo quando a data final não existe",()=>{
 const html=renderCareerContractsPanel({career:{clubId:"vasco"},finance:{getContracts:()=>[{playerId:"p1",playerName:"Atleta Um",monthlyWage:12000,startDate:"2027-01-01",active:true}],getSummary:()=>({wageBudgetAvailable:5000})},engine,currentDate:"2027-01-01"});
 assert.match(html,/Prazo não cadastrado/);
});
