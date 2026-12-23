// Modelo de atributos do Manager2027, inspirado na estrutura do EAFC.
// As seis notas agregadas antigas continuam aceitas para preservar compatibilidade.
const GROUPS = Object.freeze({
  pace:["acceleration","sprintSpeed"],
  shooting:["attackingPosition","finishing","shotPower","longShots","volleys","penalties","headingAccuracy"],
  passing:["vision","crossing","freeKickAccuracy","shortPassing","longPassing","curve"],
  dribbling:["agility","balance","reactions","ballControl","dribbling","composure"],
  defending:["interceptions","defensiveAwareness","standingTackle","slidingTackle"],
  physical:["jumping","stamina","strength","aggression"]
});
const OUT = Object.freeze(Object.values(GROUPS).flat());
const GK = Object.freeze(["diving","handling","kicking","reflexes","speed","positioning"]);
const WEIGHTS = Object.freeze({
 ZAG:{pace:.08,shooting:.02,passing:.12,dribbling:.06,defending:.42,physical:.30},
 LE:{pace:.18,shooting:.07,passing:.18,dribbling:.16,defending:.25,physical:.16},
 LD:{pace:.18,shooting:.07,passing:.18,dribbling:.16,defending:.25,physical:.16},
 VOL:{pace:.10,shooting:.06,passing:.20,dribbling:.12,defending:.30,physical:.22},
 MC:{pace:.11,shooting:.12,passing:.24,dribbling:.20,defending:.18,physical:.15},
 MEI:{pace:.12,shooting:.18,passing:.24,dribbling:.28,defending:.05,physical:.13},
 PE:{pace:.22,shooting:.20,passing:.14,dribbling:.28,defending:.03,physical:.13},
 PD:{pace:.22,shooting:.20,passing:.14,dribbling:.28,defending:.03,physical:.13},
 ATA:{pace:.16,shooting:.38,passing:.10,dribbling:.20,defending:.02,physical:.14}
});
const PROFILE = Object.freeze({
 ZAG:{pace:-4,shooting:-15,passing:-2,dribbling:-8,defending:14,physical:10},
 LE:{pace:9,shooting:-2,passing:5,dribbling:3,defending:4,physical:4},
 LD:{pace:9,shooting:-2,passing:5,dribbling:3,defending:4,physical:4},
 VOL:{pace:-1,shooting:-5,passing:5,dribbling:0,defending:10,physical:6},
 MC:{pace:1,shooting:0,passing:9,dribbling:5,defending:1,physical:0},
 MEI:{pace:2,shooting:5,passing:9,dribbling:10,defending:-12,physical:-2},
 PE:{pace:12,shooting:5,passing:1,dribbling:10,defending:-18,physical:0},
 PD:{pace:12,shooting:5,passing:1,dribbling:10,defending:-18,physical:0},
 ATA:{pace:4,shooting:14,passing:-2,dribbling:3,defending:-20,physical:4}
});
const GK_PROFILE={diving:5,handling:2,kicking:-3,reflexes:7,speed:-8,positioning:5};
const ALIASES={"GK":"GOL","GR":"GOL","GOLEIRO":"GOL","GOALKEEPER":"GOL","CB":"ZAG","ZAGUEIRO":"ZAG","ZAGUEIROS":"ZAG","LB":"LE","LWB":"LE","LATERAL ESQUERDO":"LE","RB":"LD","RWB":"LD","LATERAL DIREITO":"LD","CDM":"VOL","MCD":"VOL","VOLANTE":"VOL","CM":"MC","MCE":"MC","MD":"MC","ME":"MC","MEIO-CAMPISTA":"MC","MEIO CAMPISTA":"MC","CAM":"MEI","MCO":"MEI","MEIA":"MEI","MEIA ATACANTE":"MEI","LW":"PE","EI":"PE","PONTA ESQUERDA":"PE","RW":"PD","ED":"PD","PONTA DIREITA":"PD","CF":"ATA","DC":"ATA","SA":"ATA","CA":"ATA","ST":"ATA","ATACANTE":"ATA","CENTROAVANTE":"ATA"};
const valid = n => Number.isInteger(n)&&n>=1&&n<=99;
const clamp = n => Math.max(1,Math.min(99,n));
const avg = values => values.reduce((a,b)=>a+b,0)/values.length;
function normalize(position){const key=String(position??"").trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");return ALIASES[key]??key;}
function hash(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function variation(seed,key){return hash(String(seed)+":"+key)%7-3;}
function averages(attributes){return Object.fromEntries(Object.entries(GROUPS).map(([group,keys])=>[group,Math.round(avg(keys.map(key=>attributes[key])))]));}
function overallFromGroups(position,groups){const weights=WEIGHTS[position];return weights?Math.round(Object.entries(weights).reduce((sum,[key,weight])=>sum+groups[key]*weight,0)):null;}
export function validateAttributes(position,attributes){
 if(!attributes||typeof attributes!=="object")return "missing-attributes";
 const code=normalize(position);
 if(code==="GOL")return GK.every(key=>valid(attributes[key]))?null:(GK.map(key=>!valid(attributes[key])?"invalid-"+key:null).find(Boolean)??"invalid-attributes");
 if(!WEIGHTS[code])return "unsupported-position";
 if(OUT.every(key=>valid(attributes[key])))return null;
 const legacy=Object.keys(GROUPS);
 if(legacy.every(key=>valid(attributes[key])))return null;
 for(const key of legacy)if(key in attributes&&!valid(attributes[key]))return "invalid-"+key;
 for(const key of OUT)if(!valid(attributes[key]))return "invalid-"+key;
 return null;
}
export function calculateOverall(position,attributes){
 if(!attributes||typeof attributes!=="object")return null;
 const code=normalize(position);
 if(code==="GOL")return GK.every(key=>valid(attributes[key]))?Math.round(avg(GK.map(key=>attributes[key]))):null;
 if(!WEIGHTS[code])return null;
 if(OUT.every(key=>valid(attributes[key])))return overallFromGroups(code,averages(attributes));
 if(Object.keys(GROUPS).every(key=>valid(attributes[key])))return overallFromGroups(code,attributes);
 return null;
}
function estimateBase(player,position,options){
 if(valid(player.overall))return{value:player.overall,source:"roster-overall"};
 const existing=calculateOverall(position,player.attributes??{});
 if(existing!==null)return{value:existing,source:"existing-attributes"};
 if(valid(options.clubStrength))return{value:clamp(options.clubStrength-5),source:"club-strength-estimate"};
 const age=Number.isFinite(player.age)?player.age:25;
 const category=String(player.squadCategory??"").toLowerCase();
 const baseline=position==="GOL"?59:["ZAG","LE","LD"].includes(position)?59:["VOL","MC","MEI"].includes(position)?60:61;
 return{value:clamp(baseline+(category.includes("sub")||age<=19?-5:age<=22?-2:0)),source:"position-age-estimate"};
}
function makeOutfield(player,position,base){
 const source=player.attributes??{},profile=PROFILE[position]??{},result={};
 for(const [group,keys] of Object.entries(GROUPS)){
  const groupBase=valid(source[group])?source[group]:clamp(base+(profile[group]??0));
  const raw=keys.map(key=>groupBase+variation(player.id??player.name??position,key));
  const center=avg(raw)-groupBase;
  keys.forEach((key,index)=>{result[key]=valid(source[key])?source[key]:Math.round(clamp(raw[index]-center));});
 }
 return result;
}
function makeGoalkeeper(player,base){
 const source=player.attributes??{};
 return Object.fromEntries(GK.map(key=>[key,valid(source[key])?source[key]:Math.round(clamp(base+GK_PROFILE[key]+variation(player.id??player.name??"gk",key)))]));
}
function calibrate(position,attributes,target){
 const keys=position==="GOL"?GK:OUT;
 for(let step=0;step<600;step++){
  const current=calculateOverall(position,attributes);
  if(current===null||current===target)break;
  const direction=target>current?1:-1;
  const currentDistance=Math.abs(target-current);
  let chosen=null,bestDistance=currentDistance;
  // Primeiro escolhe uma alteração que aproxime o overall do alvo.
  for(const key of keys){
   if((direction>0&&attributes[key]>=99)||(direction<0&&attributes[key]<=1))continue;
   const candidate={...attributes,[key]:attributes[key]+direction};
   const distance=Math.abs(target-calculateOverall(position,candidate));
   if(distance<bestDistance){chosen=key;bestDistance=distance;if(distance===0)break;}
  }
  // Se o arredondamento criou um patamar, avança um ponto sem mudar o overall
  // para alcançar o próximo limiar, sem nunca piorar a distância atual.
  if(chosen===null){
   for(const key of keys){
    if((direction>0&&attributes[key]>=99)||(direction<0&&attributes[key]<=1))continue;
    const candidate={...attributes,[key]:attributes[key]+direction};
    if(calculateOverall(position,candidate)===current){chosen=key;break;}
   }
  }
  if(chosen===null)break;
  attributes[chosen]+=direction;
 }
 return attributes;
}
function estimatePotential(overall,age){
 const years=Number.isFinite(age)?age:25;
 const growth=years<=18?18:years<=20?15:years<=22?12:years<=24?9:years<=26?6:years<=29?3:1;
 return Math.round(clamp(overall+growth));
}
export function generatePlayerAttributes(player={},options={}){
 const position=normalize(player.position);
 if(position!=="GOL"&&!WEIGHTS[position])return{ok:false,reason:"unsupported-position",position};
 const base=estimateBase(player,position,options);
 const attributes=position==="GOL"?makeGoalkeeper(player,base.value):makeOutfield(player,position,base.value);
 // Notas granulares fornecidas pelo cadastro são dados explícitos: nunca as alteramos
 // para forçar o overall legado. A calibração fica restrita a perfis gerados/legados.
 const detailedKeys=position==="GOL"?GK:OUT;
 const hasProvidedDetailedRatings=detailedKeys.some(key=>valid(player.attributes?.[key]));
 if(!hasProvidedDetailedRatings)calibrate(position,attributes,base.value);
 const overall=calculateOverall(position,attributes),potentialProvided=valid(player.potential);
 return{ok:true,playerId:player.id??null,position,overall,potential:potentialProvided?player.potential:estimatePotential(overall,player.age),potentialEstimated:!potentialProvided,baseOverallSource:base.source,attributes,attributeGroups:position==="GOL"?null:averages(attributes),ratingModel:"Manager2027-EAFC-inspired-1.0"};
}
export function createPlayerRating(position,attributes,potential=null){
 const overall=calculateOverall(position,attributes);
 if(overall===null)return{error:validateAttributes(position,attributes)??"unsupported-position"};
 if(potential!==null&&!valid(potential))return{error:"invalid-potential"};
 return{position:normalize(position),attributes:{...attributes},overall,potential};
}
export function getAttributeModel(){
 return{scale:{min:1,max:99},outfieldGroups:Object.keys(GROUPS),outfieldAttributes:[...OUT],goalkeeperAttributes:[...GK],positions:[...Object.keys(WEIGHTS),"GOL"],potentialIsSeparate:true,generatedRatingsAreEstimates:true};
}
