import { tocantinense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";
const ID="tocantinense-2027", CLUBS=new Map(tocantinense2027Clubs.map(c=>[c.id,c]));
// Tabela da primeira fase divulgada pela FTF; horários de 16h no horário local.
const RAW=[
["araguaina-to","gurupi","2027-01-16","Mirandão","Araguaína"],
["bela-vista-to","guarai-to","2027-01-16","Jorge Filho","Angico"],
["capital-to","batalhao-to","2027-01-16","Domingos Santos","Palmas"],
["tocantinopolis","uniao-to","2027-01-16","Ribeirão","Tocantinópolis"],
["batalhao-to","araguaina-to","2027-01-23","Domingos Santos","Palmas"],
["guarai-to","tocantinopolis","2027-01-23","Delfinão","Guaraí"],
["gurupi","bela-vista-to","2027-01-23","Resendão","Gurupi"],
["uniao-to","capital-to","2027-01-23","Mirandão","Araguaína"],
["capital-to","araguaina-to","2027-01-30","Domingos Santos","Palmas"],
["gurupi","guarai-to","2027-01-30","Resendão","Gurupi"],
["tocantinopolis","bela-vista-to","2027-01-30","Ribeirão","Tocantinópolis"],
["uniao-to","batalhao-to","2027-01-30","Mirandão","Araguaína"],
["batalhao-to","guarai-to","2027-02-06","Domingos Santos","Palmas"],
["bela-vista-to","araguaina-to","2027-02-06","Jorge Filho","Angico"],
["tocantinopolis","capital-to","2027-02-06","Ribeirão","Tocantinópolis"],
["uniao-to","gurupi","2027-02-06","Mirandão","Araguaína"],
["araguaina-to","tocantinopolis","2027-02-09","Mirandão","Araguaína"],
["capital-to","bela-vista-to","2027-02-09","Domingos Santos","Palmas"],
["guarai-to","uniao-to","2027-02-09","Delfinão","Guaraí"],
["gurupi","batalhao-to","2027-02-09","Resendão","Gurupi"],
["araguaina-to","guarai-to","2027-02-13","Mirandão","Araguaína"],
["bela-vista-to","uniao-to","2027-02-13","Jorge Filho","Angico"],
["capital-to","gurupi","2027-02-13","Domingos Santos","Palmas"],
["tocantinopolis","batalhao-to","2027-02-13","Ribeirão","Tocantinópolis"],
["batalhao-to","bela-vista-to","2027-02-20","Domingos Santos","Palmas"],
["guarai-to","capital-to","2027-02-20","Delfinão","Guaraí"],
["gurupi","tocantinopolis","2027-02-20","Resendão","Gurupi"],
["uniao-to","araguaina-to","2027-02-20","Mirandão","Araguaína"]
];
const valid=r=>r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals);
const shift=(d,y)=>d.replace("2027",String(y));
function makeMatch(home,away,date,time,year,phase,round,suffix,venue,city,leg=null){
 return{id:`${ID}-${phase}-${suffix}-${year}`,competitionId:ID,phase,round,...(leg?{leg}:{}),home,away,homeName:CLUBS.get(home).name,awayName:CLUBS.get(away).name,date:shift(date,year),time,venue,venueCity:city,dateSource:phase==="first"?"official-base":"estimated-window",status:"scheduled",homeGoals:null,awayGoals:null,...(["semifinal","final"].includes(phase)?{allowPenalties:true}:{})};
}
function tableFor(ids,matches,results){
 return ids.map(id=>{const club=CLUBS.get(id),row={clubId:id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0};
  for(const m of matches){const r=results.get(m.id);if(!valid(r)||![m.home,m.away].includes(id))continue;const own=m.home===id?r.homeGoals:r.awayGoals,against=m.home===id?r.awayGoals:r.homeGoals;row.played++;row.goalsFor+=own;row.goalsAgainst+=against;if(own>against){row.wins++;row.points+=3;}else if(own<against)row.losses++;else{row.draws++;row.points++;}}
  row.goalDifference=row.goalsFor-row.goalsAgainst;return row;
 }).sort((a,b)=>{const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;if(basic)return basic;let ap=0,bp=0,ag=0,bg=0,meetings=0;for(const m of matches){if(![m.home,m.away].includes(a.clubId)||![m.home,m.away].includes(b.clubId))continue;const r=results.get(m.id);if(!valid(r))continue;meetings++;const ga=m.home===a.clubId?r.homeGoals:r.awayGoals,gb=m.home===b.clubId?r.homeGoals:r.awayGoals;ag+=ga;bg+=gb;if(ga>gb)ap+=3;else if(gb>ga)bp+=3;else{ap++;bp++;}}if(meetings&&(ap!==bp||ag!==bg))return bp-ap||bg-ag;return a.clubName.localeCompare(b.clubName,"pt-BR");});
}
const hydrate=(matches,results)=>matches.map(m=>({...m,...(valid(results.get(m.id))?{...results.get(m.id),status:"played"}:{})}));
function twoLegWinner(matches,results){
 if(matches.length!==2||!matches.every(m=>valid(results.get(m.id))))return null;
 const ids=[matches[0].home,matches[0].away],points={[ids[0]]:0,[ids[1]]:0},goals={[ids[0]]:0,[ids[1]]:0};
 for(const m of matches){const r=results.get(m.id);goals[m.home]+=r.homeGoals;goals[m.away]+=r.awayGoals;if(r.homeGoals>r.awayGoals)points[m.home]+=3;else if(r.awayGoals>r.homeGoals)points[m.away]+=3;else{points[m.home]++;points[m.away]++;}}
 if(points[ids[0]]!==points[ids[1]])return points[ids[0]]>points[ids[1]]?ids[0]:ids[1];
 if(goals[ids[0]]!==goals[ids[1]])return goals[ids[0]]>goals[ids[1]]?ids[0]:ids[1];
 const r=results.get(matches[1].id);if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?matches[1].home:matches[1].away;
 return null;
}
export function createTocantinenseSeasonEngine({seasonYear=2027,savedResults=[]}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
 const ids=tocantinense2027Clubs.map(c=>c.id),first=RAW.map((v,i)=>makeMatch(v[0],v[1],v[2],"16:00",seasonYear,"first",Math.floor(i/4)+1,String(i+1),v[3],v[4]));
 const core=createMatchEngine(savedResults),getResults=()=>core.getResults(),resultMap=()=>new Map(getResults().map(r=>[r.matchId,r]));
 function progress(){
  const results=resultMap(),table=tableFor(ids,first,results),firstDone=first.every(m=>valid(results.get(m.id))),relegated=firstDone?table.slice(-2).map(r=>r.clubId):[];
  const pairs=firstDone?[[table[3].clubId,table[0].clubId],[table[2].clubId,table[1].clubId]]:[];
  const semis=pairs.flatMap((p,i)=>[makeMatch(p[0],p[1],"2027-02-27","A definir",seasonYear,"semifinal",8,`${i+1}-1`,"A definir","A definir",1),makeMatch(p[1],p[0],"2027-03-06","A definir",seasonYear,"semifinal",9,`${i+1}-2`,"A definir","A definir",2)]);
  const winners=[0,1].map(i=>twoLegWinner(semis.slice(i*2,i*2+2),results)),semisDone=semis.length===4&&winners.every(Boolean);
  const finalists=semisDone?winners.slice().sort((a,b)=>table.findIndex(r=>r.clubId===a)-table.findIndex(r=>r.clubId===b)):[];
  const finals=semisDone?[makeMatch(finalists[1],finalists[0],"2027-03-13","A definir",seasonYear,"final",10,"1","A definir","A definir",1),makeMatch(finalists[0],finalists[1],"2027-03-20","A definir",seasonYear,"final",11,"2","A definir","A definir",2)]:[];
  const champion=finals.length?twoLegWinner(finals,results):null,runnerUp=champion?finalists.find(id=>id!==champion):null;
  const semiLosers=semisDone?pairs.map((p,i)=>p.find(id=>id!==winners[i])).sort((a,b)=>table.findIndex(r=>r.clubId===a)-table.findIndex(r=>r.clubId===b)):[];
  const topFour=champion?[champion,runnerUp,...semiLosers]:[],finalRanking=champion?[...topFour,...table.map(r=>r.clubId).filter(id=>!topFour.includes(id))]:null;
  const phase=(id,name,matches,done,note)=>({id,name,state:!matches.length?"pending":done?"completed":matches.some(m=>valid(results.get(m.id)))?"in-progress":"scheduled",matches:hydrate(matches,results),note});
  return{phases:[phase("first","Primeira fase — turno único",first,firstDone,"Oito clubes, sete rodadas e 28 partidas."),phase("semifinal","Semifinais — ida e volta",semis,semisDone,"1º x 4º e 2º x 3º; melhor campanha decide a segunda partida em casa."),phase("final","Final — ida e volta",finals,Boolean(champion),"Decisão em duas partidas; melhor campanha decide em casa.")],standings:table,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,4).map(r=>r.clubId):[],relegated,champion,runnerUp,thirdPlace:champion?semiLosers[0]:null,competitionComplete:Boolean(champion),finalRanking};
 }
 const available=()=>progress().phases.flatMap(p=>p.matches);
 function recordMatchResult(id,input){const m=available().find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};if(getResults().some(r=>r.matchId===id))return{ok:false,reason:"result-already-recorded"};return core.record(m,input);}
 return Object.freeze({getFixtures:()=>hydrate(first,resultMap()),getAvailableMatches:available,recordMatchResult,getResults,getProgress:progress,getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:ids}],getStandings:()=>progress().standings,getTopScorers:()=>[],getStatistics:()=>({clubs:8,firstPhaseMatches:28,matches:34,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,34-getResults().length)}),getRules:()=>({firstPhase:{format:"single-round-robin",clubs:8,rounds:7,matches:28,qualifiers:4,relegated:2},semiFinal:{format:"two-legs",pairings:["1º x 4º","2º x 3º"],matches:4},final:{format:"two-legs",matches:2}}),getNationalPlaces:()=>{const p=progress();if(!p.competitionComplete)return{status:"awaiting-final-ranking",places:{}};return{status:"determined",places:{copaDoBrasil2028:{status:"determined",clubs:[p.champion,p.runnerUp,p.thirdPlace]},brasileiraoSerieD2028:{status:"determined",clubs:[p.champion,p.runnerUp]},copaVerde2028:{status:"pending-confirmation",clubs:[]}}};},getCoverage:()=>"Tabela da primeira fase divulgada pela FTF e reproduzida por fontes esportivas; horários-base de 16h. Datas do mata-mata são janelas estimadas pelo Manager2027, aguardando detalhamento oficial."});
}
