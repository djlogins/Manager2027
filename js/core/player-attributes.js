// Modelo próprio de atributos do Manager2027 (escala 1–99).
const OUTFIELD = ["pace","shooting","passing","dribbling","defending","physical"];
const WEIGHTS = {
 ZAG:{pace:.08,shooting:.02,passing:.12,dribbling:.06,defending:.42,physical:.30},
 LE:{pace:.18,shooting:.07,passing:.18,dribbling:.16,defending:.25,physical:.16},
 LD:{pace:.18,shooting:.07,passing:.18,dribbling:.16,defending:.25,physical:.16},
 VOL:{pace:.10,shooting:.06,passing:.20,dribbling:.12,defending:.30,physical:.22},
 MC:{pace:.11,shooting:.12,passing:.24,dribbling:.20,defending:.18,physical:.15},
 MEI:{pace:.12,shooting:.18,passing:.24,dribbling:.28,defending:.05,physical:.13},
 PE:{pace:.22,shooting:.20,passing:.14,dribbling:.28,defending:.03,physical:.13},
 PD:{pace:.22,shooting:.20,passing:.14,dribbling:.28,defending:.03,physical:.13},
 ATA:{pace:.16,shooting:.38,passing:.10,dribbling:.20,defending:.02,physical:.19}
};
const GK = ["diving","handling","kicking","reflexes","speed","positioning"];
function validScore(value){return Number.isInteger(value)&&value>=1&&value<=99;}
function validateAttributes(position,attributes){
 if(!attributes||typeof attributes!=="object")return "missing-attributes";
 const keys=position==="GOL"?GK:OUTFIELD;
 for(const key of keys)if(!validScore(attributes[key]))return "invalid-"+key;
 return null;
}
function calculateOverall(position,attributes){
 const error=validateAttributes(position,attributes);if(error)return null;
 if(position==="GOL")return Math.round(GK.reduce((sum,key)=>sum+attributes[key],0)/GK.length);
 const weights=WEIGHTS[position];if(!weights)return null;
 return Math.round(Object.entries(weights).reduce((sum,[key,weight])=>sum+attributes[key]*weight,0));
}
export function createPlayerRating(position,attributes,potential=null){
 const overall=calculateOverall(position,attributes);
 if(overall===null)return {error:validateAttributes(position,attributes)??"unsupported-position"};
 if(potential!==null&&!validScore(potential))return {error:"invalid-potential"};
 return {position,attributes:{...attributes},overall,potential};
}
export function getAttributeModel(){return {scale:{min:1,max:99},outfieldAttributes:[...OUTFIELD],goalkeeperAttributes:[...GK],positions:Object.keys(WEIGHTS),potentialIsSeparate:true};}
export {calculateOverall,validateAttributes};
