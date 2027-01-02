import { createMatchEngine } from "./match-engine.js";

const FA_ID = "england-fa-cup-2026-27";
const EFL_ID = "england-efl-cup-2026-27";
const NORTH_EFL_IDS = new Set([
  "blackburn-rovers","bolton-wanderers","burnley","middlesbrough","preston-north-end",
  "sheffield-united","stoke-city","west-bromwich-albion","wolverhampton-wanderers","wrexham",
  "barnsley","blackpool","bradford-city","burton-albion","doncaster-rovers","huddersfield-town",
  "mansfield-town","sheffield-wednesday","stockport-county","wigan-athletic",
  "accrington-stanley","chesterfield","crewe-alexandra","fleetwood-town","grimsby-town",
  "oldham-athletic","port-vale","rotherham-united","salford-city","shrewsbury-town",
  "swindon-town","newport-county","northampton-town"
]);
const EFL_PRELIMINARY = Object.freeze([
  Object.freeze({ home: "tranmere-rovers", away: "rochdale", region: "north", date: "2026-08-01" }),
  Object.freeze({ home: "york-city", away: "crawley-town", region: "south", date: "2026-08-03" })
]);
const NON_EUROPEAN_PREMIER_LEAGUE = new Set([
  "hull-city","newcastle-united","nottingham-forest","leeds-united","everton-england",
  "ipswich-town","brentford","fulham","chelsea","tottenham-hotspur","coventry-city"
]);
const FA_DATES = Object.freeze({
  "first-round-proper":["2026-11-07"],"second-round-proper":["2026-12-05"],
  "third-round-proper":["2027-01-09"],"fourth-round-proper":["2027-02-13"],
  "fifth-round-proper":["2027-03-06"],"quarter-final":["2027-04-03"],
  "semi-final":["2027-04-24"],final:["2027-05-22"]
});
const EFL_DATES = Object.freeze({
  preliminary:["2026-08-01","2026-08-03"],
  "first-round":["2026-08-08"],"second-round":["2026-08-25","2026-08-26"],
  "third-round":["2026-09-09","2026-09-16"],"fourth-round":["2026-10-27"],
  "fifth-round":["2026-12-15"],"semi-final-first":["2027-01-12"],
  "semi-final-second":["2027-02-03"],final:["2027-03-21"]
});
const PHASE_NAMES = Object.freeze({
  "first-round-proper":"Primeira fase principal","second-round-proper":"Segunda fase principal",
  "third-round-proper":"Terceira fase principal","fourth-round-proper":"Quarta fase principal",
  "fifth-round-proper":"Quinta fase principal","quarter-final":"Quartas de final",
  "semi-final":"Semifinais",final:"Final",preliminary:"Fase preliminar",
  "first-round":"Primeira fase","second-round":"Segunda fase","third-round":"Terceira fase",
  "fourth-round":"Quarta fase","fifth-round":"Quinta fase",
  "semi-final-first":"Semifinal — ida","semi-final-second":"Semifinal — volta"
});
function shuffle(values,seed) {
  const out=[...values]; let state=2166136261;
  for(const char of seed) state=Math.imul(state^char.charCodeAt(0),16777619)>>>0;
  for(let i=out.length-1;i>0;i--) { state=(Math.imul(state,1664525)+1013904223)>>>0; const j=state%(i+1); [out[i],out[j]]=[out[j],out[i]]; }
  return out;
}
function shiftDate(value,seasonYear) {
  const year=Number(value.slice(0,4))+(seasonYear-2027);
  return String(year)+value.slice(4);
}
function winner(match,result) {
  if(!result) return null;
  const home=result.homeGoals+Number(result.extraTimeHomeGoals??0);
  const away=result.awayGoals+Number(result.extraTimeAwayGoals??0);
  if(home!==away) return home>away?match.home:match.away;
  if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)
    return result.homePenalties>result.awayPenalties?match.home:match.away;
  return null;
}
function validScore(value) { return Number.isInteger(value)&&value>=0; }
function makeMatch(id,seasonYear,phase,index,home,away,date,extra={}) {
  return {id:`${id}-${seasonYear}-${phase}-${String(index+1).padStart(2,"0")}`,
    competitionId:id,seasonYear,phase,round:(phase==="final"?(id===FA_ID?8:7):({preliminary:0,"first-round-proper":1,"second-round-proper":2,"third-round-proper":3,"fourth-round-proper":4,"fifth-round-proper":5,"first-round":1,"second-round":2,"third-round":3,"fourth-round":4,"fifth-round":5,"semi-final-first":6,"semi-final-second":6,"semi-final":7})[phase]??0),home,away,date:shiftDate(date,seasonYear),
    status:"scheduled",allowPenalties:true,...extra};
}
function phaseState(matches,results) {
  const count=matches.filter(match=>results.has(match.id)).length;
  return count===matches.length?"completed":count?"in-progress":"scheduled";
}
function createSingleMatchCup({id,seasonYear,teams,savedResults,stages,initialStages,buildStages,format,totalMatches}) {
  const byId=new Map(teams.map(team=>[team.id,team]));
  const engine=createMatchEngine(savedResults.filter(result=>String(result.matchId).startsWith(id+"-"+seasonYear+"-")));
  const results=()=>new Map(engine.getResults().map(result=>[result.matchId,result]));
  function makeStage(phase,entrants,date,extra={}) {
    const draw=shuffle(entrants,id+"-"+seasonYear+"-"+phase),matches=[];
    for(let i=0;i<draw.length;i+=2) matches.push(makeMatch(id,seasonYear,phase,matches.length,draw[i],draw[i+1],date,{allowExtraTime:true,...extra}));
    return {id:phase,name:PHASE_NAMES[phase]??phase,matches};
  }
  function build() {
    const played=results(),phases=[];
    let pool=initialStages(played,phases);
    if(!pool) return {phases,complete:false};
    for(const stage of buildStages) {
      const current=makeStage(stage.phase,pool,stage.date,stage.extra??{});
      current.matches.forEach(match=>match.round=phases.length+1);
      phases.push({...current,state:phaseState(current.matches,played)});
      const winners=current.matches.map(match=>winner(match,played.get(match.id)));
      if(!winners.every(Boolean)) return {phases,complete:false};
      pool=winners;
    }
    return {phases,complete:pool.length===1,champion:pool[0]??null};
  }
  const getFixtures=()=>{const built=build(),played=results();return built.phases.flatMap(phase=>phase.matches).map(match=>({...match,homeName:byId.get(match.home)?.name??match.home,awayName:byId.get(match.away)?.name??match.away,...(played.has(match.id)?{...played.get(match.id),status:"played"}:{})}));};
  const getProgress=()=>{const built=build(),fixtures=getFixtures();return {competitionId:id,seasonYear,totalMatches,matchesPlayed:fixtures.filter(match=>match.status==="played").length,competitionComplete:built.complete,champion:built.champion??null,participants:teams.map(team=>team.id),phases:built.phases.map(phase=>({id:phase.id,name:phase.name,state:phase.state,totalMatches:phase.matches.length,completedMatches:phase.matches.filter(match=>results().has(match.id)).length})),format};};
  return Object.freeze({
    getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,
    recordMatchResult:(matchId,input)=>{
      const match=getFixtures().find(item=>item.id===matchId);
      if(!match)return {ok:false,reason:"match-not-available"};
      if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return {ok:false,reason:"invalid-score"};
      const tied=input.homeGoals===input.awayGoals,hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
      if(tied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
      if(!tied&&hasExtra)return {ok:false,reason:"extra-time-not-required"};
      if(hasExtra&&(!validScore(input.extraTimeHomeGoals)||!validScore(input.extraTimeAwayGoals)))return {ok:false,reason:"invalid-extra-time"};
      if(hasExtra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!validScore(input.homePenalties)||!validScore(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
      if(hasExtra&&input.extraTimeHomeGoals!==input.extraTimeAwayGoals&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
      return engine.record(match,input);
    },
    getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],
    getStatistics:()=>({totalMatches,matchesPlayed:getProgress().matchesPlayed,matchesRemaining:totalMatches-getProgress().matchesPlayed}),
    getRules:()=>({participants:teams.length,format,extraTime:"Prorrogação de 2 x 15 minutos e pênaltis quando necessário."}),
    getCoverage:()=>format,
    getNationalPlaces:()=>({status:"not-applicable",places:{}})
  });
}
export function createEnglishFACupSeasonEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if(!Array.isArray(teams)||teams.length!==124||new Set(teams.map(team=>team.id)).size!==124)throw new TypeError("A FA Cup 2026/27 exige 124 participantes únicos.");
  const byCompetition=(id)=>teams.filter(team=>team.competitionIds?.includes(id));
  const leagueOne=byCompetition("england-league-one-2026-27"),leagueTwo=byCompetition("england-league-two-2026-27");
  const championship=byCompetition("england-championship-2026-27"),premier=byCompetition("england-premier-league-2026-27");
  const nonLeague=teams.filter(team=>team.competitionIds?.length===1&&team.competitionIds[0]===FA_ID);
  if(leagueOne.length!==24||leagueTwo.length!==24||championship.length!==24||premier.length!==20||nonLeague.length!==32)
    throw new TypeError("A FA Cup exige 48 clubes da League One/Two, 24 da Championship, 20 da Premier League e 32 classificados não profissionais.");
  return createSingleMatchCup({
    id:FA_ID,seasonYear,teams,savedResults,totalMatches:123,
    format:"124 participantes; 40 jogos na primeira fase, 20 na segunda; entram os 20 clubes da Premier League e 24 da Championship na terceira fase; depois quarta, quinta, quartas, semifinais e final, sempre em jogo único.",
    initialStages:(played,phases)=>{
      let pool=[...leagueOne,...leagueTwo,...nonLeague].map(team=>team.id);
      const first=shuffle(pool,FA_ID+"-"+seasonYear+"-first-round-proper");
      const firstMatches=[];for(let i=0;i<first.length;i+=2)firstMatches.push(makeMatch(FA_ID,seasonYear,"first-round-proper",i/2,first[i],first[i+1],FA_DATES["first-round-proper"][0],{allowExtraTime:true,round:1}));
      phases.push({id:"first-round-proper",name:PHASE_NAMES["first-round-proper"],matches:firstMatches,state:phaseState(firstMatches,played)});
      const firstWinners=firstMatches.map(match=>winner(match,played.get(match.id)));
      if(!firstWinners.every(Boolean))return null;
      const second=shuffle(firstWinners,FA_ID+"-"+seasonYear+"-second-round-proper"),secondMatches=[];
      for(let i=0;i<second.length;i+=2)secondMatches.push(makeMatch(FA_ID,seasonYear,"second-round-proper",i/2,second[i],second[i+1],FA_DATES["second-round-proper"][0],{allowExtraTime:true,round:2}));
      phases.push({id:"second-round-proper",name:PHASE_NAMES["second-round-proper"],matches:secondMatches,state:phaseState(secondMatches,played)});
      const secondWinners=secondMatches.map(match=>winner(match,played.get(match.id)));
      if(!secondWinners.every(Boolean))return null;
      return [...secondWinners,...championship.map(team=>team.id),...premier.map(team=>team.id)];
    },
    buildStages:[
      {phase:"third-round-proper",date:FA_DATES["third-round-proper"][0]},
      {phase:"fourth-round-proper",date:FA_DATES["fourth-round-proper"][0]},
      {phase:"fifth-round-proper",date:FA_DATES["fifth-round-proper"][0]},
      {phase:"quarter-final",date:FA_DATES["quarter-final"][0]},
      {phase:"semi-final",date:FA_DATES["semi-final"][0],extra:{allowExtraTime:true,neutralVenue:true}},
      {phase:"final",date:FA_DATES.final[0],extra:{allowExtraTime:true,neutralVenue:true,venue:"Wembley Stadium"}}
    ]
  });
}
export function createEnglishEFLcupSeasonEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if(!Array.isArray(teams)||teams.length!==92||new Set(teams.map(team=>team.id)).size!==92)throw new TypeError("A Carabao Cup 2026/27 exige 92 participantes únicos.");
  const efl=teams.filter(team=>["england-championship-2026-27","england-league-one-2026-27","england-league-two-2026-27"].some(id=>team.competitionIds?.includes(id)));
  const premier=teams.filter(team=>team.competitionIds?.includes("england-premier-league-2026-27"));
  if(efl.length!==72||premier.length!==20)throw new TypeError("A Carabao Cup exige 72 clubes EFL e 20 clubes da Premier League.");
  const byId=new Map(teams.map(team=>[team.id,team]));
  const engine=createMatchEngine(savedResults.filter(result=>String(result.matchId).startsWith(EFL_ID+"-"+seasonYear+"-")));
  const results=()=>new Map(engine.getResults().map(result=>[result.matchId,result]));
  const getById=id=>byId.get(id);
  const preliminary=EFL_PRELIMINARY.map((tie,index)=>makeMatch(EFL_ID,seasonYear,"preliminary",index,getById(tie.home)?.id??tie.home,getById(tie.away)?.id??tie.away,tie.date,{region:tie.region,allowExtraTime:false}));
  if(preliminary.some(match=>!byId.has(match.home)||!byId.has(match.away)))throw new Error("Clubes da fase preliminar da Carabao Cup não encontrados no catálogo.");
  function draw(phase,clubs,date,region=null,extra={},offset=0) {
    const pool=shuffle(clubs,EFL_ID+"-"+seasonYear+"-"+phase+(region??""));
    const matches=[];for(let i=0;i<pool.length;i+=2)matches.push(makeMatch(EFL_ID,seasonYear,phase,offset+matches.length,pool[i],pool[i+1],date,{allowExtraTime:false,region,...extra}));
    return matches;
  }
  function build() {
    const played=results(),phases=[];
    phases.push({id:"preliminary",name:PHASE_NAMES.preliminary,matches:preliminary,state:phaseState(preliminary,played)});
    const prelimWinners=preliminary.map(match=>winner(match,played.get(match.id)));
    if(!prelimWinners.every(Boolean))return {phases,complete:false};
    const eflRemaining=efl.filter(team=>!EFL_PRELIMINARY.some(tie=>tie.home===team.id||tie.away===team.id));
    const north=eflRemaining.filter(team=>NORTH_EFL_IDS.has(team.id));
    const south=eflRemaining.filter(team=>!NORTH_EFL_IDS.has(team.id));
    if(north.length!==33||south.length!==35)throw new Error("A divisão regional da primeira fase da Carabao Cup não fecha em 33 clubes do Norte e 35 do Sul.");
    const northRound1=draw("first-round", [...north.map(team=>team.id),prelimWinners[0]], EFL_DATES["first-round"][0],"north");
    const southRound1=draw("first-round", [...south.map(team=>team.id),prelimWinners[1]], EFL_DATES["first-round"][0],"south",{},17);
    const round1=[...northRound1,...southRound1];phases.push({id:"first-round",name:PHASE_NAMES["first-round"],matches:round1,state:phaseState(round1,played)});
    const round1Winners=round1.map(match=>winner(match,played.get(match.id)));
    if(!round1Winners.every(Boolean))return {phases,complete:false};
    const northWinners=round1.filter(match=>match.region==="north").map(match=>winner(match,played.get(match.id)));
    const southWinners=round1.filter(match=>match.region==="south").map(match=>winner(match,played.get(match.id)));
    const northPL=premier.filter(team=>["hull-city","newcastle-united","nottingham-forest","leeds-united","everton-england"].includes(team.id));
    const southPL=premier.filter(team=>NON_EUROPEAN_PREMIER_LEAGUE.has(team.id)&&!northPL.some(club=>club.id===team.id));
    if(northPL.length!==5||southPL.length!==6)throw new Error("A entrada dos 11 clubes da Premier League na segunda fase está inconsistente.");
    const round2=[...draw("second-round", [...northWinners,...northPL.map(team=>team.id)],EFL_DATES["second-round"][0],"north"),
      ...draw("second-round", [...southWinners,...southPL.map(team=>team.id)],EFL_DATES["second-round"][1],"south",{},11)];
    phases.push({id:"second-round",name:PHASE_NAMES["second-round"],matches:round2,state:phaseState(round2,played)});
    const round2Winners=round2.map(match=>winner(match,played.get(match.id)));
    if(!round2Winners.every(Boolean))return {phases,complete:false};
    const round3Entrants=[...round2Winners,...premier.filter(team=>!NON_EUROPEAN_PREMIER_LEAGUE.has(team.id)).map(team=>team.id)];
    if(round3Entrants.length!==32)throw new Error("A terceira fase da Carabao Cup precisa ter 32 participantes.");
    const later=[];
    let pool=round3Entrants;
    for(const [phase,date] of [["third-round",EFL_DATES["third-round"][0]],["fourth-round",EFL_DATES["fourth-round"][0]],["fifth-round",EFL_DATES["fifth-round"][0]]]) {
      const matches=draw(phase,pool,date);phases.push({id:phase,name:PHASE_NAMES[phase],matches,state:phaseState(matches,played)});
      const winners=matches.map(match=>winner(match,played.get(match.id)));if(!winners.every(Boolean))return {phases,complete:false};pool=winners;
    }
    const semiDraw=shuffle(pool,EFL_ID+"-"+seasonYear+"-semi-final"),pairs=[];
    for(let i=0;i<semiDraw.length;i+=2)pairs.push([semiDraw[i],semiDraw[i+1]]);
    const firstLegs=pairs.map(([home,away],index)=>makeMatch(EFL_ID,seasonYear,"semi-final-first",index,home,away,EFL_DATES["semi-final-first"][0],{allowExtraTime:false,allowExtraTimeOnAggregateTie:false,leg:1,tieIndex:index}));
    const secondLegs=pairs.map(([home,away],index)=>makeMatch(EFL_ID,seasonYear,"semi-final-second",index,away,home,EFL_DATES["semi-final-second"][0],{allowExtraTime:true,allowExtraTimeOnAggregateTie:true,leg:2,tieIndex:index}));
    phases.push({id:"semi-final",name:PHASE_NAMES["semi-final"],matches:[...firstLegs,...secondLegs],state:phaseState([...firstLegs,...secondLegs],played)});
    const semiWinners=pairs.map((pair,index)=>{
      const first=played.get(firstLegs[index].id),second=played.get(secondLegs[index].id);if(!first||!second)return null;
      const home=first.homeGoals+second.awayGoals+Number(second.extraTimeAwayGoals??0);
      const away=first.awayGoals+second.homeGoals+Number(second.extraTimeHomeGoals??0);
      if(home!==away)return home>away?pair[0]:pair[1];
      if(Number.isInteger(second.homePenalties)&&Number.isInteger(second.awayPenalties)&&second.homePenalties!==second.awayPenalties)return second.homePenalties>second.awayPenalties?second.home:second.away;
      return null;
    });
    if(!semiWinners.every(Boolean))return {phases,complete:false};
    const final=makeMatch(EFL_ID,seasonYear,"final",0,semiWinners[0],semiWinners[1],EFL_DATES.final[0],{allowExtraTime:true,neutralVenue:true,venue:"Wembley Stadium"});
    phases.push({id:"final",name:PHASE_NAMES.final,matches:[final],state:phaseState([final],played)});
    const finalWinner=winner(final,played.get(final.id));
    return {phases,complete:!!finalWinner,champion:finalWinner??null};
  }
  const getFixtures=()=>{const built=build(),played=results();return built.phases.flatMap(phase=>phase.matches).map(match=>({...match,homeName:byId.get(match.home)?.name??match.home,awayName:byId.get(match.away)?.name??match.away,...(played.has(match.id)?{...played.get(match.id),status:"played"}:{})}));};
  const getProgress=()=>{const built=build(),fixtures=getFixtures();return {competitionId:EFL_ID,seasonYear,totalMatches:93,matchesPlayed:fixtures.filter(match=>match.status==="played").length,competitionComplete:built.complete,champion:built.champion??null,participants:teams.map(team=>team.id),phases:built.phases.map(phase=>({id:phase.id,name:phase.name,state:phase.state,totalMatches:phase.matches.length,completedMatches:phase.matches.filter(match=>results().has(match.id)).length})),format:"92 clubes: preliminar (2 jogos), primeira fase (35), segunda (23), terceira (16), quarta (8), quinta (4), semifinais em ida e volta e final única."};};
  return Object.freeze({
    getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,
    recordMatchResult:(matchId,input)=>{
      const match=getFixtures().find(item=>item.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
      if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return {ok:false,reason:"invalid-score"};
      const tied=input.homeGoals===input.awayGoals,hasExtra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;
      if(match.phase==="semi-final-first"&&hasExtra)return {ok:false,reason:"extra-time-not-allowed"};
      if(match.phase==="semi-final-second") {
        const firstId=match.id.replace("semi-final-second","semi-final-first"),first=results().get(firstId);
        if(!first)return {ok:false,reason:"first-leg-required"};
        const aggregateHome=first.homeGoals+input.awayGoals+(input.extraTimeAwayGoals??0);
        const aggregateAway=first.awayGoals+input.homeGoals+(input.extraTimeHomeGoals??0);
        const aggregateTied=aggregateHome===aggregateAway;
        if(aggregateTied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
        if(hasExtra&&!aggregateTied)return {ok:false,reason:"extra-time-not-required"};
        if(hasExtra&&aggregateTied&&(!validScore(input.extraTimeHomeGoals)||!validScore(input.extraTimeAwayGoals)))return {ok:false,reason:"invalid-extra-time"};
        if(hasExtra&&aggregateTied&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!validScore(input.homePenalties)||!validScore(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
        if(hasExtra&&!aggregateTied&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
      } else if(match.phase==="final") {
        if(tied&&!hasExtra)return {ok:false,reason:"extra-time-required"};
        if(!tied&&hasExtra)return {ok:false,reason:"extra-time-not-required"};
        if(hasExtra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!validScore(input.homePenalties)||!validScore(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
      } else {
        if(hasExtra)return {ok:false,reason:"extra-time-not-allowed"};
        if(tied&&(!validScore(input.homePenalties)||!validScore(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
      }
      return engine.record(match,input);
    },
    getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],
    getStatistics:()=>({totalMatches:93,matchesPlayed:getProgress().matchesPlayed,matchesRemaining:93-getProgress().matchesPlayed}),
    getRules:()=>({participants:92,format:"Dois jogos preliminares; 68 clubes EFL juntam-se aos dois vencedores na primeira fase; entram 11 clubes da Premier League na segunda e nove na terceira. Primeira e segunda fases regionalizadas; semifinal em ida e volta; demais fases em jogo único.",extraTime:"Prorrogação apenas na volta da semifinal se o agregado terminar empatado e na final; demais fases vão direto aos pênaltis."}),
    getCoverage:()=>"93 partidas previstas: preliminar (2), primeira (35), segunda (23), terceira (16), quarta (8), quinta (4), semifinais (4 jogos) e final (1).",
    getNationalPlaces:()=>({status:"not-applicable",places:{}})
  });
}
