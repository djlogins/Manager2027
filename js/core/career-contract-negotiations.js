function clone(value){return JSON.parse(JSON.stringify(value));}
function validDate(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
function addYears(date,years){const d=new Date(date+"T12:00:00Z");d.setUTCFullYear(d.getUTCFullYear()+years);return d.toISOString().slice(0,10);}
function delayFor(playerId,submittedAt){let n=0;for(const c of String(playerId)+String(submittedAt))n=(n*31+c.charCodeAt(0))>>>0;return 1+n%3;}
export function createCareerContractNegotiations({career,storage,finance}={}){
 if(!career?.id||!storage?.get||!storage?.save||!finance?.getContracts)throw new TypeError("Carreira, armazenamento e financeiro são obrigatórios.");
 let current=clone(career);
 const read=()=>{current=clone(storage.get(current.id)??current);return current;};
 const save=changes=>{const latest=read(),result=storage.save({...latest,...changes,updatedAt:new Date().toISOString()});if(!result.ok)return{ok:false,reason:"storage-unavailable"};current=clone(result.career);return{ok:true,career:clone(current)};};
 const list=()=>{const rows=read().contractNegotiations;return Array.isArray(rows)?rows:[];};
 function getForPlayer(playerId){return list().filter(x=>x.playerId===playerId).slice().reverse()[0]??null;}
 function submitRenewalOffer({playerId,playerName,durationYears,monthlyWage,currentDate}={}){
  if(!playerId||!playerName||!Number.isInteger(durationYears)||durationYears<1||durationYears>5||!Number.isSafeInteger(monthlyWage)||monthlyWage<=0||!validDate(currentDate))return{ok:false,reason:"invalid-offer"};
  const active=finance.getContracts().find(c=>c.playerId===playerId&&c.active!==false);
  if(!active)return{ok:false,reason:"active-contract-not-found"};
  if(getForPlayer(playerId)?.status==="pending")return{ok:false,reason:"offer-already-pending"};
  const budget=finance.getSummary().wageBudgetAvailable;
  if(Number.isFinite(budget)&&monthlyWage-active.monthlyWage>budget)return{ok:false,reason:"wage-budget-exceeded"};
  const d=new Date(currentDate+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+delayFor(playerId,currentDate));
  const offer={id:"renewal-"+playerId+"-"+currentDate+"-"+list().length,kind:"renewal",playerId,playerName,durationYears,monthlyWage,previousWage:active.monthlyWage,submittedAt:currentDate,responseDate:d.toISOString().slice(0,10),status:"pending"};
  const saved=save({contractNegotiations:[...list(),offer]});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;
 }

 function respondToCounteroffer({playerId,decision,monthlyWage,durationYears,currentDate}={}){
  if(!playerId||!validDate(currentDate)||!["accept","refuse","new-offer"].includes(decision))return{ok:false,reason:"invalid-decision"};
  const latest=read(),offers=clone(Array.isArray(latest.contractNegotiations)?latest.contractNegotiations:[]);
  const offer=[...offers].reverse().find(x=>x.playerId===playerId&&x.status==="counteroffer");
  if(!offer)return{ok:false,reason:"counteroffer-not-found"};
  if(decision==="refuse"){offer.status="counteroffer-refused";offer.respondedAt=currentDate;offer.response="O clube recusou a contraproposta.";const saved=save({contractNegotiations:offers});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;}
  if(decision==="accept"){
   const contract=finance.getContracts().find(c=>c.playerId===playerId&&c.active!==false);if(!contract)return{ok:false,reason:"active-contract-not-found"};
   const base=validDate(contract.endDate)&&contract.endDate>currentDate?contract.endDate:currentDate,endDate=addYears(base,offer.durationYears);
   const result=finance.updateContract({playerId,monthlyWage:offer.counterMonthlyWage,endDate});if(!result.ok)return{ok:false,reason:result.reason??"finance-update-failed"};
   offer.status="counteroffer-accepted";offer.respondedAt=currentDate;offer.response="Contraproposta aceita pelo clube.";offer.newEndDate=endDate;
   const saved=save({contractNegotiations:offers});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;
  }
  if(!Number.isSafeInteger(monthlyWage)||monthlyWage<=0||!Number.isInteger(durationYears)||durationYears<1||durationYears>5)return{ok:false,reason:"invalid-offer"};
  offer.status="superseded";offer.respondedAt=currentDate;offer.response="O clube enviou uma nova proposta.";const saved=save({contractNegotiations:offers});if(!saved.ok)return saved;
  return submitRenewalOffer({playerId,playerName:offer.playerName,durationYears,monthlyWage,currentDate});
 }
 function cancelForPlayer(playerId,currentDate){
  if(!playerId||!validDate(currentDate))return{ok:false,reason:"invalid-cancellation"};
  const offers=clone(list());let changed=false;
  for(const offer of offers){if(offer.playerId===playerId&&["pending","counteroffer"].includes(offer.status)){offer.status="cancelled";offer.respondedAt=currentDate;offer.response="Negociação encerrada após a saída do atleta.";changed=true;}}
  if(!changed)return{ok:true,career:read(),changed:false};
  const saved=save({contractNegotiations:offers});return saved.ok?{ok:true,career:saved.career,changed:true}:saved;
 }
 function processDueOffers(currentDate){
  if(!validDate(currentDate))return{ok:false,reason:"invalid-date"};
  const latest=read(),offers=clone(Array.isArray(latest.contractNegotiations)?latest.contractNegotiations:[]),processed=[];
  for(const offer of offers.filter(x=>x.status==="pending"&&x.responseDate<=currentDate)){
   const contract=finance.getContracts().find(c=>c.playerId===offer.playerId&&c.active!==false);
   if(!contract){offer.status="refused";offer.response="O vínculo ativo não foi localizado.";}
   else{
    const ratio=offer.monthlyWage/Math.max(1,contract.monthlyWage);
    if(ratio>=1.15){
     const base=validDate(contract.endDate)&&contract.endDate>currentDate?contract.endDate:currentDate;
     const endDate=addYears(base,offer.durationYears);
     const result=finance.updateContract({playerId:offer.playerId,monthlyWage:offer.monthlyWage,endDate});
     if(!result.ok){offer.status="refused";offer.response="O clube não conseguiu acomodar o novo salário no orçamento.";}
     else{offer.status="accepted";offer.response="Renovação aceita.";offer.newEndDate=endDate;}
    }else if(ratio>=1){offer.status="counteroffer";offer.counterMonthlyWage=Math.round(offer.monthlyWage*1.1);offer.response="O atleta apresentou uma contraproposta.";}
    else{offer.status="refused";offer.response="O atleta recusou a proposta salarial.";}
   }
   offer.respondedAt=currentDate;processed.push(offer);
  }
  if(!processed.length)return{ok:true,career:latest,processed:[]};
  const saved=save({contractNegotiations:offers});return saved.ok?{ok:true,career:saved.career,processed:clone(processed)}:saved;
 }
 return Object.freeze({getForPlayer,getOffers:()=>clone(list()),submitRenewalOffer,respondToCounteroffer,cancelForPlayer,processDueOffers});
}
