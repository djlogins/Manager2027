function clone(value){return JSON.parse(JSON.stringify(value));}
function validDate(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
function addDays(date,days){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
function addYears(date,years){const d=new Date(date+"T12:00:00Z");d.setUTCFullYear(d.getUTCFullYear()+years);return d.toISOString().slice(0,10);}
function delayFor(playerId,submittedAt){let n=0;for(const c of String(playerId)+String(submittedAt))n=(n*31+c.charCodeAt(0))>>>0;return 1+n%3;}
function hash(value){let n=0;for(const c of String(value))n=(n*31+c.charCodeAt(0))>>>0;return n>>>0;}
function playerMessage(offer,kind,date,body,tone="neutral",extra={}){return{id:"contract-message-"+offer.playerId+"-"+date+"-"+kind,playerId:offer.playerId,playerName:offer.playerName,playerPhotoUrl:offer.playerPhotoUrl??null,date,kind,tone,title:kind==="accepted"?"Renovação aceita":kind==="counteroffer"?"Contraproposta recebida":kind==="angry"?"Jogador irritado":kind==="dissatisfied"?"Jogador insatisfeito":kind==="no-renewal"?"Não deseja renovar":kind==="reopened"?"Jogador quer conversar novamente":kind==="termination-request"?"Pedido de rescisão":"Resposta à proposta",body,actionLabel:"Ver negociação",read:false,...extra};}
export function createCareerContractNegotiations({career,storage,finance,getPlayer=()=>null,morale=null}={}){
 if(!career?.id||!storage?.get||!storage?.save||!finance?.getContracts)throw new TypeError("Carreira, armazenamento e financeiro são obrigatórios.");
 let current=clone(career);
 const read=()=>{current=clone(storage.get(current.id)??current);return current;};
 const save=changes=>{const latest=read(),result=storage.save({...latest,...changes,updatedAt:new Date().toISOString()});if(!result.ok)return{ok:false,reason:"storage-unavailable"};current=clone(result.career);return{ok:true,career:clone(current)};};
 const list=()=>{const rows=read().contractNegotiations;return Array.isArray(rows)?rows:[];};
 const messages=()=>{const rows=read().contractPlayerMessages;return Array.isArray(rows)?rows:[];};
 const cooldowns=()=>{const rows=read().contractNegotiationCooldowns;return rows&&typeof rows==="object"?rows:{};};
 function getForPlayer(playerId){return list().filter(x=>x.playerId===playerId).slice().reverse()[0]??null;}
 function getCooldownForPlayer(playerId,currentDate=null){const value=cooldowns()[playerId]??null;if(value&&validDate(currentDate)&&value.untilDate<currentDate)return null;return clone(value);}
 function appendMessage(rows,message){if(rows.some(item=>item.id===message.id))return rows;return [...rows,message].slice(-100);}
 function submitRenewalOffer({playerId,playerName,playerPhotoUrl=null,durationYears,monthlyWage,currentDate}={}){
  if(!playerId||!playerName||!Number.isInteger(durationYears)||durationYears<1||durationYears>5||!Number.isSafeInteger(monthlyWage)||monthlyWage<=0||!validDate(currentDate))return{ok:false,reason:"invalid-offer"};
  const active=finance.getContracts().find(c=>c.playerId===playerId&&c.active!==false);if(!active)return{ok:false,reason:"active-contract-not-found"};
  if(getForPlayer(playerId)?.status==="pending")return{ok:false,reason:"offer-already-pending"};
  const cooldown=getCooldownForPlayer(playerId,currentDate);if(cooldown&&cooldown.untilDate>=currentDate)return{ok:false,reason:"cooldown-active",untilDate:cooldown.untilDate,reasonKey:cooldown.reason};
  const budget=finance.getSummary().wageBudgetAvailable;if(Number.isFinite(budget)&&monthlyWage-active.monthlyWage>budget)return{ok:false,reason:"wage-budget-exceeded"};
  const d=addDays(currentDate,delayFor(playerId,currentDate));
  const offer={id:"renewal-"+playerId+"-"+currentDate+"-"+list().length,kind:"renewal",playerId,playerName,playerPhotoUrl,durationYears,monthlyWage,previousWage:active.monthlyWage,submittedAt:currentDate,responseDate:d,status:"pending"};
  const saved=save({contractNegotiations:[...list(),offer]});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;
 }
 function respondToCounteroffer({playerId,decision,monthlyWage,durationYears,currentDate}={}){
  if(!playerId||!validDate(currentDate)||!["accept","refuse","new-offer"].includes(decision))return{ok:false,reason:"invalid-decision"};
  const latest=read(),offers=clone(Array.isArray(latest.contractNegotiations)?latest.contractNegotiations:[]),offer=[...offers].reverse().find(x=>x.playerId===playerId&&x.status==="counteroffer");
  if(!offer)return{ok:false,reason:"counteroffer-not-found"};
  if(decision==="refuse"){
   offer.status="counteroffer-refused";offer.respondedAt=currentDate;offer.response="O clube recusou a contraproposta.";
   const lock=clone(cooldowns());lock[playerId]={untilDate:addDays(currentDate,7),createdAt:currentDate,reason:"club-refused-counteroffer"};
   morale?.recordContractReaction?.({playerId,reaction:"dissatisfied",date:currentDate});
   const saved=save({contractNegotiations:offers,contractNegotiationCooldowns:lock});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;
  }
  if(decision==="accept"){
   const contract=finance.getContracts().find(c=>c.playerId===playerId&&c.active!==false);if(!contract)return{ok:false,reason:"active-contract-not-found"};
   const base=validDate(contract.endDate)&&contract.endDate>currentDate?contract.endDate:currentDate,endDate=addYears(base,offer.durationYears);
   const result=finance.updateContract({playerId,monthlyWage:offer.counterMonthlyWage,endDate});if(!result.ok)return{ok:false,reason:result.reason??"finance-update-failed"};
   offer.status="counteroffer-accepted";offer.respondedAt=currentDate;offer.response="Contraproposta aceita pelo clube.";offer.newEndDate=endDate;
   morale?.recordContractReaction?.({playerId,reaction:"accepted",date:currentDate});
   const saved=save({contractNegotiations:offers});return saved.ok?{ok:true,offer:clone(offer),career:saved.career}:saved;
  }
  if(!Number.isSafeInteger(monthlyWage)||monthlyWage<=0||!Number.isInteger(durationYears)||durationYears<1||durationYears>5)return{ok:false,reason:"invalid-offer"};
  offer.status="superseded";offer.respondedAt=currentDate;offer.response="O clube enviou uma nova proposta.";
  const saved=save({contractNegotiations:offers});if(!saved.ok)return saved;
  return submitRenewalOffer({playerId,playerName:offer.playerName,playerPhotoUrl:offer.playerPhotoUrl,durationYears,monthlyWage,currentDate});
 }
 function respondToTerminationRequest({playerId,decision,currentDate}={}){
  if(!playerId||!validDate(currentDate)||!["accept","refuse"].includes(decision))return{ok:false,reason:"invalid-decision"};
  const latest=read(),inbox=clone(Array.isArray(latest.contractPlayerMessages)?latest.contractPlayerMessages:[]),message=[...inbox].reverse().find(item=>item.playerId===playerId&&item.kind==="termination-request"&&item.status==="pending");
  if(!message)return{ok:false,reason:"termination-request-not-found"};
  message.status=decision==="accept"?"accepted":"refused";message.resolvedAt=currentDate;
  if(decision==="refuse")morale?.adjust?.({playerId,delta:-5,reason:"Pedido de rescisão recusado pelo clube",date:currentDate});
  const saved=save({contractPlayerMessages:inbox});return saved.ok?{ok:true,message:clone(message),career:saved.career}:saved;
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
  const latest=read(),offers=clone(Array.isArray(latest.contractNegotiations)?latest.contractNegotiations:[]),lock=clone(latest.contractNegotiationCooldowns??{}),inbox=clone(Array.isArray(latest.contractPlayerMessages)?latest.contractPlayerMessages:[]),processed=[],createdMessages=[];
  const pendingPlayerIds=new Set(offers.filter(item=>item.status==="pending").map(item=>item.playerId));
  const activeContracts=finance.getContracts().filter(item=>item.active!==false);
  const contextResult=morale?.evaluateContext?.({date:currentDate,players:activeContracts.map(contract=>({playerId:contract.playerId,contract,player:getPlayer(contract.playerId),hasPendingOffer:pendingPlayerIds.has(contract.playerId)}))});
  if(contextResult&&!contextResult.ok)return contextResult;
  for(const contract of activeContracts){
   const player=getPlayer(contract.playerId),score=morale?.get?.(contract.playerId,player)??70;
   const existing=inbox.some(message=>message.playerId===contract.playerId&&message.kind==="termination-request"&&message.status==="pending");
   if(score<=14&&!existing&&!pendingPlayerIds.has(contract.playerId)&&hash(contract.playerId+":"+currentDate+":termination")%100<8){
    createdMessages.push(playerMessage({playerId:contract.playerId,playerName:contract.playerName??player?.name??"Atleta",playerPhotoUrl:player?.photoUrl??null},"termination-request",currentDate,"Minha situação no clube chegou a um ponto em que acredito que o melhor seja encerrar o vínculo. Gostaria de conversar sobre uma rescisão contratual.","warning",{status:"pending",releaseClause:contract.releaseClause??Math.max(1,(contract.monthlyWage??0)*3)}));
   }
  }
  for(const offer of offers.filter(x=>x.status==="pending"&&x.responseDate<=currentDate)){
   const contract=finance.getContracts().find(c=>c.playerId===offer.playerId&&c.active!==false),player=getPlayer(offer.playerId),score=morale?.get?.(offer.playerId,player)??70;
   if(!contract){offer.status="refused";offer.response="O vínculo ativo não foi localizado.";}
   else{
    const ratio=offer.monthlyWage/Math.max(1,contract.monthlyWage),previous=offers.filter(x=>x.playerId===offer.playerId&&x.status!=="pending").length;
    if(score<=14){offer.status="not-renewing";offer.response="O atleta decidiu não renovar seu contrato.";offer.cooldownUntil=addDays(currentDate,30);lock[offer.playerId]={untilDate:offer.cooldownUntil,createdAt:currentDate,reason:"player-does-not-want-renewal"};const message=playerMessage(offer,"no-renewal",currentDate,"Respeito muito o clube, mas acredito que chegou a hora de buscar novos desafios. Neste momento, não pretendo renovar meu contrato.","warning",{cooldownUntil:offer.cooldownUntil});createdMessages.push(message);morale?.recordContractReaction?.({playerId:offer.playerId,reaction:"no-renewal",date:currentDate});}
    else if(ratio>=1.15&&score>=25){
     const base=validDate(contract.endDate)&&contract.endDate>currentDate?contract.endDate:currentDate,endDate=addYears(base,offer.durationYears),result=finance.updateContract({playerId:offer.playerId,monthlyWage:offer.monthlyWage,endDate});
     if(!result.ok){offer.status="refused";offer.response="O clube não conseguiu acomodar o novo salário no orçamento.";}
     else{offer.status="accepted";offer.response="Renovação aceita.";offer.newEndDate=endDate;const message=playerMessage(offer,"accepted",currentDate,"Fico feliz por continuarmos juntos. A proposta atende às minhas expectativas e quero seguir contribuindo com o clube.","success");createdMessages.push(message);morale?.recordContractReaction?.({playerId:offer.playerId,reaction:"accepted",date:currentDate});}
    }else if(ratio>=1||score<35){
     offer.status="counteroffer";offer.counterMonthlyWage=Math.max(Math.round(offer.monthlyWage*1.1),Math.round(contract.monthlyWage*1.15));offer.response="O atleta apresentou uma contraproposta.";
     const message=playerMessage(offer,"counteroffer",currentDate,score<55?"Gosto do clube, mas ainda não estou completamente satisfeito com minha situação. Podemos melhorar os termos para chegar a um acordo?":"Tenho vontade de continuar, mas acredito que meu desempenho merece uma valorização maior. Podemos conversar sobre os valores?","neutral",{counterMonthlyWage:offer.counterMonthlyWage});createdMessages.push(message);morale?.recordContractReaction?.({playerId:offer.playerId,reaction:"counteroffer",date:currentDate});
    }else{
     const angry=ratio<0.85||previous>=2,dissatisfied=!angry&&score<55,days=angry?30:dissatisfied?15:7;
     offer.status=angry?"angry":dissatisfied?"dissatisfied":"refused";offer.response=angry?"O atleta ficou irritado com a proposta e encerrou as conversas temporariamente.":dissatisfied?"O atleta não gostou dos termos e pediu uma proposta mais compatível com suas expectativas.":"O atleta recusou a proposta, mas mantém o diálogo aberto.";
     offer.cooldownUntil=addDays(currentDate,days);lock[offer.playerId]={untilDate:offer.cooldownUntil,createdAt:currentDate,reason:angry?"offer-caused-irritation":dissatisfied?"offer-caused-dissatisfaction":"offer-refused"};
     const body=angry?"Confesso que fiquei decepcionado com essa proposta. Neste momento, prefiro interromper as conversas.":dissatisfied?"Tenho interesse em continuar, mas essa oferta não corresponde ao que espero. Gostaria que o clube apresentasse condições melhores.":"Agradeço o interesse, mas os valores não atendem ao que espero neste momento. Podemos conversar novamente mais adiante.";
     createdMessages.push(playerMessage(offer,angry?"angry":dissatisfied?"dissatisfied":"refused",currentDate,body,angry?"danger":"warning",{cooldownUntil:offer.cooldownUntil}));
     morale?.recordContractReaction?.({playerId:offer.playerId,reaction:angry?"angry":dissatisfied?"dissatisfied":"refused",date:currentDate});
    }
   }
   offer.respondedAt=currentDate;processed.push(offer);
  }
  for(const [playerId,cooldown] of Object.entries(lock)){
   if(cooldown.untilDate<currentDate||cooldown.createdAt===currentDate)continue;
   const player=getPlayer(playerId),score=morale?.get?.(playerId,player)??70,threshold=score>=80?18:score>=65?10:0;
   if(threshold&&hash(playerId+":"+currentDate)%100<threshold){
    const last=offers.filter(x=>x.playerId===playerId).slice(-1)[0]??{playerId,playerName:player?.name??"Atleta",playerPhotoUrl:player?.photoUrl??null};
    delete lock[playerId];last.status="reopened";last.reopenedAt=currentDate;last.response="O atleta procurou o clube para retomar as negociações.";const message=playerMessage(last,"reopened",currentDate,"Pensei melhor sobre nossa última conversa. Ainda tenho interesse em permanecer no clube e gostaria de saber se podemos retomar as negociações.","success");createdMessages.push(message);morale?.recordContractReaction?.({playerId,reaction:"resumed",date:currentDate});
   }
  }
  for(const message of createdMessages){if(!inbox.some(item=>item.id===message.id))inbox.push(message);}
  const saved=save({contractNegotiations:offers,contractNegotiationCooldowns:lock,contractPlayerMessages:inbox.slice(-100)});
  return saved.ok?{ok:true,career:saved.career,processed:clone(processed),messages:clone(createdMessages)}:saved;
 }
 function markMessageRead(messageId){const latest=read(),inbox=clone(latest.contractPlayerMessages??[]),message=inbox.find(item=>item.id===messageId);if(!message)return{ok:false,reason:"message-not-found"};message.read=true;return save({contractPlayerMessages:inbox});}
 return Object.freeze({getForPlayer,getOffers:()=>clone(list()),getMessages:()=>clone(messages()),getUnreadMessages:()=>clone(messages().filter(item=>!item.read)),getCooldownForPlayer,submitRenewalOffer,respondToCounteroffer,respondToTerminationRequest,cancelForPlayer,processDueOffers,markMessageRead});
}
