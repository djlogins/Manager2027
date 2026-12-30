import { createMatchEngine } from "./match-engine.js";
const L="paraguay-primera-2027",C="copa-paraguay-2027";
const H=["cerro-porteno","olimpia-paraguay","libertad-paraguay","guarani-paraguay","nacional-paraguay","sportivo-luqueno","sportivo-ameliano","sportivo-trinidense","recoleta-paraguay","sportivo-2-de-mayo","rubi-nu","san-lorenzo-paraguay"],I=["3-de-noviembre","12-de-junio","benjamin-aceval","deportivo-capiata","deportivo-santani","encarnacion-fc","fernando-de-la-mora","general-caballero-jlm","guairena","independiente-cg","paraguari-ac","resistencia-paraguay","sol-de-america","sportivo-carapegua","tacuary","atletico-tembetary"],B=["1-de-marzo-fdm","3-de-febrero-rb","12-de-octubre-itaugua","12-de-octubre-sd","24-de-setiembre","29-de-setiembre","atlantida-sc","atletico-colegiales","cristobal-colon-jas","martin-ledesma","olimpia-ita","presidente-hayes","river-plate-paraguay","silvio-pettirossi","sport-colombia","sportivo-iteno","sportivo-limpeno"],D=["atletico-juventud","capitan-figari","deportivo-pinoza","fulgencio-yegros","general-caballero-cg","general-caballero-zc","general-diaz","deportivo-humaita","oriental-fc","pilcomayo-fc","sport-colonial","valois-rivarola"],U=["deportivo-nepytyvo","4-de-mayo-sp","teniente-farina","3-de-mayo-guaira","deportivo-yhu","14-de-mayo-caazapa","atletico-campo-florido","15-de-agosto-misiones","atletico-guarani-paraguari","deportivo-santa-monica","juventud-ypanense","sportivo-oliveno","deportivo-obrero","general-caballero-canindeyu","10-de-julio","atletico-naciones-unidas","general-caballero-alto-paraguay"],ALL=[...H,...I,...B,...D,...U];
const ok=n=>Number.isInteger(n)&&n>=0,iso=(y,m,d)=>new Date(Date.UTC(y,m,d)).toISOString().slice(0,10);
function pairs(ids){let a=[...ids],out=[];for(let r=0;r<a.length-1;r++){for(let i=0;i<a.length/2;i++){let h=a[i],v=a[a.length-1-i];if((r+i)%2)[h,v]=[v,h];out.push([h,v]);}a.splice(1,0,a.pop());}return out;}
function drawOrder(id){let h=2166136261;for(const ch of String(id)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rank(ids,teams,matches,rs){
 const rows=new Map(ids.map(id=>[id,{clubId:id,clubName:teams.find(t=>t.id===id)?.name??id,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0}]));
 for(const m of matches){const r=rs.get(m.id);if(!r)continue;const h=rows.get(m.home),a=rows.get(m.away);if(!h||!a)continue;h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
 const values=[...rows.values()].map(x=>({...x,goalDifference:x.goalsFor-x.goalsAgainst})).sort((a,b)=>b.points-a.points);
 const result=[];
 for(let i=0;i<values.length;){
  let j=i+1;while(j<values.length&&values[j].points===values[i].points)j++;
  const group=values.slice(i,j),members=new Set(group.map(x=>x.clubId));
  const direct=new Map(group.map(x=>[x.clubId,{points:0,goalDifference:0}]));
  for(const m of matches){if(!members.has(m.home)||!members.has(m.away))continue;const r=rs.get(m.id);if(!r)continue;const h=direct.get(m.home),a=direct.get(m.away);h.goalDifference+=r.homeGoals-r.awayGoals;a.goalDifference+=r.awayGoals-r.homeGoals;if(r.homeGoals>r.awayGoals)h.points+=3;else if(r.homeGoals<r.awayGoals)a.points+=3;else{h.points++;a.points++;}}
  group.sort((a,b)=>direct.get(b.clubId).points-direct.get(a.clubId).points||direct.get(b.clubId).goalDifference-direct.get(a.clubId).goalDifference||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||drawOrder(a.clubId)-drawOrder(b.clubId));
  result.push(...group);i=j;
 }
 return result;
}
export function createParaguayLeagueEngine({seasonYear=2027,teams=[],savedResults=[]}={}){if(teams.length!==12)throw new TypeError("Copa de Primera exige 12 clubes.");let me=createMatchEngine(savedResults),rs=()=>new Map(me.getResults().map(x=>[x.matchId,x])),ids=teams.map(x=>x.id),fx=[];for(const [phase,month,day] of [["apertura",0,29],["clausura",6,16]])for(let leg=0;leg<2;leg++)for(let r=0;r<11;r++){const ps=pairs(ids).slice(r*6,r*6+6);ps.forEach(([a,b],i)=>{let h=leg?b:a,v=leg?a:b;fx.push({id:`${L}-${seasonYear}-${phase}-r${leg*11+r+1}-${i+1}`,competitionId:L,seasonYear,phase,round:leg*11+r+1,home:h,away:v,homeName:teams.find(t=>t.id===h)?.name,awayName:teams.find(t=>t.id===v)?.name,date:iso(seasonYear,month,day+Math.round((leg*11+r)*6.75)),dateSource:"APF 2027 season window; pairings generated",status:"scheduled"});});}const st=p=>rank(ids,teams,fx.filter(x=>!p||x.phase===p),rs());function prog(){let r=rs(),a=fx.filter(x=>x.phase==="apertura"),c=fx.filter(x=>x.phase==="clausura"),aa=a.every(x=>r.has(x.id))?st("apertura")[0]?.clubId:null,cc=c.every(x=>r.has(x.id))?st("clausura")[0]?.clubId:null,done=fx.every(x=>r.has(x.id));return{competitionId:L,seasonYear,totalMatches:264,matchesPlayed:r.size,competitionComplete:done,champion:done?st()[0]?.clubId:null,finalRanking:done?st().map(x=>x.clubId):null,annualStandings:st(),aperturaChampion:aa,clausuraChampion:cc,phases:["apertura","clausura"].map(p=>({id:p,name:p==="apertura"?"Apertura":"Clausura",matches:fx.filter(x=>x.phase===p),state:fx.filter(x=>x.phase===p).every(x=>r.has(x.id))?"completed":fx.some(x=>x.phase===p&&r.has(x.id))?"in-progress":"scheduled"}))};}return Object.freeze({getFixtures:()=>fx,getAvailableMatches:()=>fx.map(x=>({...x,...(rs().has(x.id)?{...rs().get(x.id),status:"played"}:{})})),recordMatchResult:(id,v)=>{let m=fx.find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};if(!ok(v?.homeGoals)||!ok(v?.awayGoals))return{ok:false,reason:"invalid-score"};return me.record(m,v);},getResults:()=>me.getResults(),getProgress:prog,getGroups:()=>[{id:"apertura",name:"Apertura",clubIds:ids},{id:"clausura",name:"Clausura",clubIds:ids}],getStandings:p=>st(p==="apertura"||p==="clausura"?p:null),getTopScorers:()=>[],getStatistics:()=>({totalMatches:264,matchesPlayed:me.getResults().length}),getRules:()=>({participants:12,apertura:"22 rodadas, ida e volta, 132 jogos.",clausura:"22 rodadas, ida e volta, 132 jogos.",annualTable:"Soma dos pontos do Apertura e Clausura.",relegation:"Dois últimos por promedio trienal; não calculado sem histórico anterior."}),getNationalPlaces:()=>{let p=prog();if(!p.competitionComplete)return{status:"awaiting-season-completion",places:{}};let winners=[...new Set([p.aperturaChampion,p.clausuraChampion].filter(Boolean))],rest=p.finalRanking.filter(x=>!winners.includes(x)),doubleChampion=winners.length===1,groupStage=doubleChampion?[winners[0],rest[0]]:winners,phase2=doubleChampion?rest[1]:rest[0],phase1Fallback=doubleChampion?rest[2]:rest[1],saCandidates=rest.slice(doubleChampion?2:1,(doubleChampion?2:1)+5);return{status:"awaiting-copa-paraguay-allocation",places:{copaLibertadores2028:{clubs:[...groupStage,phase2],groupStage,phase2:[phase2],phase1Fallback:[phase1Fallback],required:4,status:"provisional",source:"Dois campeões em grupos; se houver bicampeão, melhor não campeão também vai aos grupos. Melhor não campeão restante vai à fase 2. A fase 1 é preenchida pela Copa Paraguay, com fallback da tabela acumulada."},copaSulAmericana2028:{clubs:saCandidates,required:4,status:"provisional",source:"Candidatos seguintes da tabela acumulada; a alocação final exclui quem entrar na Libertadores pela Copa Paraguay."}}};},getCoverage:()=>"Janela oficial APF 2027: Apertura 29/01–27/06; Clausura 16/07–05/12. Rodadas geradas dentro dessas janelas; datas individuais ainda não importadas."});}
export function getParaguayContinentalPlaces({leagueProgress,cupProgress,teams=[]}={}){
 if(!leagueProgress?.competitionComplete||!cupProgress?.competitionComplete)return{status:"awaiting-completion",places:{}};
 const winners=[...new Set([leagueProgress.aperturaChampion,leagueProgress.clausuraChampion].filter(Boolean))];
 const nonChamp=(leagueProgress.finalRanking??[]).filter(id=>!winners.includes(id));
 if(!winners.length||nonChamp.length<6||!(cupProgress.finalRanking?.length>=3))return{status:"insufficient-qualification-data",places:{}};
 const doubleChampion=winners.length===1;
 const groupStage=doubleChampion?[winners[0],nonChamp[0]]:winners.slice(0,2);
 const phase2=doubleChampion?nonChamp[1]:nonChamp[0];
 const fallback=doubleChampion?nonChamp[2]:nonChamp[1];
 const saStart=doubleChampion?2:1;
 const saBase=nonChamp.slice(saStart);
 const leagueQualified=new Set([...groupStage,phase2,...saBase.slice(0,4)]);
 const isTopFlight=id=>teams.some(team=>team.id===id&&(team.competitionIds??[]).includes(L));
 const cupCandidates=cupProgress.finalRanking.slice(0,3);
 const cupSlot=cupCandidates.find((id,index)=>!leagueQualified.has(id)&&(index===0||isTopFlight(id)))??null;
 const phase1=cupSlot??fallback;
 const sudamericana=saBase.filter(id=>id!==phase1).slice(0,4);
 return{status:"completed",places:{
  copaLibertadores2028:{groupStage,phase2:[phase2],phase1:[phase1],clubs:[...groupStage,phase2,phase1],required:4,status:"allocated",source:"Campeões de Apertura/Clausura e tabela acumulada, com vaga Paraguay 4 da Copa Paraguay; vice e terceiro só são elegíveis ao repasse se disputarem a Primera División 2027."},
  copaSulAmericana2028:{clubs:sudamericana,required:4,status:"allocated",source:"Quatro clubes seguintes da tabela acumulada após a alocação final da Libertadores."}
 },copaParaguaySlot:{clubId:cupSlot,usedBy:cupSlot?"Copa Paraguay":"tabela acumulada",candidateOrder:cupCandidates,fallbackUsed:!cupSlot,redistributionRule:"Se o campeão da Copa já estiver classificado à Libertadores ou Sul-Americana, a vaga passa ao vice elegível; se necessário, ao terceiro elegível. Se nenhum puder usá-la, a vaga retorna à tabela acumulada da Primera División."}};
}

export function createParaguayCupEngine({seasonYear=2027,teams=[],savedResults=[]}={}){
 if(teams.length!==74||new Set(teams.map(t=>t.id)).size!==74||ALL.some(id=>!teams.some(t=>t.id===id)))throw new TypeError("Copa Paraguay exige 74 clubes da base 2026.");
 const me=createMatchEngine(savedResults),rs=()=>new Map(me.getResults().map(x=>[x.matchId,x]));
 const triUFI=U.slice(0,3),BC=[...B,...D],triBC=BC.slice(0,3);
 const clubName=id=>teams.find(t=>t.id===id)?.name??id;
 const makeMatches=(ids,phase,tag,round,month,day)=>pairs(ids).slice(0,ids.length/2).map(([home,away],i)=>({id:`${C}-${seasonYear}-${tag}-${i+1}`,competitionId:C,seasonYear,round,phase,home,away,homeName:clubName(home),awayName:clubName(away),date:iso(seasonYear,month,day+i),allowPenalties:true,status:"scheduled"}));
 const triPairs=(ids,tag)=>[[ids[0],ids[1]],[ids[1],ids[2]],[ids[2],ids[0]]].map(([home,away],i)=>({id:`${C}-${seasonYear}-${tag}-${i+1}`,competitionId:C,seasonYear,round:1,phase:"fase-1-triangular",home,away,homeName:clubName(home),awayName:clubName(away),date:iso(seasonYear,4,12+i*3),allowPenalties:false,status:"scheduled"}));
 const initial=[
  ...makeMatches(U.slice(3),"fase-1","ufi",1,4,12),
  ...makeMatches(BC.slice(3),"fase-1","bc",1,4,12),
  ...triPairs(triUFI,"tri-ufi"),
  ...triPairs(triBC,"tri-bc")
 ];
 function winner(m,r){let x=r.get(m.id);if(!x)return null;if(x.homeGoals!==x.awayGoals)return x.homeGoals>x.awayGoals?m.home:m.away;if(Number.isInteger(x.homePenalties)&&Number.isInteger(x.awayPenalties)&&x.homePenalties!==x.awayPenalties)return x.homePenalties>x.awayPenalties?m.home:m.away;return null;}
 function triangleTop(ids,r){const matches=initial.filter(m=>ids.includes(m.home)&&ids.includes(m.away));if(!matches.every(m=>r.has(m.id)))return[];return rank(ids,teams,matches,r).slice(0,2).map(x=>x.clubId);}
 function build(){
  const r=rs(),out=[...initial];
  if(!initial.every(m=>r.has(m.id)))return out;
  const directWinners=initial.filter(m=>m.phase==="fase-1").map(m=>winner(m,r));
  let advancing=[...directWinners,...triangleTop(triUFI,r),...triangleTop(triBC,r)];
  if(advancing.length!==24||advancing.some(x=>!x))return out;
  const stages=[
   {name:"fase-2",entrants:I,month:6,day:2},
   {name:"fase-3",entrants:H,month:7,day:1},
   {name:"oitavas",entrants:[],month:8,day:1},
   {name:"quartas",entrants:[],month:9,day:1},
   {name:"semifinais",entrants:[],month:9,day:15}
  ];
  for(let n=0;n<stages.length;n++){
   const cfg=stages[n];if(cfg.entrants.length)advancing.push(...cfg.entrants);
   if(advancing.length%2)return out;
   const matches=makeMatches(advancing,cfg.name,cfg.name,n+2,cfg.month,cfg.day);
   out.push(...matches);
   if(!matches.every(m=>winner(m,r)))return out;
   advancing=matches.map(m=>winner(m,r));
  }
  const semis=out.filter(m=>m.phase==="semifinais");
  if(semis.length===2&&semis.every(m=>winner(m,r))){
   const winners=semis.map(m=>winner(m,r));
   const losers=semis.map(m=>winner(m,r)===m.home?m.away:m.home);
   out.push(
    {id:`${C}-${seasonYear}-final-1`,competitionId:C,seasonYear,round:7,phase:"final",home:winners[0],away:winners[1],homeName:clubName(winners[0]),awayName:clubName(winners[1]),date:iso(seasonYear,10,28),allowPenalties:true,status:"scheduled"},
    {id:`${C}-${seasonYear}-terceiro-lugar-1`,competitionId:C,seasonYear,round:7,phase:"terceiro-lugar",home:losers[0],away:losers[1],homeName:clubName(losers[0]),awayName:clubName(losers[1]),date:iso(seasonYear,10,28),allowPenalties:true,status:"scheduled"}
   );
  }
  return out;
 }
 const all=()=>build().map(m=>({...m,...(rs().has(m.id)?{...rs().get(m.id),status:"played"}:{})}));
 function progress(){
  const ms=all(),r=rs(),final=ms.find(m=>m.phase==="final"),third=ms.find(m=>m.phase==="terceiro-lugar");
  const champion=final?winner(final,r):null,runnerUp=final&&champion?(champion===final.home?final.away:final.home):null;
  const thirdPlace=third?winner(third,r):null;
  const names=["fase-1","fase-2","fase-3","oitavas","quartas","semifinais","final","terceiro-lugar"];
  return{competitionId:C,seasonYear,totalMatches:78,matchesPlayed:r.size,competitionComplete:Boolean(champion&&thirdPlace),champion,phases:names.map(name=>{const matches=ms.filter(m=>m.phase===name||name==="fase-1"&&m.phase==="fase-1-triangular");return{id:name,name,matches,state:matches.length?(matches.every(m=>r.has(m.id))?"completed":matches.some(m=>r.has(m.id))?"in-progress":"scheduled"):"pending"};}),finalRanking:champion&&runnerUp&&thirdPlace?[champion,runnerUp,thirdPlace,(third.home===thirdPlace?third.away:third.home)]:null};
 }
 return Object.freeze({
  getFixtures:()=>initial,
  getAvailableMatches:all,
  recordMatchResult:(id,v)=>{const m=all().find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};if(!ok(v?.homeGoals)||!ok(v?.awayGoals))return{ok:false,reason:"invalid-score"};if(m.allowPenalties&&v.homeGoals===v.awayGoals&&(!Number.isInteger(v.homePenalties)||!Number.isInteger(v.awayPenalties)||v.homePenalties===v.awayPenalties))return{ok:false,reason:"draw-requires-penalties"};if(!m.allowPenalties&&v.homeGoals===v.awayGoals)return{ok:false,reason:"draw-not-allowed-in-triangular"};return me.record(m,v);},
  getResults:()=>me.getResults(),getProgress:progress,getGroups:()=>[{id:"copa",name:"Copa Paraguay",clubIds:ALL}],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:78,matchesPlayed:me.getResults().length}),
  getRules:()=>({participants:74,baseSeason:2026,phases:"Fase 1: 17 UFI em 7 chaves diretas e 1 triangular; 17 Primera B + 12 Primera C em 13 chaves diretas e 1 triangular; 24 avançam. Fase 2: entram 16 da Intermedia (40 clubes, 20 classificados). Fase 3: entram 12 da División de Honor (32 clubes, 16 classificados). Oitavas, quartas, semifinais, final e disputa do terceiro lugar.",tiebreaker:"Confrontos eliminatórios em jogo único, empate decidido nos pênaltis; triangulares por pontos e critérios gerais APF.",continentalPlace:"Campeão recebe Paraguay 4 na fase 1 da Libertadores 2028."}),
  getNationalPlaces:()=>{const p=progress(),candidates=(p.finalRanking??[]).slice(0,3).map((clubId,index)=>({clubId,priority:index+1,eligible:index===0||teams.some(team=>team.id===clubId&&(team.competitionIds??[]).includes(L))}));return{status:p.competitionComplete?"awaiting-league-allocation":"awaiting-completion",places:{copaLibertadores2028:{clubs:p.champion?[p.champion]:[],candidates,required:1,status:p.competitionComplete?"candidate":"pending",source:"Campeão da Copa Paraguay 2027 — vaga Paraguay 4 na fase 1 da Libertadores 2028; se já classificado, a vaga é repassada ao vice ou terceiro elegível."}}};},
  getCoverage:()=>"74 participantes da edição APF 2026 usados como base para 2027. Fase 1: classificatórias separadas para UFI e para Primera B + Primera C; entram Intermedia na Fase 2 e División de Honor na Fase 3. Chaveamento gerado pelo jogo, não apresentado como sorteio oficial."
 });
}
