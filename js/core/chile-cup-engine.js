import { createMatchEngine } from "./match-engine.js";

const CHILE_PRIMERA = [
  "colo-colo","universidad-de-chile","universidad-catolica","everton","coquimbo-unido","deportes-limache","deportes-la-serena","nublense",
  "deportes-concepcion","palestino","huachipato","ohiggins","audax-italiano","cobresal","cobreloa","san-luis"
];
const LIGA_GROUPS = {
  A:["colo-colo","coquimbo-unido","deportes-la-serena","cobreloa"],
  B:["universidad-de-chile","deportes-limache","nublense","cobresal"],
  C:["universidad-catolica","deportes-concepcion","palestino","san-luis"],
  D:["everton","huachipato","ohiggins","audax-italiano"]
};
const COPA_CHILE_GROUPS = {
  A:["san-marcos-arica","deportes-iquique","coquimbo-unido","deportes-limache"],
  B:["deportes-copiapo","deportes-antofagasta","universidad-catolica","everton"],
  C:["union-san-felipe","santiago-wanderers","cobreloa","cobresal"],
  D:["union-espanola","deportes-recoleta","universidad-de-chile","colo-colo"],
  E:["curico-unido","deportes-santa-cruz","ohiggins","huachipato"],
  F:["magallanes","trasandino","nublense","palestino"],
  G:["universidad-de-concepcion","union-la-calera","audax-italiano","deportes-concepcion"],
  H:["deportes-temuco","deportes-puerto-montt","san-luis","deportes-la-serena"]
};
const CHILE_ASCENSO = [
  "san-marcos-arica","deportes-iquique","deportes-antofagasta","deportes-copiapo","union-la-calera","santiago-wanderers",
  "union-san-felipe","trasandino","deportes-recoleta","union-espanola","magallanes","deportes-santa-cruz",
  "curico-unido","universidad-de-concepcion","deportes-temuco","deportes-puerto-montt"
];
const scoreOk = n => Number.isInteger(n) && n >= 0;
const addDays = (value, days) => { const d=new Date(value+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10); };
function groupFixtures(id, year, groups, startDate) {
  const fixtures=[];
  for (const [group,ids] of Object.entries(groups)) {
    const rounds=[
      [[0,3],[1,2]], [[0,2],[3,1]], [[0,1],[2,3]],
      [[3,0],[2,1]], [[2,0],[1,3]], [[1,0],[3,2]]
    ];
    rounds.forEach((pairs,r)=>pairs.forEach(([h,a],i)=>fixtures.push({
      id:`${id}-${year}-${group}-r${r+1}-${i+1}`,competitionId:id,seasonYear:year,round:r+1,
      phase:"groups",group,home:ids[h],away:ids[a],date:addDays(startDate,r===5?34:r*7),
      dateSource:"game-generated; 2027 detailed fixture pending",status:"scheduled",homeGoals:null,awayGoals:null
    })));
  }
  return fixtures;
}
function makeRow(id,teams) {
  const t=teams.find(x=>x.id===id);
  return {clubId:id,clubName:t?.name??id,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,awayGoals:0,yellowCards:0,redCards:0,points:0};
}
function createChileCupEngine({competitionId,seasonYear=2027,teams=[],savedResults=[],kind="liga"}={}) {
  const groups=kind==="liga"?LIGA_GROUPS:COPA_CHILE_GROUPS;
  const expected=kind==="liga"?16:32;
  if(teams.length!==expected||new Set(teams.map(t=>t.id)).size!==expected||Object.values(groups).flat().some(id=>!teams.some(t=>t.id===id))) {
    throw new TypeError(`${competitionId} exige ${expected} clubes chilenos válidos e sem duplicidade.`);
  }
  const names=new Map(teams.map(t=>[t.id,t.name]));
  const firstDate=kind==="liga"?`${seasonYear}-05-24`:`${seasonYear}-03-06`;
  const initial=groupFixtures(competitionId,seasonYear,groups,firstDate).map(m=>({...m,homeName:names.get(m.home),awayName:names.get(m.away)}));
  const matchEngine=createMatchEngine(savedResults);
  const resultMap=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  const groupTable=(groupId)=>{
    const rows=new Map(groups[groupId].map((id,index)=>[id,{...makeRow(id,teams),seed:index}])),results=resultMap();
    for(const m of initial.filter(x=>x.group===groupId)){
      const r=results.get(m.id);if(!r)continue;
      const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;
      h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;a.awayGoals+=r.awayGoals;h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
      if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}
      else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}
      else{h.draws++;a.draws++;h.points++;a.points++;}
    }
    return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst}))
      .sort((a,b)=>b.points-a.points||b.goalDifference-a.goalDifference||b.wins-a.wins||b.goalsFor-a.goalsFor||b.awayGoals-a.awayGoals||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.seed-b.seed);
  };
  const groupsComplete=results=>initial.every(m=>results.has(m.id));
  function winnerSingle(match,results){
    const r=results.get(match.id);if(!r)return null;
    if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?match.home:match.away;
    if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;
    return null;
  }
  function winnerTie(first,second,results){
    const a=results.get(first.id),b=results.get(second.id);if(!a||!b)return null;
    const pts={[first.home]:0,[first.away]:0},goals={[first.home]:0,[first.away]:0};
    for(const [m,r] of [[first,a],[second,b]]){
      goals[m.home]+=r.homeGoals;goals[m.away]+=r.awayGoals;
      if(r.homeGoals>r.awayGoals)pts[m.home]+=3;else if(r.homeGoals<r.awayGoals)pts[m.away]+=3;else{pts[m.home]++;pts[m.away]++;}
    }
    let win=pts[first.home]===pts[first.away]?null:(pts[first.home]>pts[first.away]?first.home:first.away);
    if(!win&&goals[first.home]!==goals[first.away])win=goals[first.home]>goals[first.away]?first.home:first.away;
    if(!win&&Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)win=b.homePenalties>b.awayPenalties?second.home:second.away;
    return win;
  }
  const phases=kind==="liga"
    ?[{id:"quartas",name:"Quartas de final",ties:4,firstDate:`${seasonYear}-06-30`,date:`${seasonYear}-07-04`},{id:"semifinal",name:"Semifinais",ties:2,firstDate:`${seasonYear}-07-07`,date:`${seasonYear}-07-11`},{id:"final",name:"Final",ties:1,date:`${seasonYear}-07-18`,single:true}]
    :[{id:"oitavas",name:"Oitavas de final",ties:8,date:`${seasonYear}-06-20`},{id:"quartas",name:"Quartas de final",ties:4,date:`${seasonYear}-08-01`},{id:"semifinal",name:"Semifinais",ties:2,date:`${seasonYear}-10-10`},{id:"final",name:"Final",ties:1,date:`${seasonYear}-11-28`,single:true}];
  function buildKnockout(results=resultMap()){
    if(!groupsComplete(results))return [];
    const ids=Object.keys(groups);
    const ranked=Object.fromEntries(ids.map(g=>[g,groupTable(g)]));
    let pairs=kind==="liga"
      ?[["A",0,"B",1],["B",0,"A",1],["C",0,"D",1],["D",0,"C",1]]
      :[["A",0,"C",1],["B",0,"D",1],["C",0,"A",1],["D",0,"B",1],["E",0,"G",1],["F",0,"H",1],["G",0,"E",1],["H",0,"F",1]];
    let previous=[];
    const rounds=[];
    for(let index=0;index<phases.length;index++){
      if(index===0) previous=pairs.map(([g1,p1,g2,p2])=>[ranked[g1][p1].clubId,ranked[g2][p2].clubId]);
      else {
        const config=phases[index-1],advancing=[];
        for(let i=0;i<previous.length;i++){
          const first=rounds[index-1].filter(m=>m.tie===i+1);
          const win=config.single?winnerSingle(first[0],results):winnerTie(first[0],first[1],results);
          if(!win)return rounds;
          advancing.push(win);
        }
        previous=[];
        for(let i=0;i<advancing.length;i+=2)previous.push([advancing[i],advancing[i+1]]);
      }
      const config=phases[index],matches=[];
      previous.forEach(([a,b],i)=>{
        const tie=i+1;
        if(config.single){
          matches.push({id:`${competitionId}-${seasonYear}-${config.id}-${tie}`,competitionId,seasonYear,round:initial.length/8+index+1,phase:config.id,roundName:config.name,tie,home:a,away:b,homeName:names.get(a),awayName:names.get(b),date:config.date,neutralVenue:true,homeAdvantage:false,allowPenalties:true,status:"scheduled"});
        } else {
          matches.push({id:`${competitionId}-${seasonYear}-${config.id}-${tie}-1`,competitionId,seasonYear,round:index+2,phase:config.id,roundName:config.name,tie,leg:1,home:a,away:b,homeName:names.get(a),awayName:names.get(b),date:config.firstDate??addDays(config.date,-7),status:"scheduled"});
          matches.push({id:`${competitionId}-${seasonYear}-${config.id}-${tie}-2`,competitionId,seasonYear,round:index+2,phase:config.id,roundName:config.name,tie,leg:2,home:b,away:a,homeName:names.get(b),awayName:names.get(a),date:config.date,allowPenalties:true,status:"scheduled"});
        }
      });
      rounds.push(matches);
      if(config.single){
        if(!matches.every(m=>winnerSingle(m,results)))return rounds;
      } else if(!matches.every(m=>results.has(m.id)))return rounds;
    }
    return rounds;
  }
  function allMatches(){
    const results=resultMap(),knockout=buildKnockout(results);
    return [...initial,...knockout.flat()].map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})}));
  }
  function recordMatchResult(matchId,input){
    const match=allMatches().find(m=>m.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
    if(!scoreOk(input?.homeGoals)||!scoreOk(input?.awayGoals))return {ok:false,reason:"invalid-score"};
    const tiedAggregate=match.phase==="final"?input.homeGoals===input.awayGoals:
      match.leg===2?(()=>{const first=resultMap().get(match.id.replace(/-2$/,"-1"));return Boolean(first)&&first.homeGoals+input.awayGoals===first.awayGoals+input.homeGoals;})():false;
    if(match.allowPenalties){
      const hasPens=Number.isInteger(input.homePenalties)||Number.isInteger(input.awayPenalties);
      if(tiedAggregate&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"draw-requires-penalties"};
      if(!tiedAggregate&&hasPens)return {ok:false,reason:"penalties-require-tie"};
    }
    return matchEngine.record(match,input);
  }
  function getProgress(){
    const results=resultMap(),knockout=buildKnockout(results);
    const phaseList=[{id:"groups",name:"Fase de grupos",state:groupsComplete(results)?"completed":results.size?"in-progress":"scheduled",matches:initial.map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})})),count:initial.length}];
    phases.forEach((p,i)=>{
      const matches=knockout[i]??[];
      const done=matches.length===p.ties*(p.single?1:2)&&matches.every(m=>p.single?Boolean(winnerSingle(m,results)):results.has(m.id));
      phaseList.push({id:p.id,name:p.name,state:!matches.length?"pending":done?"completed":matches.some(m=>results.has(m.id))?"in-progress":"scheduled",matches:matches.map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})})),count:p.ties*(p.single?1:2)});
    });
    const last=knockout.at(-1)??[],champion=knockout.length===phases.length&&last.length?winnerSingle(last[0],results):null;
    const totalMatches=initial.length+phases.reduce((n,p)=>n+p.ties*(p.single?1:2),0);
    return {competitionId,seasonYear,totalMatches,matchesPlayed:results.size,competitionComplete:Boolean(champion),champion,phases:phaseList,finalRanking:champion?[champion]:null};
  }
  return Object.freeze({
    getFixtures:()=>initial.map(m=>({...m})),getAvailableMatches:allMatches,recordMatchResult,
    getResults:()=>matchEngine.getResults(),getProgress,
    getGroups:()=>Object.entries(groups).map(([id,clubIds])=>({id,name:`Grupo ${id}`,clubIds})),
    getStandings:groupId=>groupId?groupTable(groupId):Object.keys(groups).flatMap(groupTable),
    getTopScorers:()=>[],getStatistics:()=>({totalMatches:getProgress().totalMatches,matchesPlayed:matchEngine.getResults().length}),
    getRules:()=>({groups,groupStage:"quatro equipes por grupo, turno e returno; seis partidas por clube; dois primeiros avançam. Desempates: pontos, saldo de gols, vitórias, gols marcados, gols como visitante, menos cartões vermelhos, menos amarelos e ranking de grupo.",knockout:kind==="liga"?"Quartas e semifinais em ida e volta; final em jogo único.":"Oitavas, quartas e semifinais em ida e volta; final em jogo único.",participants:expected,totalMatches:getProgress().totalMatches}),
    getNationalPlaces:()=>{
      const p=getProgress(),results=resultMap(),finalMatch=p.phases.find(phase=>phase.id==="final")?.matches[0];
      const champion=finalMatch?winnerSingle(finalMatch,results):null;
      const runnerUp=champion?(champion===finalMatch.home?finalMatch.away:finalMatch.home):null;
      return {status:champion?"completed":"awaiting-completion",places:kind==="liga"
        ?{copaLibertadores2028:{clubs:champion?[champion]:[],runnerUp:runnerUp?[runnerUp]:[],required:1,status:champion?"qualified":"pending",source:"Campeão da Copa de la Liga Chile 2027 — vaga Chile 3 da Libertadores 2028; vice-campeão disponível para redistribuição em caso de duplicidade."}}
        :{chile4Playoff2028:{clubs:champion?[champion]:[],runnerUp:runnerUp?[runnerUp]:[],required:1,status:champion?"awaiting-league-third-place-and-playoff":"pending",source:"Campeão da Copa Chile 2027 disputa o Chile 4 contra o 3º colocado da Liga de Primera; se já classificado à Libertadores, o vice pode assumir a vaga no playoff. Perdedor recebe vaga na Sul-Americana."}}};
    },
    getCoverage:()=>kind==="liga"?"Copa de la Liga Chile 2027: 16 clubes da Primera División, quatro grupos, seis jogos por clube; dois primeiros avançam às quartas, depois semifinais e final. Formato 2027 reportado em dezembro de 2026; datas e grupos gerados pelo Manager2027.":"Copa Chile 2027: 32 clubes da Primera División e Primera B, oito grupos regionais; dois primeiros avançam às oitavas, quartas e semifinais em ida e volta e final única. Formato baseado nas bases oficiais de 2026 até publicação das bases 2027."
  });
}
export function createCopaDeLaLigaChileEngine(options={}) {
  return createChileCupEngine({...options,competitionId:"copa-de-la-liga-chile-2027",kind:"liga"});
}
export function createCopaChileEngine(options={}) {
  return createChileCupEngine({...options,competitionId:"copa-chile-2027",kind:"copa-chile"});
}
