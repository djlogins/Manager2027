// Progressão automática das fases eliminatórias e paralelas dos estaduais 2027.
// Resultados devem chegar em results como { matchId, homeGoals, awayGoals, homePenalties?, awayPenalties? }.
function addDays(date, days) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0,10);
}
function fixture(id, phase, round, home, away, date, leg = 1, seasonYear = 2027) {
  return { id: String(id).replaceAll("2027", String(seasonYear)), phase, round, home, away, date, leg, status: "scheduled", homeGoals: null, awayGoals: null, dateSource: "game-generated" };
}
function resultMap(results) { return new Map(results.map(item => [item.matchId, item])); }
function singleWinner(match, results) {
  const result = results.get(match.id);
  if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) return null;
  if (result.homeGoals > result.awayGoals) return { winner: match.home, loser: match.away };
  if (result.awayGoals > result.homeGoals) return { winner: match.away, loser: match.home };
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
    return result.homePenalties > result.awayPenalties
      ? { winner: match.home, loser: match.away }
      : { winner: match.away, loser: match.home };
  }
  return null;
}
function twoLegWinner(first, second, results, tieMode = "points-goals") {
  const a = results.get(first.id), b = results.get(second.id);
  if (!a || !b || !Number.isInteger(a.homeGoals) || !Number.isInteger(a.awayGoals) || !Number.isInteger(b.homeGoals) || !Number.isInteger(b.awayGoals)) return null;
  const points = { [first.home]: 0, [first.away]: 0 };
  const clubs = [first.home, first.away];
  for (const [match, result] of [[first,a],[second,b]]) {
    const home = match.home, away = match.away;
    if (result.homeGoals > result.awayGoals) points[home] += 3;
    else if (result.homeGoals < result.awayGoals) points[away] += 3;
    else { points[home]++; points[away]++; }
  }
  let winner = null;
  if (points[clubs[0]] !== points[clubs[1]]) winner = points[clubs[0]] > points[clubs[1]] ? clubs[0] : clubs[1];
  if (!winner && tieMode === "points-goals") {
    const goals = { [clubs[0]]: 0, [clubs[1]]: 0 };
    for (const [match,result] of [[first,a],[second,b]]) {
      goals[match.home] += result.homeGoals; goals[match.away] += result.awayGoals;
    }
    if (goals[clubs[0]] !== goals[clubs[1]]) winner = goals[clubs[0]] > goals[clubs[1]] ? clubs[0] : clubs[1];
  }
  if (!winner && Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
    winner = b.homePenalties > b.awayPenalties ? second.home : second.away;
  }
  return winner ? { winner, loser: clubs.find(id => id !== winner) } : null;
}
function hasScore(results, matchId) {
  const result=results.get(matchId);
  return Boolean(result&&Number.isInteger(result.homeGoals)&&Number.isInteger(result.awayGoals));
}
function phaseState(matches, results, resolver = null) {
  if (!matches.length) return "pending";
  if (matches.every(match => hasScore(results,match.id))) return resolver ? (resolver() ? "completed" : "awaiting-tiebreak") : "completed";
  return matches.some(match => hasScore(results,match.id)) ? "in-progress" : "scheduled";
}
function rankByCampaign(rows, qfMatches, results) {
  const points = new Map(rows.map(row => [row.clubId, row.points]));
  const wins = new Map(rows.map(row => [row.clubId, row.wins]));
  const gf = new Map(rows.map(row => [row.clubId, row.goalsFor]));
  const ga = new Map(rows.map(row => [row.clubId, row.goalsAgainst]));
  const yellow = new Map(rows.map(row => [row.clubId, row.yellowCards ?? 0]));
  const red = new Map(rows.map(row => [row.clubId, row.redCards ?? 0]));
  for (const match of qfMatches) {
    const result = results.get(match.id);
    if (!result) continue;
    const h=match.home,a=match.away;
    gf.set(h,(gf.get(h)??0)+result.homeGoals); ga.set(h,(ga.get(h)??0)+result.awayGoals);
    gf.set(a,(gf.get(a)??0)+result.awayGoals); ga.set(a,(ga.get(a)??0)+result.homeGoals);
    yellow.set(h,(yellow.get(h)??0)+Number(result.homeYellowCards??0)); yellow.set(a,(yellow.get(a)??0)+Number(result.awayYellowCards??0));
    red.set(h,(red.get(h)??0)+Number(result.homeRedCards??0)); red.set(a,(red.get(a)??0)+Number(result.awayRedCards??0));
    if(result.homeGoals>result.awayGoals){points.set(h,(points.get(h)??0)+3);wins.set(h,(wins.get(h)??0)+1);}
    else if(result.awayGoals>result.homeGoals){points.set(a,(points.get(a)??0)+3);wins.set(a,(wins.get(a)??0)+1);}
    else {points.set(h,(points.get(h)??0)+1);points.set(a,(points.get(a)??0)+1);}
  }
  return rows.map(row=>({...row,points:points.get(row.clubId)??row.points,wins:wins.get(row.clubId)??row.wins,goalsFor:gf.get(row.clubId)??row.goalsFor,redCards:red.get(row.clubId)??row.redCards,yellowCards:yellow.get(row.clubId)??row.yellowCards,goalDifference:(gf.get(row.clubId)??row.goalsFor)-(ga.get(row.clubId)??row.goalsAgainst)}))
    .sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
}

