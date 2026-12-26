import { goiano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const COMPETITION_ID="goiano-2027",CLUBS=new Map(goiano2027Clubs.map(c=>[c.id,c]));
const GROUPS=Object.freeze({A:["vila-nova","agro","anapolis","rio-verde"],B:["atletico-go","aparecidense","anapolina","goiatuba"],C:["goias","crac","goianesia","jataiense"]});
const ROUNDS=[
 [["anapolina","agro","2027-01-03","17:00","A definir"],["aparecidense","goianesia","2027-01-06","19:00","Aníbal Batista de Toledo"],["goiatuba","rio-verde","2027-01-06","20:00","Divino Garcia Rosa"],["jataiense","vila-nova","2027-01-06","19:00","Arapucão"],["atletico-go","crac","2027-01-06","21:15","Antônio Accioly"],["goias","anapolis","2027-01-07","20:00","Hailé Pinheiro"]],
 [["agro","aparecidense","2027-01-09","18:00","Luiz Benedito"],["goianesia","anapolina","2027-01-09","16:00","Valdeir José de Oliveira"],["rio-verde","atletico-go","2027-01-09","16:00","Mozart Veloso do Carmo"],["vila-nova","goias","2027-01-10","17:00","A definir"],["anapolis","jataiense","2027-01-10","17:00","A definir"],["crac","goiatuba","2027-01-10","16:00","Genervino da Fonseca"]],
 [["aparecidense","vila-nova","2027-01-13","21:15","Aníbal Batista de Toledo"],["anapolina","jataiense","2027-01-13","20:00","A definir"],["goiatuba","goias","2027-01-13","19:00","Divino Garcia Rosa"],["atletico-go","agro","2027-01-14","20:00","Antônio Accioly"],["crac","rio-verde","2027-01-14","20:00","Genervino da Fonseca"],["goianesia","anapolis","2027-01-14","20:00","Valdeir José de Oliveira"]],
 [["vila-nova","anapolina","2027-01-16","16:00","A definir"],["jataiense","aparecidense","2027-01-16","16:00","Arapucão"],["agro","goiatuba","2027-01-17","18:00","Luiz Benedito"],["anapolis","crac","2027-01-17","17:00","Jonas Duarte"],["goias","atletico-go","2027-01-17","17:00","Hailé Pinheiro"],["rio-verde","goianesia","2027-01-17","16:00","Mozart Veloso do Carmo"]],
 [["aparecidense","rio-verde","2027-01-20","20:00","Aníbal Batista de Toledo"],["anapolina","goias","2027-01-20","20:00","A definir"],["goianesia","agro","2027-01-20","20:00","Valdeir José de Oliveira"],["atletico-go","jataiense","2027-01-21","19:00","Antônio Accioly"],["crac","vila-nova","2027-01-21","21:15","Genervino da Fonseca"],["goiatuba","anapolis","2027-01-21","20:00","Divino Garcia Rosa"]],
 [["goias","aparecidense","2027-01-23","16:00","Hailé Pinheiro"],["rio-verde","anapolina","2027-01-23","18:00","Mozart Veloso do Carmo"],["agro","crac","2027-01-24","18:00","Luiz Benedito"],["anapolis","atletico-go","2027-01-24","16:00","A definir"],["jataiense","goiatuba","2027-01-24","16:00","Arapucão"],["vila-nova","goianesia","2027-01-24","18:15","A definir"]],
 [["aparecidense","crac","2027-01-30",null,"Aníbal Batista de Toledo"],["goias","rio-verde","2027-01-30",null,"Hailé Pinheiro"],["anapolina","anapolis","2027-01-30",null,"A definir"],["atletico-go","vila-nova","2027-01-31",null,"Antônio Accioly"],["goiatuba","goianesia","2027-01-31",null,"Divino Garcia Rosa"],["jataiense","agro","2027-01-31",null,"Arapucão"]],
 [["agro","goias","2027-02-06","16:00","Luiz Benedito"],["anapolis","aparecidense","2027-02-06","16:00","A definir"],["crac","anapolina","2027-02-06","16:00","Genervino da Fonseca"],["goianesia","atletico-go","2027-02-06","16:00","Valdeir José de Oliveira"],["rio-verde","jataiense","2027-02-06","16:00","Mozart Veloso do Carmo"],["vila-nova","goiatuba","2027-02-06","16:00","A definir"]]
];
const resultMap=results=>new Map(results.map(r=>[r.matchId,r]));
const hasScore=(map,m)=>{const r=map.get(m.id);return Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));};
const emptyRow=c=>({clubId:c.id,clubName:c.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
function fixture(id,phase,round,home,away,date,year,extra={}){return{id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:extra.dateSource??"official-detailed-table",...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),...(extra.leg?{leg:extra.leg}:{}),...(extra.allowPenalties?{allowPenalties:true}:{})};}
function firstFixtures(year){return ROUNDS.flatMap((games,ri)=>games.map((g,mi)=>{const[home,away,date,time,venue]=g;return fixture("goiano-2027-first-"+String(ri*6+mi+1).padStart(2,"0"),"first",ri+1,home,away,date,year,{time,venue,dateSource:ri===6?"official-date-window":"official-detailed-table"});}));}
function compareRows(a,b){return b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||drawRank(a.clubId)-drawRank(b.clubId);}
function drawRank(id){let hash=2166136261;for(const char of String(id)){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619);}return hash>>>0;}
function standings(matches,map,ids=goiano2027Clubs.map(c=>c.id)){
 const rows=new Map(ids.map(id=>[id,emptyRow(CLUBS.get(id))]));
 for(const m of matches){
  const r=map.get(m.id);if(!hasScore(map,m))continue;
  const h=rows.get(m.home),a=rows.get(m.away);
  if(h){h.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;h.yellowCards+=Number(r.homeYellowCards??0);h.redCards+=Number(r.homeRedCards??0);}
  if(a){a.played++;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;a.yellowCards+=Number(r.awayYellowCards??0);a.redCards+=Number(r.awayRedCards??0);}
  if(r.homeGoals>r.awayGoals){if(h){h.wins++;h.points+=3;}if(a)a.losses++;}
  else if(r.homeGoals<r.awayGoals){if(a){a.wins++;a.points+=3;}if(h)h.losses++;}
  else{if(h){h.draws++;h.points++;}if(a){a.draws++;a.points++;}}
 }
 return [...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst})).sort(compareRows);
}
function pointsFor(m,r,id){const home=m.home===id,gf=home?r.homeGoals:r.awayGoals,ga=home?r.awayGoals:r.homeGoals;return gf>ga?3:gf<ga?0:1;}
function campaignRow(id,matches,map){const row=emptyRow(CLUBS.get(id));for(const m of matches){if(m.home!==id&&m.away!==id)continue;const r=map.get(m.id);if(!hasScore(map,m))continue;const home=m.home===id,gf=home?r.homeGoals:r.awayGoals,ga=home?r.awayGoals:r.homeGoals;row.played++;row.goalsFor+=gf;row.goalsAgainst+=ga;row.yellowCards+=Number(home?r.homeYellowCards??0:r.awayYellowCards??0);row.redCards+=Number(home?r.homeRedCards??0:r.awayRedCards??0);if(gf>ga){row.wins++;row.points+=3;}else if(gf<ga)row.losses++;else{row.draws++;row.points++;}}row.goalDifference=row.goalsFor-row.goalsAgainst;return row;}
function compareCampaign(a,b,matches,map){return compareRows(campaignRow(a,matches,map),campaignRow(b,matches,map));}
function singleWinner(m,map){const r=map.get(m.id);if(!r)return null;if(r.homeGoals>r.awayGoals)return{winner:m.home,loser:m.away};if(r.awayGoals>r.homeGoals)return{winner:m.away,loser:m.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:m.home,loser:m.away}:{winner:m.away,loser:m.home};return null;}
function twoLegWinner(first,second,map){const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;const ids=[first.home,first.away],pts=Object.fromEntries(ids.map(id=>[id,pointsFor(first,a,id)+pointsFor(second,b,id)]));if(pts[ids[0]]!==pts[ids[1]])return pts[ids[0]]>pts[ids[1]]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};const gd=Object.fromEntries(ids.map(id=>[id,0]));for(const[m,r]of[[first,a],[second,b]]){gd[m.home]+=r.homeGoals-r.awayGoals;gd[m.away]+=r.awayGoals-r.homeGoals;}if(gd[ids[0]]!==gd[ids[1]])return gd[ids[0]]>gd[ids[1]]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away}:{winner:second.away,loser:second.home};return null;}
const phaseState=(matches,map,done)=>!matches.length?"pending":matches.every(m=>hasScore(map,m))?(done?"completed":"awaiting-tiebreak"):matches.some(m=>hasScore(map,m))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));
function pairLegs(prefix,phase,round,awayFirst,homeReturn,year,dates){return[fixture(prefix+"-01",phase,round,awayFirst,homeReturn,dates[0],year,{leg:1}),fixture(prefix+"-02",phase,round,homeReturn,awayFirst,dates[1],year,{leg:2,allowPenalties:true})];}
function playoffRow(first,matches,map,id){const base=campaignRow(id,first,map),extra=campaignRow(id,matches,map);return{...base,points:base.points+extra.points,wins:base.wins+extra.wins,goalsFor:base.goalsFor+extra.goalsFor,goalsAgainst:base.goalsAgainst+extra.goalsAgainst,goalDifference:base.goalDifference+extra.goalDifference,redCards:base.redCards+extra.redCards,yellowCards:base.yellowCards+extra.yellowCards};}
function comparePlayoffRows(a,b){return b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||drawRank(a.clubId)-drawRank(b.clubId);}

