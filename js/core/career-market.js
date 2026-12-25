import { createPlayerMarketEngine } from "./player-market-engine.js";
import { createClubFinance } from "./club-finance.js";
function clone(value){if(Array.isArray(value))return value.map(clone);if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,clone(v)]));return value;}
const validFee=value=>Number.isSafeInteger(value)&&value>=0;
export function createCareerMarket({career,storage,baseMarketEngine}){
 if(!career||typeof career.id!=="string")throw new Error("Carreira inválida.");
 if(!storage||typeof storage.save!=="function")throw new Error("Salvamento da carreira indisponível.");
 if(!career.playerMarketState&&!baseMarketEngine)throw new Error("Base de jogadores indisponível.");
 let currentCareer=clone(career);
 let engine=createPlayerMarketEngine([],currentCareer.playerMarketState??baseMarketEngine.exportState());
 let finance=createClubFinance(currentCareer.clubFinanceState??{clubId:currentCareer.clubId});
 let transactions=Array.isArray(currentCareer.marketTransactions)?clone(currentCareer.marketTransactions):[];
 let sequence=transactions.length;
 function commitMovement({type,playerId,date,destinationClubId,loanEndDate,fee=0}){
  if(!date||typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))return{ok:false,reason:"invalid-movement-data"};
  if(!validFee(fee))return{ok:false,reason:"invalid-fee"};
  const before=engine.exportState(),financeBefore=finance.exportState(),playerBefore=engine.getPlayer(playerId);
  if(!playerBefore)return{ok:false,reason:"player-not-found"};
  try{
   if(type==="transfer"){if(!playerBefore.currentClubId&&playerBefore.marketStatus!=="free-agent")return{ok:false,reason:"player-not-available"};engine.registerTransfer(playerId,destinationClubId,{date});}
   else if(type==="sign-free-agent"){if(playerBefore.marketStatus!=="free-agent")return{ok:false,reason:"not-free-agent"};engine.registerTransfer(playerId,destinationClubId,{date});}
   else if(type==="loan"){if(!playerBefore.currentClubId||playerBefore.currentClubId!==playerBefore.ownershipClubId)return{ok:false,reason:"player-not-at-owning-club"};engine.registerLoan(playerId,destinationClubId,{date,loanEndDate});}
   else if(type==="loan-return"){if(playerBefore.movementType!=="loan")return{ok:false,reason:"no-active-loan"};engine.endLoan(playerId,{date});}
   else if(type==="release"||type==="player-termination"){if(!playerBefore.currentClubId)return{ok:false,reason:"player-not-at-club"};engine.releasePlayer(playerId,{date});}
   else return{ok:false,reason:"invalid-movement"};
  }catch(error){return{ok:false,reason:"invalid-movement-data",message:error.message};}
  const after=engine.getPlayer(playerId),userClub=currentCareer.clubId;
  const from=playerBefore.currentClubId??playerBefore.ownershipClubId??null;
  const to=(type==="release"||type==="player-termination")?null:(type==="loan-return"?after.currentClubId:destinationClubId);
  const candidate=createClubFinance(financeBefore);
  let financeEntry=null;
  if(fee>0&&type!=="loan-return"){
   let entry=null;
   if(type==="release"&&from===userClub)entry={type:"expense",category:"contract-termination"};
   else if(type==="player-termination"&&from===userClub)entry={type:"income",category:"termination-compensation"};
   else if(to===userClub&&from!==userClub)entry={type:"expense",category:type==="loan"?"loan-fee":"transfer-fee"};
   else if(from===userClub&&to!==userClub)entry={type:"income",category:type==="loan"?"loan-fee":"player-sale"};
   if(entry){
    const posted=candidate.postEntry({...entry,amount:fee,date,affectsTransferBudget:type!=="release"&&type!=="player-termination",description:type==="loan"?(entry.type==="income"?"Taxa de empréstimo recebida":"Taxa de empréstimo paga"):type==="release"?"Multa paga por rescisão contratual":type==="player-termination"?"Compensação recebida por rescisão solicitada pelo atleta":(entry.type==="income"?`Venda de ${playerBefore.name}`:`Contratação de ${playerBefore.name}`)});
    if(!posted.ok){engine=createPlayerMarketEngine([],before);return{ok:false,reason:posted.reason};}
    financeEntry=posted.entry;
   }
  }
  if((type==="transfer"||type==="release"||type==="player-termination")&&from===userClub&&to!==userClub){
   const ended=candidate.terminateContract(playerId,date);
   if(!ended.ok&&ended.reason!=="active-contract-not-found"){engine=createPlayerMarketEngine([],before);return{ok:false,reason:ended.reason};}
  }
  const transaction={id:`${date}-${sequence+1}`,type,playerId,playerName:playerBefore.name,fromClubId:from,toClubId:to,date,...(type==="loan"?{loanEndDate}:{}),fee,...(financeEntry?{financeEntryId:financeEntry.id}:{})};
  const nextTransactions=[...transactions,transaction];
  const nextCareer={...currentCareer,worldVersion:1,playerMarketState:engine.exportState(),clubFinanceState:candidate.exportState(),marketTransactions:nextTransactions,updatedAt:date};
  const saved=storage.save(nextCareer);
  if(!saved.ok){engine=createPlayerMarketEngine([],before);finance=createClubFinance(financeBefore);return{ok:false,reason:saved.reason??"save-failed"};}
  currentCareer=saved.career;finance=candidate;transactions=nextTransactions;sequence++;
  return{ok:true,career:clone(currentCareer),transaction:clone(transaction),player:engine.getPlayer(playerId),financeSummary:finance.getSummary()};
 }
 return Object.freeze({
  getCareer(){return clone(currentCareer);},getEngine(){return engine;},getFinance(){return createClubFinance(finance.exportState());},getTransactions(){return clone(transactions);},
  transfer(playerId,destinationClubId,date,fee=0){return commitMovement({type:"transfer",playerId,destinationClubId,date,fee});},
  signFreeAgent(playerId,destinationClubId,date,fee=0){return commitMovement({type:"sign-free-agent",playerId,destinationClubId,date,fee});},
  loan(playerId,destinationClubId,date,loanEndDate,fee=0){return commitMovement({type:"loan",playerId,destinationClubId,date,loanEndDate,fee});},
  returnFromLoan(playerId,date){return commitMovement({type:"loan-return",playerId,date});},
  release(playerId,date,fee=0){return commitMovement({type:"release",playerId,date,fee});},
  playerTermination(playerId,date,fee=0){return commitMovement({type:"player-termination",playerId,date,fee});}
 });
}