function shiftDateForAmapa(seasonYear, monthDay) { return String(seasonYear) + "-" + monthDay; }
function twoLegWinnerWithSeedAdvantage(first, second, results, higherSeed) {
  const a = results.get(first.id), b = results.get(second.id);
  if (!a || !b || !Number.isInteger(a.homeGoals) || !Number.isInteger(a.awayGoals) || !Number.isInteger(b.homeGoals) || !Number.isInteger(b.awayGoals)) return null;
  const goals = { [first.home]: 0, [first.away]: 0 };
  goals[first.home] += a.homeGoals; goals[first.away] += a.awayGoals;
  goals[second.home] += b.homeGoals; goals[second.away] += b.awayGoals;
  const other = first.home === higherSeed ? first.away : first.home;
  if (goals[higherSeed] === goals[other]) return { winner: higherSeed, loser: other, decidedBy: "higher-seed" };
  const winner = goals[higherSeed] > goals[other] ? higherSeed : other;
  return { winner, loser: winner === higherSeed ? other : higherSeed, decidedBy: "aggregate" };
}

function roundRobinDouble(clubIds, startDate, seasonYear = 2027) {
  const first = [
    [[0,1],[2,3]], [[0,2],[1,3]], [[0,3],[1,2]]
  ];
  const rounds=[];
  for(let r=0;r<first.length;r++){
    const matches=first[r].map(([a,b],i)=>fixture(`carioca-2027-grupox-${r+1}-${i+1}`,"grupo-x",r+1,clubIds[a],clubIds[b],addDays(startDate,r*4),1,seasonYear));
    rounds.push(...matches);
  }
  for(let r=0;r<first.length;r++){
    const matches=first[r].map(([a,b],i)=>fixture(`carioca-2027-grupox-${r+4}-${i+1}`,"grupo-x",r+4,clubIds[b],clubIds[a],addDays(startDate,(r+3)*4),1,seasonYear));
    rounds.push(...matches);
  }
  return rounds;
}
export function buildCompetitionProgress({ competitionId, seasonYear = 2027, firstPhaseFixtures, overallStandings, groupStandings = {}, results = [], finalFormat = null }) {
  const seasonId = id => String(id).replaceAll("2027", String(seasonYear));
  const makeFixture = (id, phase, round, home, away, date, leg = 1) =>
    fixture(id, phase, round, home, away, date, leg, seasonYear);
  const resultById=resultMap(results);
  const lastDate=firstPhaseFixtures.reduce((max,m)=>m.date>max?m.date:max,`${seasonYear}-01-01`);
  const baseDate=addDays(lastDate,4);
  const firstComplete=firstPhaseFixtures.length>0&&firstPhaseFixtures.every(match=>hasScore(resultById,match.id));
  const phases=[];
  const addPhase=(id,name,matches,extra={})=>phases.push({id,name,matches,state:matches.length?phaseState(matches,resultById):"pending",...extra});
  if(competitionId==="amapaense-2027") {
    const table=overallStandings;
    if(!firstComplete) {
      addPhase("semifinals","Semifinais",[],{note:"Os quatro semifinalistas serão definidos ao fim das sete rodadas."});
      addPhase("final","Final",[],{note:"Aguardando as semifinais."});
      return { phases, firstPhaseComplete:false, qualified:[], relegated:null, champion:null, finalRanking:null, competitionComplete:false };
    }
    const qualified=table.slice(0,4);
    const semi1=[
      makeFixture("amapa-2027-semi-1-leg-1","semifinal",1,qualified[3]?.clubId,qualified[0]?.clubId,shiftDateForAmapa(seasonYear,"03-13")),
      makeFixture("amapa-2027-semi-1-leg-2","semifinal",2,qualified[0]?.clubId,qualified[3]?.clubId,shiftDateForAmapa(seasonYear,"03-18"),2)
    ];
    const semi2=[
      makeFixture("amapa-2027-semi-2-leg-1","semifinal",1,qualified[2]?.clubId,qualified[1]?.clubId,shiftDateForAmapa(seasonYear,"03-15")),
      makeFixture("amapa-2027-semi-2-leg-2","semifinal",2,qualified[1]?.clubId,qualified[2]?.clubId,shiftDateForAmapa(seasonYear,"03-20"),2)
    ];
    const semi1Winner=twoLegWinnerWithSeedAdvantage(semi1[0],semi1[1],resultById,qualified[0]?.clubId);
    const semi2Winner=twoLegWinnerWithSeedAdvantage(semi2[0],semi2[1],resultById,qualified[1]?.clubId);
    const semis=[...semi1,...semi2];
    addPhase("semifinals","Semifinais",semis,{state:phaseState(semis,resultById,()=>Boolean(semi1Winner&&semi2Winner)),format:"two-legs"});
    let final=[];
    let finalDecision=null;
    if(semi1Winner&&semi2Winner) {
      final=[makeFixture("amapa-2027-final","final",1,semi1Winner.winner,semi2Winner.winner,shiftDateForAmapa(seasonYear,"03-27"))];
      finalDecision=singleWinner(final[0],resultById);
      addPhase("final","Final",final,{state:phaseState(final,resultById,()=>Boolean(finalDecision)),champion:finalDecision?.winner??null,format:"single"});
    } else addPhase("final","Final",[],{note:"Aguardando a definição dos finalistas."});
    const semifinalLosers=[semi1Winner?.loser,semi2Winner?.loser].filter(Boolean).sort((a,b)=>{
      const ia=table.findIndex(row=>row.clubId===a),ib=table.findIndex(row=>row.clubId===b); return ia-ib;
    });
    const relegated=table.slice(-2).map(row=>row.clubId);
    const finalRanking=finalDecision
      ? [finalDecision.winner,finalDecision.loser,...semifinalLosers,...table.slice(4).map(row=>row.clubId)]
      : null;
    return { phases, firstPhaseComplete:true, qualified:qualified.map(row=>row.clubId), relegated, champion:finalDecision?.winner??null, finalRanking, competitionComplete:Boolean(finalRanking) };
  }
  if(!firstComplete){
    if(competitionId==="carioca-2027") addPhase("grupo-x","Grupo X",[],{note:"Os quatro clubes de 5º e 6º lugares serão definidos ao fim da Taça Guanabara."});
    addPhase("quarterfinals","Quartas de final",[],{note:"Aguardando o encerramento da primeira fase."});
    return { phases, firstPhaseComplete:false, relegated:null, champion:null };
  }
  if(competitionId==="carioca-2027"){
    const A=groupStandings.A??[],B=groupStandings.B??[];
    const topA=A.slice(0,4),topB=B.slice(0,4),bottom=[...A.slice(4),...B.slice(4)];
    const compareGroupCampaign=(clubX,clubY)=>{
      const locate=clubId=>{
        const ai=A.findIndex(row=>row.clubId===clubId),bi=B.findIndex(row=>row.clubId===clubId);
        return ai>=0?{place:ai+1,row:A[ai]}:{place:bi+1,row:B[bi]};
      };
      const x=locate(clubX),y=locate(clubY);
      let diff=x.place-y.place;
      if(diff)return diff;
      diff=y.row.points-x.row.points||y.row.wins-x.row.wins||y.row.goalDifference-x.row.goalDifference||y.row.goalsFor-x.row.goalsFor;
      if(diff)return diff;
      const direct=firstPhaseFixtures.find(match=>[match.home,match.away].includes(clubX)&&[match.home,match.away].includes(clubY));
      const directResult=direct?resultById.get(direct.id):null;
      if(directResult&&directResult.homeGoals!==directResult.awayGoals){
        const xGoals=direct.home===clubX?directResult.homeGoals:directResult.awayGoals;
        const yGoals=direct.home===clubY?directResult.homeGoals:directResult.awayGoals;
        diff=yGoals-xGoals;
      }
      if(diff)return diff;
      return (x.row.yellowCards+x.row.redCards*3)-(y.row.yellowCards+y.row.redCards*3)||x.row.redCards-y.row.redCards||String(clubX).localeCompare(String(clubY));
    };
    const leaderA=A[0],leaderB=B[0];
    let tacaGuanabaraChampion=null;
    if(leaderA&&leaderB){
      let comparison=leaderB.points-leaderA.points||leaderB.wins-leaderA.wins||leaderB.goalDifference-leaderA.goalDifference||leaderB.goalsFor-leaderA.goalsFor;
      if(!comparison){
        const direct=firstPhaseFixtures.find(match=>[match.home,match.away].includes(leaderA.clubId)&&[match.home,match.away].includes(leaderB.clubId));
        const directResult=direct?resultById.get(direct.id):null;
        if(directResult&&directResult.homeGoals!==directResult.awayGoals){
          const aGoals=direct.home===leaderA.clubId?directResult.homeGoals:directResult.awayGoals;
          const bGoals=direct.home===leaderB.clubId?directResult.homeGoals:directResult.awayGoals;
          comparison=bGoals-aGoals;
        }
      }
      if(!comparison) comparison=(leaderA.yellowCards+leaderA.redCards*3)-(leaderB.yellowCards+leaderB.redCards*3)||leaderA.redCards-leaderB.redCards;
      tacaGuanabaraChampion=comparison<0?leaderA.clubId:comparison>0?leaderB.clubId:leaderA.clubId;
    }
    const qf=[
      makeFixture("carioca-2027-qf-C","quartas",1,topA[0]?.clubId,topA[3]?.clubId,baseDate),
      makeFixture("carioca-2027-qf-D","quartas",1,topB[0]?.clubId,topB[3]?.clubId,baseDate),
      makeFixture("carioca-2027-qf-E","quartas",1,topA[1]?.clubId,topA[2]?.clubId,baseDate),
      makeFixture("carioca-2027-qf-F","quartas",1,topB[1]?.clubId,topB[2]?.clubId,baseDate)
    ];
    const groupX=roundRobinDouble(bottom.map(x=>x.clubId),addDays(baseDate,3),seasonYear);
    addPhase("grupo-x","Grupo X",groupX,{note:"Turno e returno entre os quatro clubes; o último colocado será rebaixado."});
    const qfW=qf.map(m=>singleWinner(m,resultById));
    let cariocaSemiWinners=[];
    let rioSemiWinners=[];
    addPhase("quarterfinals","Quartas de final",qf,{state:phaseState(qf,resultById,()=>qfW.every(Boolean))});
    if(qfW.every(Boolean)){
      const byId=Object.fromEntries(qf.map((m,i)=>[m.id,qfW[i]]));
      const semi=[["G",byId[seasonId("carioca-2027-qf-C")].winner,byId[seasonId("carioca-2027-qf-E")].winner],["H",byId[seasonId("carioca-2027-qf-D")].winner,byId[seasonId("carioca-2027-qf-F")].winner]].flatMap(([key,h,a],i)=>[
        makeFixture(`carioca-2027-semi-${key}-1`,"semifinal",1,a,h,addDays(baseDate,5)),
        makeFixture(`carioca-2027-semi-${key}-2`,"semifinal",2,h,a,addDays(baseDate,9),2)
      ]);
      const rio=[["J",byId[seasonId("carioca-2027-qf-C")].loser,byId[seasonId("carioca-2027-qf-E")].loser],["K",byId[seasonId("carioca-2027-qf-D")].loser,byId[seasonId("carioca-2027-qf-F")].loser]].flatMap(([key,h,a])=>[
        makeFixture(`carioca-2027-rio-${key}-1`,"taca-rio",1,a,h,addDays(baseDate,5)),
        makeFixture(`carioca-2027-rio-${key}-2`,"taca-rio",2,h,a,addDays(baseDate,9),2)
      ]);
      cariocaSemiWinners=["G","H"].map(key=>twoLegWinner(semi.find(m=>m.id===seasonId(`carioca-2027-semi-${key}-1`)),semi.find(m=>m.id===seasonId(`carioca-2027-semi-${key}-2`)),resultById));
      rioSemiWinners=["J","K"].map(key=>twoLegWinner(rio.find(m=>m.id===seasonId(`carioca-2027-rio-${key}-1`)),rio.find(m=>m.id===seasonId(`carioca-2027-rio-${key}-2`)),resultById));
      addPhase("semifinals","Semifinais do Carioca",semi,{state:phaseState(semi,resultById,()=>cariocaSemiWinners.every(Boolean))});
      addPhase("taca-rio-semifinals","Semifinais da Taça Rio",rio,{state:phaseState(rio,resultById,()=>rioSemiWinners.every(Boolean))});
      if(cariocaSemiWinners.every(Boolean)){
        const finalists=[cariocaSemiWinners[0].winner,cariocaSemiWinners[1].winner].sort(compareGroupCampaign);
        const final=[makeFixture("carioca-2027-final","final",1,finalists[0],finalists[1],addDays(baseDate,13))];
        addPhase("final","Final do Carioca",final,{state:phaseState(final,resultById,()=>Boolean(singleWinner(final[0],resultById))),champion:singleWinner(final[0],resultById)?.winner??null});
      } else addPhase("final","Final do Carioca",[]);
      if(rioSemiWinners.every(Boolean)){
        const rioFinalists=[rioSemiWinners[0].winner,rioSemiWinners[1].winner].sort(compareGroupCampaign);
        const final=[makeFixture("carioca-2027-rio-final","taca-rio-final",1,rioFinalists[0],rioFinalists[1],addDays(baseDate,13))];
        addPhase("taca-rio-final","Final da Taça Rio",final,{state:phaseState(final,resultById,()=>Boolean(singleWinner(final[0],resultById))),champion:singleWinner(final[0],resultById)?.winner??null});
      } else addPhase("taca-rio-final","Final da Taça Rio",[]);
    } else {
      addPhase("semifinals","Semifinais do Carioca",[]);
      addPhase("taca-rio-semifinals","Semifinais da Taça Rio",[]);
      addPhase("final","Final do Carioca",[]);
      addPhase("taca-rio-final","Final da Taça Rio",[]);
    }
    const groupXRows=bottom.map(row=>row.clubId);
    const groupXTable=new Map(bottom.map(row=>[row.clubId,{clubId:row.clubId,clubName:row.clubName,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,yellowCards:0,redCards:0,points:0}]));
    for(const match of groupX){
      const result=resultById.get(match.id);
      if(!result||!Number.isInteger(result.homeGoals)||!Number.isInteger(result.awayGoals)) continue;
      const h=groupXTable.get(match.home),a=groupXTable.get(match.away);
      if(!h||!a) continue;
      h.played++;a.played++;h.goalsFor+=result.homeGoals;h.goalsAgainst+=result.awayGoals;a.goalsFor+=result.awayGoals;a.goalsAgainst+=result.homeGoals;
      h.yellowCards+=Number(result.homeYellowCards??0);a.yellowCards+=Number(result.awayYellowCards??0);
      h.redCards+=Number(result.homeRedCards??0);a.redCards+=Number(result.awayRedCards??0);
      if(result.homeGoals>result.awayGoals){h.wins++;h.points+=3;a.losses++;}
      else if(result.homeGoals<result.awayGoals){a.wins++;a.points+=3;h.losses++;}
      else{h.draws++;a.draws++;h.points++;a.points++;}
    }
    const groupXStandings=[...groupXTable.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst})).sort((a,b)=>{
      const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;
      if(basic)return basic;
      const direct=groupX.filter(match=>[match.home,match.away].includes(a.clubId)&&[match.home,match.away].includes(b.clubId));
      let aDirect=0,bDirect=0;
      for(const match of direct){const result=resultById.get(match.id);if(!result)continue;
        const aGoals=match.home===a.clubId?result.homeGoals:result.awayGoals;
        const bGoals=match.home===b.clubId?result.homeGoals:result.awayGoals;
        if(aGoals>bGoals)aDirect+=3;else if(aGoals<bGoals)bDirect+=3;else{aDirect++;bDirect++;}
      }
      return bDirect-aDirect||(a.yellowCards+a.redCards*3)-(b.yellowCards+b.redCards*3)||a.redCards-b.redCards||a.clubName.localeCompare(b.clubName,"pt-BR");
    });
    const groupXComplete=groupX.every(match=>hasScore(resultById,match.id));
    const relegated=groupXComplete?groupXStandings[groupXStandings.length-1]?.clubId??null:null;
    const mainFinalDecision=phases.find(phase=>phase.id==="final")?.matches[0] ? singleWinner(phases.find(phase=>phase.id==="final").matches[0],resultById) : null;
    const rioFinalDecision=phases.find(phase=>phase.id==="taca-rio-final")?.matches[0] ? singleWinner(phases.find(phase=>phase.id==="taca-rio-final").matches[0],resultById) : null;
    const cariocaSemiLosers=cariocaSemiWinners.filter(Boolean).map(item=>item.loser).sort(compareGroupCampaign);
    const rioSemiLosers=rioSemiWinners.filter(Boolean).map(item=>item.loser).sort(compareGroupCampaign);
    const finalRanking=groupXComplete&&mainFinalDecision&&rioFinalDecision&&cariocaSemiLosers.length===2&&rioSemiLosers.length===2
      ? [mainFinalDecision.winner,mainFinalDecision.loser,...cariocaSemiLosers,rioFinalDecision.winner,rioFinalDecision.loser,...rioSemiLosers,...groupXStandings.map(row=>row.clubId)]
      : null;
    const groupXPhase=phases.find(phase=>phase.id==="grupo-x");
    if(groupXPhase)groupXPhase.standings=groupXStandings;
    return {phases,firstPhaseComplete:true,qualified:[...topA.slice(0,4),...topB.slice(0,4)].map(x=>x.clubId),groupXClubs:groupXRows,groupXStandings,relegated,tacaGuanabaraChampion,tacaRioChampion:phases.find(p=>p.id==="taca-rio-final")?.champion??null,champion:phases.find(p=>p.id==="final")?.champion??null,finalRanking,competitionComplete:Boolean(finalRanking)};
  }
  const table=overallStandings;
  const qualified=table.slice(0,8);
  const qf=[
    makeFixture("paulista-2027-qf-A","quartas",1,qualified[0]?.clubId,qualified[7]?.clubId,baseDate),
    makeFixture("paulista-2027-qf-B","quartas",1,qualified[1]?.clubId,qualified[6]?.clubId,baseDate),
    makeFixture("paulista-2027-qf-C","quartas",1,qualified[2]?.clubId,qualified[5]?.clubId,baseDate),
    makeFixture("paulista-2027-qf-D","quartas",1,qualified[3]?.clubId,qualified[4]?.clubId,baseDate)
  ];
  const qfW=qf.map(m=>singleWinner(m,resultById));
  let paulistaSemiWinners=[];
  let paulistaSemiMatches=[];
  addPhase("quarterfinals","Quartas de final",qf,{state:phaseState(qf,resultById,()=>qfW.every(Boolean))});
  if(qfW.every(Boolean)){
    const winners=qfW.map(x=>x.winner);
    const campaign=rankByCampaign(table.filter(x=>winners.includes(x.clubId)),qf,resultById);
    const semi=[
      makeFixture("paulista-2027-semi-E","semifinal",1,campaign[0]?.clubId,campaign[3]?.clubId,addDays(baseDate,5)),
      makeFixture("paulista-2027-semi-F","semifinal",1,campaign[1]?.clubId,campaign[2]?.clubId,addDays(baseDate,5))
    ];
    paulistaSemiMatches=semi;
    paulistaSemiWinners=semi.map(m=>singleWinner(m,resultById));
    addPhase("semifinals","Semifinais",semi,{state:phaseState(semi,resultById,()=>paulistaSemiWinners.every(Boolean))});
    if(paulistaSemiWinners.every(Boolean)){
      if(finalFormat==="single"||finalFormat==="two-legs"){
        const finalists=paulistaSemiWinners.map(x=>x.winner);
        const finalCampaign=rankByCampaign(table.filter(x=>finalists.includes(x.clubId)),[...qf,...semi],resultById);
        const finalHome=finalCampaign[0]?.clubId, finalAway=finalCampaign[1]?.clubId;
        const final=finalFormat==="single"
          ? [makeFixture("paulista-2027-final-single","final",1,finalHome,finalAway,addDays(baseDate,9))]
          : [
              makeFixture("paulista-2027-final-1","final",1,finalAway,finalHome,addDays(baseDate,9)),
              makeFixture("paulista-2027-final-2","final",2,finalHome,finalAway,addDays(baseDate,13),2)
            ];
        const finalWinner=finalFormat==="single"
          ? singleWinner(final[0],resultById)?.winner??null
          : twoLegWinner(final[0],final[1],resultById,"points-only")?.winner??null;
        const finalResolved=finalFormat==="single"
          ? Boolean(singleWinner(final[0],resultById))
          : Boolean(twoLegWinner(final[0],final[1],resultById,"points-only"));
        addPhase("final","Final do Paulistão",final,{state:phaseState(final,resultById,()=>finalResolved),format:finalFormat,champion:finalWinner});
      } else {
        addPhase("final","Final do Paulistão",[],{note:"Aguardando definição oficial da FPF e da CBF sobre final em partida única ou ida e volta."});
      }
    } else addPhase("final","Final do Paulistão",[]);
  } else {
    addPhase("semifinals","Semifinais",[]);
    addPhase("final","Final do Paulistão",[]);
  }
  const finalMatches=phases.find(phase=>phase.id==="final")?.matches??[];
  const finalDecision=finalMatches.length===1
    ? singleWinner(finalMatches[0],resultById)
    : finalMatches.length===2
      ? twoLegWinner(finalMatches[0],finalMatches[1],resultById,"points-only")
      : null;
  const semiLoserIds=paulistaSemiWinners.filter(Boolean).map(item=>item.loser);
  const qfLoserIds=qfW.filter(Boolean).map(item=>item.loser);
  const semiLosersRanked=rankByCampaign(table.filter(row=>semiLoserIds.includes(row.clubId)),[...qf,...paulistaSemiMatches],resultById).map(row=>row.clubId);
  const qfLosersRanked=rankByCampaign(table.filter(row=>qfLoserIds.includes(row.clubId)),qf,resultById).map(row=>row.clubId);
  const finalRanking=finalDecision&&qfW.every(Boolean)&&paulistaSemiWinners.length===2&&paulistaSemiWinners.every(Boolean)
    ? [finalDecision.winner,finalDecision.loser,...semiLosersRanked,...qfLosersRanked,...table.slice(8).map(row=>row.clubId)]
    : null;
  return {phases,firstPhaseComplete:true,qualified:qualified.map(x=>x.clubId),relegated:table.slice(-2).map(x=>x.clubId),champion:phases.find(p=>p.id==="final")?.champion??null,finalRanking,competitionComplete:Boolean(finalRanking)};
}
