const ROLE_RULES={goalkeeper:/^(GOL|GK|GOLEIRO)$/i,defender:/(ZAG|LAT|LD|LE|DEF)/i,midfielder:/(VOL|MEI|MC|ME|MD|MID)/i,forward:/(ATA|ATAC|CA|SA|PE|PD|ST)/i};
const FORMATION=[{role:"goalkeeper",x:180,y:472},{role:"defender",x:65,y:382},{role:"defender",x:145,y:395},{role:"defender",x:215,y:395},{role:"defender",x:295,y:382},{role:"midfielder",x:95,y:285},{role:"midfielder",x:180,y:300},{role:"midfielder",x:265,y:285},{role:"forward",x:75,y:170},{role:"forward",x:180,y:155},{role:"forward",x:285,y:170}];
function roleOf(p){const pos=String(p?.position??"").toUpperCase();return Object.entries(ROLE_RULES).find(([,re])=>re.test(pos))?.[0]??"other";}
function rate(p){const n=Number(p?.overall??p?.rating??0);return Number.isFinite(n)?n:0;}
function shirt(p){const n=Number(p?.shirtNumber);return Number.isInteger(n)&&n>0?n:"—";}
export function selectStartingLineup(players=[]){
 const pool=(Array.isArray(players)?players:[]).filter(p=>p&&p.selectable!==false&&p.selectionStatus!=="unavailable").sort((a,b)=>rate(b)-rate(a)||String(a.id).localeCompare(String(b.id)));
 const assigned=new Map(),used=new Set();
 for(const [role,count] of [["goalkeeper",1],["defender",4],["midfielder",3],["forward",3]]){
  const slots=FORMATION.map((slot,index)=>({slot,index})).filter(item=>item.slot.role===role);
  const picks=pool.filter(p=>roleOf(p)===role&&!used.has(p.id)).slice(0,count);
  picks.forEach((player,index)=>{assigned.set(slots[index].index,player);used.add(player.id);});
 }
 const freeSlots=FORMATION.map((slot,index)=>index).filter(index=>!assigned.has(index));
 const reserves=pool.filter(p=>!used.has(p.id));
 reserves.slice(0,freeSlots.length).forEach((player,index)=>assigned.set(freeSlots[index],player));
 return FORMATION.flatMap((slot,index)=>{const p=assigned.get(index);return p?[{id:p.id,name:p.name??p.fullName??"Jogador",position:p.position??"—",shirtNumber:shirt(p),overall:rate(p)||null,role:roleOf(p),...slot}]:[];});
}
export function createMatchLineups(homePlayers=[],awayPlayers=[]){return {home:selectStartingLineup(homePlayers),away:selectStartingLineup(awayPlayers).map(p=>({...p,y:520-p.y})),formation:"4-3-3"};}
