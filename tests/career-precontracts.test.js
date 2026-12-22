import test from "node:test";
import assert from "node:assert/strict";
import { createPreContractAgreement, getPreContractWindow, isPreContractEligible } from "../js/core/career-precontracts.js";

test("pré-contrato fica disponível nos últimos seis meses do vínculo",()=>{assert.equal(getPreContractWindow({currentDate:"2027-01-10",contractEndDate:"2027-07-10"}).eligible,true);assert.equal(getPreContractWindow({currentDate:"2027-01-10",contractEndDate:"2027-08-10"}).eligible,false);});
test("não permite pré-contrato com atleta do próprio clube ou vínculo vencido",()=>{assert.equal(isPreContractEligible({currentDate:"2027-01-01",contractEndDate:"2027-05-01",playerClubId:"vasco",targetClubId:"vasco"}).reason,"invalid-target-club");assert.equal(getPreContractWindow({currentDate:"2027-07-01",contractEndDate:"2027-06-01"}).eligible,false);});
test("cria compromisso futuro sem taxa de transferência",()=>{const r=createPreContractAgreement({playerId:"p1",playerName:"Atleta",currentClubId:"flamengo",targetClubId:"vasco",contractEndDate:"2027-06-01",currentDate:"2027-01-01",monthlyWage:12000,durationYears:3});assert.equal(r.ok,true);assert.equal(r.agreement.kind,"pre-contract");assert.equal(r.agreement.transferFee,0);assert.equal(r.agreement.startDate,"2027-06-01");});

test("não libera pré-contrato antes de completar seis meses exatos",()=>{assert.equal(getPreContractWindow({currentDate:"2027-01-10",contractEndDate:"2027-07-11"}).eligible,false);assert.equal(getPreContractWindow({currentDate:"2027-01-10",contractEndDate:"2027-07-10"}).eligible,true);});