export function createGoianoSeasonEngine({seasonYear=2027,savedResults=[]}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults(),mapResults=()=>resultMap(getResults());
 function getProgress(){
  const map=mapResults(),table=standings(first,map),firstDone=first.every(m=>hasScore(map,m)),qualified=firstDone?table.slice(0,8).map(r=>r.clubId):[];
  const qf=firstDone?[
   fixture("goiano-2027-qf-1","quarterfinal",9,table[0].clubId,table[7].clubId,"2027-02-10",seasonYear,{allowPenalties:true,dateSource:"manager-generated-window"}),
   fixture("goiano-2027-qf-2","quarterfinal",9,table[1].clubId,table[6].clubId,"2027-02-10",seasonYear,{allowPenalties:true,dateSource:"manager-generated-window"}),
   fixture("goiano-2027-qf-3","quarterfinal",9,table[2].clubId,table[5].clubId,"2027-02-11",seasonYear,{allowPenalties:true,dateSource:"manager-generated-window"}),
   fixture("goiano-2027-qf-4","quarterfinal",9,table[3].clubId,table[4].clubId,"2027-02-11",seasonYear,{allowPenalties:true,dateSource:"manager-generated-window"})
  ]:[];
  const qo=qf.map(m=>singleWinner(m,map)),qfDone=qf.length===4&&qo.every(Boolean),qw=qfDone?qo.map(x=>x.winner):[],ql=qfDone?qo.map(x=>x.loser):[],firstQf=[...first,...qf];
  const ow=qfDone?[...qw].sort((a,b)=>compareCampaign(a,b,firstQf,map)):[],ol=qfDone?[...ql].sort((a,b)=>compareCampaign(a,b,firstQf,map)):[];
  const semis=qfDone?[...pairLegs("goiano-2027-semi-1","semifinal",10,ow[3],ow[0],seasonYear,["2027-02-17","2027-02-21"]),...pairLegs("goiano-2027-semi-2","semifinal",10,ow[2],ow[1],seasonYear,["2027-02-17","2027-02-21"])]:[];
  const sr=semis.length?[twoLegWinner(semis[0],semis[1],map),twoLegWinner(semis[2],semis[3],map)]:[],sd=semis.length===4&&sr.every(Boolean),sw=sd?sr.map(x=>x.winner):[],sl=sd?sr.map(x=>x.loser):[];
  const fo=sd?[...sw].sort((a,b)=>compareCampaign(a,b,[...firstQf,...semis],map)):[],final=sd?pairLegs("goiano-2027-final","final",11,fo[1],fo[0],seasonYear,["2027-02-28","2027-03-07"]):[],fr=final.length===2?twoLegWinner(final[0],final[1],map):null;
  const cs=qfDone?[...pairLegs("goiano-2027-copa-goias-semi-1","copa-goias-semifinal",10,ol[3],ol[0],seasonYear,["2027-02-17","2027-02-21"]),...pairLegs("goiano-2027-copa-goias-semi-2","copa-goias-semifinal",10,ol[2],ol[1],seasonYear,["2027-02-17","2027-02-21"])]:[];
  const csr=cs.length?[twoLegWinner(cs[0],cs[1],map),twoLegWinner(cs[2],cs[3],map)]:[],csd=cs.length===4&&csr.every(Boolean),cw=csd?csr.map(x=>x.winner):[],cl=csd?csr.map(x=>x.loser):[];
  const co=csd?[...cw].sort((a,b)=>compareCampaign(a,b,[...firstQf,...cs],map)):[],cf=csd?pairLegs("goiano-2027-copa-goias-final","copa-goias-final",11,co[1],co[0],seasonYear,["2027-02-28","2027-03-07"]):[],cfr=cf.length===2?twoLegWinner(cf[0],cf[1],map):null;
  let rm=[],rd=false,relegated=[],rs="awaiting-first-phase",rp=null;
  if(firstDone){
   const t=table[9],e=table[10],tw=table[11],gap=Math.abs(t.points-e.points),winsGap=Math.abs(t.wins-e.wins);
   if(gap>6||winsGap>2){rd=true;relegated=[e.clubId,tw.clubId];rs="11th-relegated-directly-over-points-and-wins";}
   else{
    const ida=fixture("goiano-2027-relegation-01","relegation",10,e.clubId,t.clubId,"2027-02-14",seasonYear,{dateSource:"manager-generated-window"});
    rm=[ida];const ir=map.get(ida.id);
    if(!ir){rs="first-leg-pending";rp={tenth:t.clubId,eleventh:e.clubId,initialPointsGap:gap,initialWinsGap:winsGap};}
    else{
     const ta=playoffRow(first,[ida],map,t.clubId),ea=playoffRow(first,[ida],map,e.clubId);
     const after=Math.abs(ta.points-ea.points),winsAfter=Math.abs(ta.wins-ea.wins);
     if(after>3||winsAfter>1){
      rd=true;const winner=comparePlayoffRows(ta,ea)<0?t.clubId:e.clubId,loser=winner===t.clubId?e.clubId:t.clubId;
      relegated=[loser,tw.clubId];rs="return-leg-cancelled-over-points-and-wins";
     }else{
      const volta=fixture("goiano-2027-relegation-02","relegation",11,t.clubId,e.clubId,"2027-02-21",seasonYear,{dateSource:"manager-generated-window"});
      rm.push(volta);
      if(map.has(volta.id)){
       const tf=playoffRow(first,[ida,volta],map,t.clubId),ef=playoffRow(first,[ida,volta],map,e.clubId);
       const winner=comparePlayoffRows(tf,ef)<0?t.clubId:e.clubId,loser=winner===t.clubId?e.clubId:t.clubId;
       rd=true;relegated=[loser,tw.clubId];rs="completed";
      }else rs="return-leg-pending";
      rp={tenth:t.clubId,eleventh:e.clubId,initialPointsGap:gap,initialWinsGap:winsGap,pointsGapAfterFirstLeg:after,winsGapAfterFirstLeg:winsAfter};
     }
    }
   }
  }
  const t34=sd?[...sl].sort((a,b)=>compareCampaign(a,b,[...firstQf,...semis],map)):[],c78=csd?[...cl].sort((a,b)=>compareCampaign(a,b,[...firstQf,...cs],map)):[];
  const bottom=firstDone?table.slice(8).map(r=>r.clubId):[];
  if(rd&&rp){const loser=relegated.find(id=>id!==bottom[3]),survivor=rp.tenth===loser?rp.eleventh:rp.tenth;bottom[1]=survivor;bottom[2]=loser;}
  const ranking=fr&&cfr&&rd?[fr.winner,fr.loser,...t34,cfr.winner,cfr.loser,...c78,...bottom]:null;
  const interiorChampion=ranking?.find(id=>CLUBS.get(id)?.city!=="Goiânia")??null;
  const phases=[
   {id:"first",name:"1ª fase — grupos cruzados e classificação geral",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"Três grupos de quatro; cada clube enfrenta os oito adversários dos outros dois grupos. Os oito melhores da tabela geral avançam."},
   {id:"quarterfinal",name:"Quartas de final — jogo único",state:phaseState(qf,map,qfDone),matches:withResults(qf,map),note:"1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º. Mando do melhor classificado; empate decidido nos pênaltis."},
   {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map,sd),matches:withResults(semis,map),note:"Os quatro vencedores das quartas são ordenados pela campanha acumulada; o melhor decide a volta em casa."},
   {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(fr)),matches:withResults(final,map),note:"Decisão em dois jogos, com mando da volta para o clube de melhor campanha acumulada. Datas previstas pela FGF: 28/02 e 07/03/2027."},
   {id:"copa-goias-semifinal",name:"Copa Goiás — semifinais do Troféu Maguito Vilela",state:phaseState(cs,map,csd),matches:withResults(cs,map),note:"Os quatro eliminados nas quartas disputam a Copa Goiás em ida e volta para definir as posições do 5º ao 8º."},
   {id:"copa-goias-final",name:"Copa Goiás — final do Troféu Maguito Vilela",state:phaseState(cf,map,Boolean(cfr)),matches:withResults(cf,map),note:"Final em ida e volta; vencedor termina em 5º lugar. Datas geradas até publicação do calendário detalhado."},
   {id:"relegation",name:"Playoff de permanência",state:rd?"completed":phaseState(rm,map,false),matches:withResults(rm,map),note:"12º é rebaixado diretamente. 10º x 11º jogam se a diferença inicial for de até seis pontos ou duas vitórias; a volta só ocorre se, após a ida, a diferença acumulada for de até três pontos ou uma vitória."}
  ];
  return{phases,firstPhaseComplete:firstDone,qualified,relegated,champion:fr?.winner??null,runnerUp:fr?.loser??null,thirdPlace:t34[0]??null,fourthPlace:t34[1]??null,copaGoiasChampion:cfr?.winner??null,copaGoiasRunnerUp:cfr?.loser??null,competitionComplete:Boolean(fr&&cfr&&rd),finalRanking:ranking,interiorChampion,firstPhaseStandings:table,groupStandings:Object.fromEntries(Object.entries(GROUPS).map(([id,ids])=>[id,standings(first,map,ids)])),relegationStatus:rs,relegationPlayoff:rp,finalRankingTable:ranking?.map((clubId,index)=>({clubId,position:index+1}))??null};
 }
 const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
 function recordMatchResult(matchId,input){
  const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return{ok:false,reason:"match-not-available"};const map=mapResults();
  if(map.has(matchId)){const dependent=match.phase==="first"?["quarterfinal","semifinal","final","copa-goias-semifinal","copa-goias-final","relegation"]:match.phase==="quarterfinal"?["semifinal","final","copa-goias-semifinal","copa-goias-final"]:match.phase==="semifinal"?["final"]:match.phase==="copa-goias-semifinal"?["copa-goias-final"]:match.phase==="relegation"?["relegation"]:[];if(getAvailableMatches().some(m=>m.id!==matchId&&dependent.includes(m.phase)&&map.has(m.id)))return{ok:false,reason:"dependent-results-exist"};}
  const pens=input?.homePenalties!==undefined&&input?.homePenalties!==null&&input?.awayPenalties!==undefined&&input?.awayPenalties!==null;
  if(match.phase==="quarterfinal"){if(input.homeGoals===input.awayGoals&&!pens)return{ok:false,reason:"draw-requires-penalties"};if(input.homeGoals!==input.awayGoals&&pens)return{ok:false,reason:"penalties-not-required"};}
  else if(["semifinal","final","copa-goias-semifinal","copa-goias-final"].includes(match.phase)){if(match.leg===1&&pens)return{ok:false,reason:"penalties-only-in-return-leg"};if(match.leg===2){const firstLeg=map.get(match.id.replace(/-02$/,"-01"));if(!firstLeg)return{ok:false,reason:"first-leg-not-played"};const firstMatch=getAvailableMatches().find(m=>m.id===match.id.replace(/-02$/,"-01")),ids=[firstMatch.home,firstMatch.away],pts=ids.map(id=>pointsFor(firstMatch,firstLeg,id)+pointsFor(match,input,id)),gd=ids.map(id=>(firstMatch.home===id?firstLeg.homeGoals-firstLeg.awayGoals:firstLeg.awayGoals-firstLeg.homeGoals)+(match.home===id?input.homeGoals-input.awayGoals:input.awayGoals-input.homeGoals)),tied=pts[0]===pts[1]&&gd[0]===gd[1];if(tied&&!pens)return{ok:false,reason:"aggregate-tie-requires-penalties"};if(!tied&&pens)return{ok:false,reason:"penalties-not-required"};}}
  else if(pens)return{ok:false,reason:"penalties-not-allowed"};
  return engine.record(match,input);
 }
 return Object.freeze({
  getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
  getGroups:()=>Object.entries(GROUPS).map(([id,clubIds])=>({id,name:"Grupo "+id,clubIds})),
  getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
  getStatistics:()=>({matches:66,firstPhaseMatches:48,quarterFinalMatches:4,semiFinalMatches:4,finalMatches:2,copaGoiasMatches:6,relegationMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,66-getResults().length),clubs:12}),
  getRules:()=>({firstPhase:{type:"three-cross-groups-single-round-robin",groups:GROUPS,clubs:12,rounds:8,matches:48,matchesPerClub:8,qualifiers:8},quarterFinal:{type:"single-match",pairings:["1º x 8º","2º x 7º","3º x 6º","4º x 5º"],higherSeedHome:true,tie:"penalties"},semiFinal:{type:"two-legs",campaignPhases:["first","quarterfinal"],tiebreakers:["points","aggregateGoalDifference","penalties"]},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"]},copaGoias:{type:"two-legs-semifinals-and-final",participants:"four-quarterfinal-losers",trophyName:"Troféu Maguito Vilela",prizeMoney:100000},relegation:{direct:1,playoff:"10º x 11º if points gap <= 6 AND wins gap <= 2; return only if cumulative points gap <= 3 AND wins gap <= 1"},interiorChampion:"first club from outside Goiânia in final ranking",tiebreakers:["wins","goalDifference","goalsFor","redCards","yellowCards","draw"]}),
  getNationalPlaces:()=>({status:"awaiting-cbf-technical-criteria",places:{},note:"O REC 2027, art. 25, determina que as vagas goianas para Série D, Copa do Brasil e Copa Verde de 2028 sigam os critérios técnicos dos regulamentos da CBF."}),
  getCoverage:()=>"FGF — grupos e fórmula definidos em 12/11/2026; tabela oficial publicada em 19/11/2026 e tabela detalhada da primeira fase em 18/12/2026. Vila Nova garantiu acesso à Série A de 2027 em 27/11/2026, portanto o Goianão usa quartas em jogo único. O REC específico de 2027 foi publicado em 19/11/2026 e rege os formatos, critérios de desempate, Copa Goiás, playoff de permanência e Campeão do Interior. As vagas nacionais de 2028 seguem os critérios técnicos da CBF."
 });
}
