import test from "node:test";
import assert from "node:assert/strict";
import { createCareerContractNegotiations } from "../js/core/career-contract-negotiations.js";
import { createClubFinance } from "../js/core/club-finance.js";

function fixture() {
  let career = { id: "save", clubId: "vasco", contractNegotiations: [] };
  const storage = {
    get: () => structuredClone(career),
    save: value => { career = structuredClone(value); return { ok: true, career: structuredClone(career) }; }
  };
  let contracts = [{ playerId: "p1", playerName: "Atleta", monthlyWage: 10000, endDate: "2027-06-01", active: true }];
  const finance = {
    getContracts: () => structuredClone(contracts),
    getSummary: () => ({ wageBudgetAvailable: 5000 }),
    updateContract: ({ playerId, monthlyWage, endDate }) => {
      const contract = contracts.find(item => item.playerId === playerId);
      if (!contract) return { ok: false };
      contract.monthlyWage = monthlyWage;
      contract.endDate = endDate;
      return { ok: true };
    }
  };
  return { storage, finance, engine: createCareerContractNegotiations({ career, storage, finance }) };
}

test("envia proposta e mantém o contrato atual até a resposta", () => {
  const x = fixture();
  const result = x.engine.submitRenewalOffer({ playerId: "p1", playerName: "Atleta", durationYears: 2, monthlyWage: 12000, currentDate: "2027-01-01" });
  assert.equal(result.ok, true);
  assert.equal(x.finance.getContracts()[0].monthlyWage, 10000);
  assert.equal(result.offer.status, "pending");
  assert.ok(["2027-01-02", "2027-01-03", "2027-01-04"].includes(result.offer.responseDate));
});

test("bloqueia proposta que excede o teto salarial", () => {
  const x = fixture();
  const result = x.engine.submitRenewalOffer({ playerId: "p1", playerName: "Atleta", durationYears: 2, monthlyWage: 16000, currentDate: "2027-01-01" });
  assert.equal(result.reason, "wage-budget-exceeded");
});

test("processa o aceite na data prevista e atualiza salário e vencimento", () => {
  const x = fixture();
  const offer = x.engine.submitRenewalOffer({ playerId: "p1", playerName: "Atleta", durationYears: 2, monthlyWage: 12000, currentDate: "2027-01-01" }).offer;
  const result = x.engine.processDueOffers(offer.responseDate);
  assert.equal(result.processed[0].status, "accepted");
  assert.equal(x.finance.getContracts()[0].monthlyWage, 12000);
  assert.equal(x.finance.getContracts()[0].endDate, "2029-06-01");
});

test("não responde antes do prazo e cria contraproposta para aumento moderado", () => {
  const x = fixture();
  const offer = x.engine.submitRenewalOffer({ playerId: "p1", playerName: "Atleta", durationYears: 2, monthlyWage: 10500, currentDate: "2027-01-01" }).offer;
  assert.equal(x.engine.processDueOffers("2027-01-01").processed.length, 0);
  const result = x.engine.processDueOffers(offer.responseDate);
  assert.equal(result.processed[0].status, "counteroffer");
  assert.equal(result.processed[0].counterMonthlyWage, 11550);
});

test("o financeiro atualiza contrato sem ultrapassar o teto", () => {
  const finance = createClubFinance({ clubId: "vasco", wageBudgetMonthly: 15000, contracts: [{ playerId: "p1", playerName: "Atleta", monthlyWage: 10000, startDate: "2027-01-01", endDate: "2027-06-01", active: true }] });
  assert.equal(finance.updateContract({ playerId: "p1", monthlyWage: 12000, endDate: "2029-06-01" }).ok, true);
  assert.equal(finance.updateContract({ playerId: "p1", monthlyWage: 16000, endDate: "2030-06-01" }).reason, "wage-budget-exceeded");
});

test("contratos iniciais estimados podem ser registrados e renovados", () => {
  const financeState = createClubFinance({ clubId: "vasco", wageBudgetMonthly: 20000 });
  const registered = financeState.registerContract({
    playerId: "p1", playerName: "Atleta", monthlyWage: 10000,
    startDate: "2027-01-01", endDate: "2028-01-01", wageEstimated: true
  });
  assert.equal(registered.ok, true);
  assert.equal(financeState.getContracts()[0].wageEstimated, true);
  const storage = {
    get: () => ({ id: "save", contractNegotiations: [] }),
    save: career => ({ ok: true, career })
  };
  const engine = createCareerContractNegotiations({ career: { id: "save" }, storage, finance: {
    getContracts: () => financeState.getContracts(),
    getSummary: () => ({ wageBudgetAvailable: 10000 }),
    updateContract: details => financeState.updateContract(details)
  }});
  const offer = engine.submitRenewalOffer({ playerId: "p1", playerName: "Atleta", durationYears: 2, monthlyWage: 12000, currentDate: "2027-01-01" });
  assert.equal(offer.ok, true);
});

test("aceita contraproposta e atualiza salário e vencimento",()=>{const x=fixture();const o=x.engine.submitRenewalOffer({playerId:"p1",playerName:"Atleta",durationYears:2,monthlyWage:10500,currentDate:"2027-01-01"}).offer;x.engine.processDueOffers(o.responseDate);const r=x.engine.respondToCounteroffer({playerId:"p1",decision:"accept",currentDate:o.responseDate});assert.equal(r.ok,true);assert.equal(r.offer.status,"counteroffer-accepted");assert.equal(x.finance.getContracts()[0].monthlyWage,11550);assert.equal(x.finance.getContracts()[0].endDate,"2029-06-01");});
test("recusa contraproposta sem alterar contrato vigente",()=>{const x=fixture();const o=x.engine.submitRenewalOffer({playerId:"p1",playerName:"Atleta",durationYears:2,monthlyWage:10500,currentDate:"2027-01-01"}).offer;x.engine.processDueOffers(o.responseDate);const r=x.engine.respondToCounteroffer({playerId:"p1",decision:"refuse",currentDate:o.responseDate});assert.equal(r.ok,true);assert.equal(r.offer.status,"counteroffer-refused");assert.equal(x.finance.getContracts()[0].monthlyWage,10000);});
test("nova oferta substitui contraproposta e aguarda nova resposta",()=>{const x=fixture();const o=x.engine.submitRenewalOffer({playerId:"p1",playerName:"Atleta",durationYears:2,monthlyWage:10500,currentDate:"2027-01-01"}).offer;x.engine.processDueOffers(o.responseDate);const r=x.engine.respondToCounteroffer({playerId:"p1",decision:"new-offer",durationYears:3,monthlyWage:11000,currentDate:o.responseDate});assert.equal(r.ok,true);assert.equal(r.offer.status,"pending");assert.equal(r.offer.durationYears,3);assert.equal(x.engine.getOffers()[0].status,"superseded");});
