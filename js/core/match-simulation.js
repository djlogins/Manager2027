// Motor de simulação de partidas do Manager2027.
// Formação e instruções pré-jogo influenciam ataques, finalizações e riscos.
import { getMatchAttributes, matchAttribute, matchAttributeAverage, teamAttributeAverage } from "./match-player-attributes.js";
import { createMatchPreparation } from "./match-preparation.js";
import { createPlayerPerformance, recordPlayerPerformanceEvent } from "./player-match-ratings.js";

function hashSeed(value) { let hash=2166136261; for (const char of String(value)) { hash^=char.charCodeAt(0); hash=Math.imul(hash,16777619); } return hash>>>0||1; }
function createRandom(seed) { let state=hashSeed(seed); return () => { state+=0x6D2B79F5; let value=state; value=Math.imul(value^(value>>>15),value|1); value^=value+Math.imul(value^(value>>>7),value|61); return ((value^(value>>>14)>>>0)>>>0)/4294967296; }; }
function validStrength(value) { return Number.isFinite(value)&&value>=1&&value<=100; }
const FORMATION_EFFECTS=Object.freeze({"4-3-3":{attack:1.04,vulnerability:1.03,eventRate:1.01},"4-4-2":{attack:1,vulnerability:1,eventRate:1},"4-2-3-1":{attack:1.02,vulnerability:0.99,eventRate:1},"3-5-2":{attack:1.03,vulnerability:1.05,eventRate:1.02},"4-1-4-1":{attack:0.97,vulnerability:0.95,eventRate:0.97}});
const DEFAULT_TACTICS=Object.freeze({mentality:"balanced",pressing:"medium",style:"balanced",tempo:"normal",defensiveLine:"normal"});
function clamp(value,min,max) { return Math.max(min,Math.min(max,value)); }
export function calculateTacticalEffects(preparation=null) {
 const formation=FORMATION_EFFECTS[preparation?.formation]?preparation.formation:"4-4-2"; const tactics={...DEFAULT_TACTICS,...(preparation?.tactics??{})}; const shape=FORMATION_EFFECTS[formation];
 let attack=shape.attack,vulnerability=shape.vulnerability,eventRate=shape.eventRate,shotAccuracy=1,foulRate=1,lateFatigue=1;
 if(tactics.mentality==="defensive"){attack*=0.94;vulnerability*=0.94;} if(tactics.mentality==="attacking"){attack*=1.08;vulnerability*=1.09;}
 if(tactics.pressing==="low"){attack*=0.97;vulnerability*=0.96;} if(tactics.pressing==="high"){attack*=1.04;vulnerability*=1.06;foulRate*=1.12;}
 if(tactics.style==="possession"){attack*=1.04;eventRate*=0.98;shotAccuracy*=1.04;} if(tactics.style==="counter"){attack*=1.06;eventRate*=0.97;shotAccuracy*=1.03;} if(tactics.style==="direct"){attack*=1.04;eventRate*=1.02;shotAccuracy*=0.97;}
 if(tactics.tempo==="slow"){eventRate*=0.91;vulnerability*=0.98;} if(tactics.tempo==="fast"){eventRate*=1.10;lateFatigue=0.95;}
 if(tactics.defensiveLine==="deep"){attack*=0.98;vulnerability*=0.94;} if(tactics.defensiveLine==="high"){attack*=1.03;vulnerability*=1.09;}
 return {formation,tactics,attackMultiplier:Number(clamp(attack,0.82,1.22).toFixed(3)),defensiveVulnerability:Number(clamp(vulnerability,0.82,1.22).toFixed(3)),eventRateMultiplier:Number(clamp(eventRate,0.82,1.22).toFixed(3)),shotAccuracyMultiplier:Number(clamp(shotAccuracy,0.85,1.15).toFixed(3)),foulRateMultiplier:Number(clamp(foulRate,0.85,1.25).toFixed(3)),lateFatigueMultiplier:lateFatigue};
}
export function simulateMatch({match,homeName=match?.home??"Mandante",awayName=match?.away??"Visitante",homeStrength=70,awayStrength=70,seed,teamStrengths=null,homePreparation=null,awayPreparation=null,homePlayers=[],awayPlayers=[]}={}) {
 if(!match?.id||!match.home||!match.away||match.home===match.away)return{ok:false,reason:"invalid-match"}; if(!validStrength(homeStrength)||!validStrength(awayStrength))return{ok:false,reason:"invalid-team-strength"};
 const effectiveHomePreparation=homePreparation??createMatchPreparation({players:homePlayers,formation:"4-4-2"}); const effectiveAwayPreparation=awayPreparation??createMatchPreparation({players:awayPlayers,formation:"4-4-2"});
 const homeTactics=calculateTacticalEffects(effectiveHomePreparation),awayTactics=calculateTacticalEffects(effectiveAwayPreparation); const random=createRandom(seed??(match.id+":"+Date.now()+":"+Math.random()));
 const events=[]; const stats={homeShots:0,awayShots:0,homeShotsOnTarget:0,awayShotsOnTarget:0,homeCorners:0,awayCorners:0,homeFouls:0,awayFouls:0}; const cards={homeYellowCards:0,awayYellowCards:0,homeRedCards:0,awayRedCards:0}; const yellowBookings=new Map(),sentOff={home:new Set(),away:new Set()}; let homeGoals=0,awayGoals=0;
 const homePower=homeStrength*1.06*homeTactics.attackMultiplier,awayPower=awayStrength*awayTactics.attackMultiplier,homeAttackShare=homePower/(homePower+awayPower);
 function addEvent(minute,team,type,description,player=null){events.push({minute,teamId:team.id,teamName:team.name,type,description,...(player?{playerId:player.id,playerName:player.name??player.fullName??"Jogador",shirtNumber:player.shirtNumber??null}: {})});}
 function eligiblePlayersFor(players,preparation,excludedIds=new Set()){
  const available=(Array.isArray(players)?players:[]).filter(player=>player?.id&&!excludedIds.has(player.id)&&player.selectable!==false&&player.selectionStatus!=="unavailable"&&player.currentClubId!==null);
  if(!available.length)return [];
  const requested=Array.isArray(preparation?.playerIds)?new Set(preparation.playerIds.filter(Boolean)):null;
  const starters=requested?.size?available.filter(player=>requested.has(player.id)):[];
  // Uma preparação antiga/incompleta não pode apagar a identificação: se nenhum
  // ID salvo corresponder ao elenco atual, usa atletas disponíveis do próprio clube.
  return starters.length?starters:available;
 }
 function weightedPlayer(pool,weight){
  if(!pool.length)return null;
  const total=pool.reduce((sum,player)=>sum+weight(player),0);let draw=random()*total;
  for(const player of pool){draw-=weight(player);if(draw<=0)return player;}
  return pool[pool.length-1];
 }
 function scorerFor(players,preparation){
  const pool=eligiblePlayersFor(players,preparation);
  const weight=player=>{const position=String(player.position??"").toUpperCase();const role=/^(ATA|PE|PD|CA|ST)$/.test(position)?3.2:/^(MEI|MC|VOL)$/.test(position)?1.5:/^GOL$/.test(position)?0.02:0.65;const finishing=matchAttributeAverage(player,["finishing","attackingPosition","shotPower"],Number(player.overall)||60);return role*Math.max(0.45,Math.min(1.65,(finishing/70)));};
  return weightedPlayer(pool,weight);
 }
 function goalkeeperFor(players){return (Array.isArray(players)?players:[]).find(player=>String(player.position??"").toUpperCase()==="GOL")??null;}
 function teamDefence(players){return teamAttributeAverage(players,["defensiveAwareness","interceptions","standingTackle"],60);}
 function cardRecipientFor(players,preparation,excludedIds){
  const pool=eligiblePlayersFor(players,preparation,excludedIds);
  const weight=player=>{const position=String(player.position??"").toUpperCase();const role=/^(ZAG|LE|LD|DEF)$/.test(position)?2.8:/^(VOL|MC|MEI)$/.test(position)?2.0:/^GOL$/.test(position)?0.08:0.8;return role*Math.max(0.6,Math.min(1.4,(Number(player.overall)||70)/70));};
  return weightedPlayer(pool,weight);
 }
 for(let minute=1;minute<=90;minute++){
  const isHome=random()<homeAttackShare,own=isHome?homeTactics:awayTactics,opponent=isHome?awayTactics:homeTactics,fatigue=minute>65?own.lateFatigueMultiplier:1;
  if(random()>0.27*own.eventRateMultiplier)continue;
  const team=isHome?{id:match.home,name:homeName}:{id:match.away,name:awayName},prefix=isHome?"home":"away",action=random();
  if(action<0.34){
   stats[prefix+"Fouls"]++;addEvent(minute,team,"falta","Falta cometida por "+team.name+".");
   const recipient=cardRecipientFor(isHome?homePlayers:awayPlayers,isHome?effectiveHomePreparation:effectiveAwayPreparation,sentOff[prefix]);
   if(random()<0.13*own.foulRateMultiplier){
    cards[prefix+"YellowCards"]++;
    if(recipient){
     const key=prefix+":"+recipient.id,bookings=(yellowBookings.get(key)??0)+1;yellowBookings.set(key,bookings);
     addEvent(minute,team,"cartao-amarelo","Cartão amarelo para "+(recipient.name??recipient.fullName??"Jogador")+".",recipient);
     if(bookings>=2){cards[prefix+"RedCards"]++;sentOff[prefix].add(recipient.id);addEvent(minute,team,"cartao-vermelho",(recipient.name??recipient.fullName??"Jogador")+" recebe o segundo amarelo e é expulso.",recipient);}
    }else addEvent(minute,team,"cartao-amarelo","Cartão amarelo para "+team.name+".");
   }else if(random()<0.012*own.foulRateMultiplier){
    cards[prefix+"RedCards"]++;
    if(recipient){sentOff[prefix].add(recipient.id);addEvent(minute,team,"cartao-vermelho","Cartão vermelho direto para "+(recipient.name??recipient.fullName??"Jogador")+".",recipient);}
    else addEvent(minute,team,"cartao-vermelho","Cartão vermelho para "+team.name+".");
   }
   continue;
  }
  if(action<0.48){stats[prefix+"Corners"]++;addEvent(minute,team,"escanteio","Escanteio para "+team.name+".");continue;}
  stats[prefix+"Shots"]++;const attackingPlayers=isHome?homePlayers:awayPlayers,defendingPlayers=isHome?awayPlayers:homePlayers;const shooter=scorerFor(attackingPlayers,isHome?effectiveHomePreparation:effectiveAwayPreparation),keeper=goalkeeperFor(defendingPlayers);const finishing=shooter?matchAttributeAverage(shooter,["finishing","attackingPosition","shotPower"],Number(shooter.overall)||60):60;const keeperReflexes=keeper?matchAttributeAverage(keeper,["reflexes","diving","positioning"],Number(keeper.overall)||60):60;const defensiveBlock=teamDefence(defendingPlayers);const onTargetChance=clamp(0.43*own.shotAccuracyMultiplier+(finishing-60)*0.003-(keeperReflexes-60)*0.001-(defensiveBlock-60)*0.0008,0.24,0.68);const onTarget=random()<onTargetChance;if(onTarget)stats[prefix+"ShotsOnTarget"]++;
  const scoringChance=clamp(0.22*own.attackMultiplier*opponent.defensiveVulnerability*fatigue+(finishing-60)*0.0025-(keeperReflexes-60)*0.003-(defensiveBlock-60)*0.001,0.07,0.38);
  if(onTarget&&random()<scoringChance){if(isHome)homeGoals++;else awayGoals++;addEvent(minute,team,"gol","GOL do "+team.name+"!"+(shooter?" • "+(shooter.name??shooter.fullName??"Jogador"):""),shooter);}else if(onTarget)addEvent(minute,team,"defesa","Finalização defendida contra "+team.name+".",keeper);else addEvent(minute,team,"finalizacao","Finalização para fora de "+team.name+".",shooter);
 }
 events.sort((a,b)=>a.minute-b.minute);
 const homeStarters=eligiblePlayersFor(homePlayers,effectiveHomePreparation).slice(0,11),awayStarters=eligiblePlayersFor(awayPlayers,effectiveAwayPreparation).slice(0,11);
 const playerRatings=[...homeStarters.map(player=>({player,teamId:match.home,teamName:homeName,side:"home"})),...awayStarters.map(player=>({player,teamId:match.away,teamName:awayName,side:"away"}))].map(({player,teamId,teamName,side})=>{const performance=createPlayerPerformance(player,{started:true});performance.minutesPlayed=90;return{id:player.id,name:player.name??player.fullName??"Jogador",shirtNumber:player.shirtNumber??null,position:player.position??null,teamId,teamName,side,minutesPlayed:90,rating:performance.rating,stats:performance.stats};});
 const performanceById=new Map(playerRatings.map(item=>[String(item.id),item]));
 for(const event of events){const record=event.playerId?performanceById.get(String(event.playerId)):null;if(!record)continue;const type=event.type==="gol"?"goal":event.type==="finalizacao"?"shot-off-target":event.type==="defesa"?"save":event.type==="cartao-amarelo"?"yellow-card":event.type==="cartao-vermelho"?"red-card":null;if(type){const performance={played:true,stats:record.stats,rating:record.rating};recordPlayerPerformanceEvent(performance,type,record.position);record.rating=performance.rating;record.stats=performance.stats;}}
 return {ok:true,homeGoals,awayGoals,...cards,simulation:{version:"0.4.0",duration:90,teamStrengths:teamStrengths?structuredClone(teamStrengths):{home:{strength:homeStrength,source:"provided"},away:{strength:awayStrength,source:"provided"}},tacticalImpact:{home:homeTactics,away:awayTactics},events,stats,playerRatings}};
}