import { brasileiraoSerieD2027Clubs } from "../data/brazilian-national-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "brasileirao-serie-d-2027";
const clone = value => JSON.parse(JSON.stringify(value));
const seasonDate = (date, seasonYear) => String(seasonYear) + date.slice(4);
const FIRST_DATES = ["2027-04-04","2027-04-11","2027-04-18","2027-04-25","2027-05-02","2027-05-09","2027-05-16","2027-05-23","2027-05-30","2027-06-06"];
const PHASE_DATES = {
  second: ["2027-06-13","2027-07-11"],
  third: ["2027-07-18","2027-07-25"],
  fourth: ["2027-08-01","2027-08-08"],
  quarterfinal: ["2027-08-15","2027-08-22"],
  parallel: ["2027-08-29","2027-09-05"],
  final: ["2027-09-08","2027-09-12"]
};
const GROUP_IDS = [
  ["humaita","rio-branco-ac","santa-cruz-ac","manauara","manaus","bare"],
  ["santos-ap","sao-jose-ap","trem-ap","aguia-maraba","cameta","castanhal"],
  ["guapore","porto-velho","rondoniense","tocantinopolis","gas","tuna-luso"],
  ["ferroviario-ce","horizonte","iguatu","maracana","altos","atletico-pi"],
  ["iape","imperatriz","moto-club","sampaio-correa-ma","fluminense-pi","piaui"],
  ["campinense","serra-branca","sousa","treze","america-rn","potiguar"],
  ["csa","murici","confianca","desportiva-aracaju","itabaiana","sergipe"],
  ["jacuipense","jequie","juazeirense","decisao","maguary","retro"],
  ["brasiliense","capital-df","ceilandia","sobradinho","agro","anapolina"],
  ["aparecidense","crac","jataiense","luverdense","mixto","bataguassu"],
  ["porto-vitoria","rio-branco-vn","betim","bangu","capivariano","portuguesa-sp"],
  ["north","pouso-alegre","boavista","madureira","primavera","sao-jose-sp"],
  ["tombense","urt","nova-iguacu","portuguesa-rj","velo-clube","xv-piracicaba"],
  ["azuriz","cianorte","camboriu","joinville","brasil-pelotas","gramadense"],
  ["fc-cascavel","foz-do-iguacu","marcilio-dias","guarany-bage","novo-hamburgo","sao-jose-rs"],
  ["sao-joseense","santa-catarina","sao-luiz","ivinhema","operario-ms","uniao-to"]
];
const GROUP_NAMES = GROUP_IDS.map((_, index) => "A" + String(index + 1).padStart(2,"0"));
const CLUBS = new Map(brasileiraoSerieD2027Clubs.map(club => [club.id, club]));
const ALL_IDS = brasileiraoSerieD2027Clubs.map(club => club.id);
const PHASE_ORDER = ["first","second","third","fourth","quarterfinal","playoff","semifinal","final"];
const addDays = (date, days) => {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0,10);
};
function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 };
}
function compareRows(a,b) {
  return b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.redCards-b.redCards || a.yellowCards-b.yellowCards || a.clubName.localeCompare(b.clubName,"pt-BR");
}
function makeTable(clubIds, fixtures, results, headToHead = true, clubsById = CLUBS) {
  const rows = new Map(clubIds.map(id => [id,emptyRow(clubsById.get(id))]));
  for (const match of fixtures) {
    const result = results.get(match.id);
    if (!result) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (!home || !away) continue;
    home.played++; away.played++;
    home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
    home.yellowCards += result.homeYellowCards ?? 0; away.yellowCards += result.awayYellowCards ?? 0;
    home.redCards += result.homeRedCards ?? 0; away.redCards += result.awayRedCards ?? 0;
    if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
    else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
    else { home.draws++; away.draws++; home.points++; away.points++; }
  }
  const ranked = [...rows.values()].map(row => ({...row,goalDifference:row.goalsFor-row.goalsAgainst}));
  ranked.sort((a,b)=>{
    const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;
    if(basic)return basic;
    if(headToHead&&a.points===b.points){
      const direct=fixtures.filter(match=>[match.home,match.away].includes(a.clubId)&&[match.home,match.away].includes(b.clubId));
      if(direct.length===2&&direct.every(match=>results.has(match.id))){
        let ap=0,bp=0,ag=0,bg=0;
        for(const match of direct){
          const result=results.get(match.id),aHome=match.home===a.clubId;
          const af=aHome?result.homeGoals:result.awayGoals,bf=aHome?result.awayGoals:result.homeGoals;
          ag+=af;bg+=bf;
          if(af>bf)ap+=3;else if(af<bf)bp+=3;else{ap++;bp++;}
        }
        const directResult=bp-ap||bg-ag;
        if(directResult)return directResult;
      }
    }
    return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");
  });
  return ranked;
}
function roundRobinSix(groupId, ids, seasonYear) {
  const rotation=[...ids], rounds=[];
  for(let round=1;round<=5;round++){
    const games=[];
    for(let index=0;index<3;index++){
      let home=rotation[index],away=rotation[5-index];
      if((round+index)%2===0)[home,away]=[away,home];
      games.push({home,away});
    }
    rounds.push(games);
    rotation.splice(1,0,rotation.pop());
  }
  const matches=[];
  for(let leg=0;leg<2;leg++) rounds.forEach((games,index)=>games.forEach((game,matchIndex)=>{
    const round=index+1+leg*5;
    matches.push({
      id:COMPETITION_ID+"-"+seasonYear+"-"+groupId+"-r"+round+"-"+(matchIndex+1),
      competitionId:COMPETITION_ID,phase:"first",group:groupId,round,leg:leg+1,
      home:leg?game.away:game.home,away:leg?game.home:game.away,
      date:seasonDate(FIRST_DATES[round-1],seasonYear),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:"game-generated"
    });
  }));
  return matches;
}
function tieFixtures(phase,tieId,secondLegHome,secondLegAway,dates,seasonYear) {
  return [1,2].map(leg=>({
    id:COMPETITION_ID+"-"+seasonYear+"-"+tieId+"-L"+leg,
    competitionId:COMPETITION_ID,phase,tieId,leg,round:leg,allowPenalties:true,
    home:leg===1?secondLegAway:secondLegHome,
    away:leg===1?secondLegHome:secondLegAway,
    date:seasonDate(dates[leg-1],seasonYear),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:"game-generated"
  }));
}
export function createSerieDSeasonEngine({seasonYear=2027,savedResults=[],clubs=brasileiraoSerieD2027Clubs}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  if(!Array.isArray(clubs)||clubs.length!==96||clubs.some(club=>!club?.id||!club?.name)||new Set(clubs.map(club=>club.id)).size!==96)throw new TypeError("A Série D exige exatamente 96 clubes válidos.");
  const seasonClubs=clubs.map(club=>({...club}));
  const clubsById=new Map(seasonClubs.map(club=>[club.id,club]));
  const allIds=seasonClubs.map(club=>club.id);
  const buildDynamicGroups=()=>{
    const sorted=[...seasonClubs].sort((a,b)=>String(a.state??"").localeCompare(String(b.state??""))||a.id.localeCompare(b.id));
    const buckets=Array.from({length:16},()=>[]);
    for(let offset=0;offset<sorted.length;offset+=16){
      const row=sorted.slice(offset,offset+16);
      if((offset/16)%2===1)row.reverse();
      row.forEach((club,index)=>buckets[index].push(club.id));
    }
    return buckets;
  };
  const seasonGroupIds=seasonYear===2027&&seasonClubs.every(club=>CLUBS.has(club.id))?GROUP_IDS:buildDynamicGroups();
  const matchEngine=createMatchEngine(savedResults);
  const resultsById=()=>new Map(matchEngine.getResults().map(result=>[result.matchId,result]));
  const groups=()=>seasonGroupIds.map((clubIds,index)=>({id:GROUP_NAMES[index],name:"Grupo "+GROUP_NAMES[index],clubIds:[...clubIds]}));
  const firstFixtures=()=>groups().flatMap(group=>roundRobinSix(group.id,group.clubIds,seasonYear));
  const firstComplete=()=>{const r=resultsById();return firstFixtures().every(match=>r.has(match.id));};
  const firstStandings=groupId=>{const group=groups().find(item=>item.id===groupId);return group?makeTable(group.clubIds,firstFixtures().filter(match=>match.group===groupId),resultsById(),true,clubsById):[];};
  const campaignRanking=(ids,fixtures)=>{
    const ranked=makeTable(allIds,fixtures,resultsById(),false,clubsById);
    const byId=new Map(ranked.map(row=>[row.clubId,row]));
    return ids.map(id=>byId.get(id)).filter(Boolean).sort(compareRows);
  };
  const phase2=()=>{
    if(!firstComplete())return [];
    const fixtures=[];
    for(let pair=0;pair<8;pair++){
      const g1=groups()[pair*2],g2=groups()[pair*2+1],a=firstStandings(g1.id),b=firstStandings(g2.id);
      const ties=[
        [a[0].clubId,b[3].clubId],[b[1].clubId,a[2].clubId],
        [b[0].clubId,a[3].clubId],[a[1].clubId,b[2].clubId]
      ];
      ties.forEach(([higher,lower],index)=>fixtures.push(...tieFixtures("second","B"+String(pair*4+index+1).padStart(2,"0"),higher,lower,PHASE_DATES.second,seasonYear)));
    }
    return fixtures;
  };
  const tieOutcome=(tieId,fixtures,results)=>{
    const matches=fixtures.filter(match=>match.tieId===tieId).sort((a,b)=>a.leg-b.leg);
    if(matches.length!==2||!matches.every(match=>results.has(match.id)))return null;
    const [first,second]=matches, a=results.get(first.id),b=results.get(second.id);
    const firstClub=first.home,secondClub=first.away;
    const goals={[firstClub]:a.homeGoals+b.awayGoals,[secondClub]:a.awayGoals+b.homeGoals};
    if(goals[firstClub]!==goals[secondClub])return {winner:goals[firstClub]>goals[secondClub]?firstClub:secondClub,loser:goals[firstClub]>goals[secondClub]?secondClub:firstClub,decidedBy:"aggregate-goal-difference"};
    if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties){
      return {winner:b.homePenalties>b.awayPenalties?second.home:second.away,loser:b.homePenalties>b.awayPenalties?second.away:second.home,decidedBy:"penalties"};
    }
    return {awaitingPenalties:true};
  };
  const phaseComplete=(fixtures,results)=>fixtures.length>0&&[...new Set(fixtures.map(match=>match.tieId))].every(id=>Boolean(tieOutcome(id,fixtures,results)?.winner));
  const phase3=()=>{
    const f2=phase2(),r=resultsById();
    if(!phaseComplete(f2,r))return [];
    const links=[["B01","B06"],["B02","B05"],["B03","B08"],["B04","B07"],["B09","B14"],["B10","B13"],["B11","B16"],["B12","B15"],["B17","B22"],["B18","B21"],["B19","B24"],["B20","B23"],["B25","B30"],["B26","B29"],["B27","B32"],["B28","B31"]];
    return links.flatMap(([a,b],index)=>{
      const one=tieOutcome(a,f2,r).winner,two=tieOutcome(b,f2,r).winner;
      const ranked=campaignRanking([one,two],[...firstFixtures(),...f2]),secondHome=ranked[0].clubId;
      return tieFixtures("third","C"+String(index+1).padStart(2,"0"),secondHome,ranked[1].clubId,PHASE_DATES.third,seasonYear);
    });
  };
  const phase4=()=>{
    const f2=phase2(),f3=phase3(),r=resultsById();
    if(!phaseComplete(f3,r))return [];
    const links=[["C01","C06"],["C02","C05"],["C03","C08"],["C04","C07"],["C09","C14"],["C10","C13"],["C11","C16"],["C12","C15"]];
    return links.flatMap(([a,b],index)=>{
      const one=tieOutcome(a,f3,r).winner,two=tieOutcome(b,f3,r).winner;
      const ranked=campaignRanking([one,two],[...firstFixtures(),...f2,...f3]);
      return tieFixtures("fourth","D"+String(index+1).padStart(2,"0"),ranked[0].clubId,ranked[1].clubId,PHASE_DATES.fourth,seasonYear);
    });
  };
  const quarterfinals=()=>{
    const f2=phase2(),f3=phase3(),f4=phase4(),r=resultsById();
    if(!phaseComplete(f4,r))return [];
    const ids=[...new Set(f4.map(match=>match.tieId))].map(id=>tieOutcome(id,f4,r).winner);
    const ranked=campaignRanking(ids,[...firstFixtures(),...f2,...f3,...f4]),pairings=[[0,7],[3,4],[1,6],[2,5]];
    return pairings.flatMap(([a,b],index)=>tieFixtures("quarterfinal","E0"+(index+1),ranked[a].clubId,ranked[b].clubId,PHASE_DATES.quarterfinal,seasonYear));
  };
  const parallelPhases=()=>{
    const qf=quarterfinals(),r=resultsById();
    if(!phaseComplete(qf,r))return {playoff:[],semifinal:[]};
    const winners=[],losers=[];
    for(const id of ["E01","E02","E03","E04"]){const outcome=tieOutcome(id,qf,r);winners.push(outcome.winner);losers.push(outcome.loser);}
    const rankedW=campaignRanking(winners,[...firstFixtures(),...phase2(),...phase3(),...phase4(),...qf]),rankedL=campaignRanking(losers,[...firstFixtures(),...phase2(),...phase3(),...phase4(),...qf]);
    const semifinal=[
      ...tieFixtures("semifinal","F01",rankedW[0].clubId,rankedW[3].clubId,PHASE_DATES.parallel,seasonYear),
      ...tieFixtures("semifinal","F02",rankedW[1].clubId,rankedW[2].clubId,PHASE_DATES.parallel,seasonYear)
    ];
    const playoff=[
      ...tieFixtures("playoff","F03",rankedL[0].clubId,rankedL[3].clubId,PHASE_DATES.parallel,seasonYear),
      ...tieFixtures("playoff","F04",rankedL[1].clubId,rankedL[2].clubId,PHASE_DATES.parallel,seasonYear)
    ];
    return {playoff,semifinal};
  };
  const finalPhase=()=>{
    const {semifinal}=parallelPhases(),r=resultsById();
    if(!phaseComplete(semifinal,r))return [];
    const one=tieOutcome("F01",semifinal,r).winner,two=tieOutcome("F02",semifinal,r).winner;
    const ranked=campaignRanking([one,two],[...firstFixtures(),...phase2(),...phase3(),...phase4(),...quarterfinals(),...parallelPhases().semifinal]);
    return tieFixtures("final","G01",ranked[0].clubId,ranked[1].clubId,PHASE_DATES.final,seasonYear);
  };
  const getAllFixtures=()=>{
    const first=firstFixtures(),f2=phase2(),f3=phase3(),f4=phase4(),qf=quarterfinals(),parallel=parallelPhases(),final=finalPhase();
    return [...first,...f2,...f3,...f4,...qf,...parallel.playoff,...parallel.semifinal,...final];
  };
  const getFixtures=()=>{
    const r=resultsById();
    return getAllFixtures().map(match=>{
      const result=r.get(match.id);
      return result?{...match,...clone(result),status:"played"}:{...match};
    });
  };
  const getAvailableMatches=()=>getFixtures();
  const recordMatchResult=(matchId,input)=>{
    const fixtures=getAvailableMatches(),match=fixtures.find(item=>item.id===matchId);
    if(!match)return {ok:false,reason:"match-not-available"};
    const results=resultsById(),phaseIndex=PHASE_ORDER.indexOf(match.phase);
    const downstream=fixtures.filter(item=>PHASE_ORDER.indexOf(item.phase)>phaseIndex);
    if(downstream.some(item=>results.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    const sameTie=fixtures.filter(item=>item.tieId===match.tieId);
    if(match.tieId&&match.leg===1&&(input?.homePenalties!==undefined||input?.awayPenalties!==undefined))return {ok:false,reason:"penalties-only-after-second-leg"};
    if(match.tieId&&match.leg===2){
      const first=sameTie.find(item=>item.leg===1),firstResult=first?results.get(first.id):null;
      if(!firstResult)return {ok:false,reason:"first-leg-required"};
      const aggregateHome=firstResult.homeGoals+(input?.awayGoals??0);
      const aggregateAway=firstResult.awayGoals+(input?.homeGoals??0);
      const penaltiesProvided=input?.homePenalties!==undefined&&input?.awayPenalties!==undefined;
      if(aggregateHome===aggregateAway&&!penaltiesProvided)return {ok:false,reason:"penalties-required"};
      if(aggregateHome!==aggregateAway&&penaltiesProvided)return {ok:false,reason:"penalties-not-required"};
    }
    return matchEngine.record(match,input);
  };
  const getProgress=()=>{
    const r=resultsById(),first=firstFixtures(),f2=phase2(),f3=phase3(),f4=phase4(),qf=quarterfinals(),parallel=parallelPhases(),final=finalPhase();
    const firstDone=first.every(match=>r.has(match.id)),secondDone=phaseComplete(f2,r),thirdDone=phaseComplete(f3,r),fourthDone=phaseComplete(f4,r),qfDone=phaseComplete(qf,r);
    const qualifiedForNextSeason=secondDone?[...new Set(f3.flatMap(match=>[match.home,match.away]))]:[];
    const qualifiedFor2028D=seasonYear===2027?qualifiedForNextSeason:[];
    const playoffDone=phaseComplete(parallel.playoff,r),semiDone=phaseComplete(parallel.semifinal,r),finalDone=phaseComplete(final,r);
    const qfWinners=qfDone?["E01","E02","E03","E04"].map(id=>tieOutcome(id,qf,r).winner):[];
    const directPromoted=qfWinners;
    const playoffWinners=playoffDone?["F03","F04"].map(id=>tieOutcome(id,parallel.playoff,r).winner):[];
    const playoffLosers=playoffDone?["F03","F04"].map(id=>tieOutcome(id,parallel.playoff,r).loser):[];
    const promoted=[...directPromoted,...playoffWinners];
    const finalists=semiDone?["F01","F02"].map(id=>tieOutcome(id,parallel.semifinal,r).winner):[];
    const champion=finalDone?tieOutcome("G01",final,r).winner:null;
    const runnerUp=finalDone?tieOutcome("G01",final,r).loser:null;
    const state=(fixtures,done)=>!fixtures.length?"pending":done?"completed":fixtures.some(match=>r.has(match.id))?"in-progress":"scheduled";
    const matches=phase=>getFixtures().filter(match=>match.phase===phase);
    let finalRanking=null;
    if(finalDone){
      const qfLosers=["E01","E02","E03","E04"].map(id=>tieOutcome(id,qf,r).loser);
      const semiLosers=["F01","F02"].map(id=>tieOutcome(id,parallel.semifinal,r).loser);
      const allPlayed=getFixtures().filter(match=>match.phase!=="final");
      const allRanked=makeTable(allIds,allPlayed,r,false,clubsById),byId=new Map(allRanked.map(row=>[row.clubId,row]));
      const ordered=ids=>ids.sort((a,b)=>compareRows(byId.get(a),byId.get(b)));
      const r16Losers=ordered([...new Set(f4.map(match=>match.tieId))].map(id=>tieOutcome(id,f4,r).loser));
      const thirdLosers=ordered([...new Set(f3.map(match=>match.tieId))].map(id=>tieOutcome(id,f3,r).loser));
      const secondLosers=ordered([...new Set(f2.map(match=>match.tieId))].map(id=>tieOutcome(id,f2,r).loser));
      const firstLosers=ordered(firstDone?groups().flatMap(group=>firstStandings(group.id).slice(4).map(row=>row.clubId)):[]);
      finalRanking=[champion,runnerUp,...ordered(semiLosers),...ordered(playoffWinners),...ordered(playoffLosers),...r16Losers,...thirdLosers,...secondLosers,...firstLosers];
    }
    return {
      phases:[
        {id:"first",name:"1ª fase — 16 grupos de seis",state:state(first,firstDone),matches:matches("first"),groups:groups().map(group=>({...group,standings:firstStandings(group.id)})),qualified:firstDone?groups().flatMap(group=>firstStandings(group.id).slice(0,4).map(row=>row.clubId)):[]},
        {id:"second",name:"2ª fase — 64 clubes",state:state(f2,secondDone),matches:matches("second")},
        {id:"third",name:"3ª fase — 32 clubes",state:state(f3,thirdDone),matches:matches("third"),qualifiedForNextSeason,qualifiedFor2028D},
        {id:"fourth",name:"4ª fase — oitavas de final",state:state(f4,fourthDone),matches:matches("fourth")},
        {id:"quarterfinal",name:"5ª fase — quartas de final",state:state(qf,qfDone),matches:matches("quarterfinal"),directPromoted},
        {id:"playoff",name:"Playoffs de acesso",state:state(parallel.playoff,playoffDone),matches:matches("playoff"),promoted:playoffWinners},
        {id:"semifinal",name:"6ª fase — semifinais",state:state(parallel.semifinal,semiDone),matches:matches("semifinal"),promoted:directPromoted},
        {id:"final",name:"7ª fase — final",state:state(final,finalDone),matches:matches("final"),champion,runnerUp}
      ],
      firstPhaseComplete:firstDone,secondPhaseComplete:secondDone,thirdPhaseComplete:thirdDone,
      qualifiedFor2028D,qualifiedForNextSeason,promoted,finalists,champion,runnerUp,finalRanking,
      competitionComplete:finalDone,matchesPlayed:r.size,totalMatches:610,
      note:"Formato projetado a partir do REC Série D 2026; confirmar o REC 2027 quando publicado."
    };
  };
  const getTopScorers=(limit=10)=>{
    const scorers=new Map();
    for(const result of matchEngine.getResults())for(const event of result.simulation?.events??[]){
      if(!["goal","gol"].includes(event.type)||!event.playerId)continue;
      const row=scorers.get(event.playerId)??{playerId:event.playerId,playerName:event.playerName??"Jogador",clubId:event.teamId??null,clubName:event.teamName??event.teamId??"Clube",goals:0};
      row.goals++;scorers.set(event.playerId,row);
    }
    return [...scorers.values()].sort((a,b)=>b.goals-a.goals||a.playerName.localeCompare(b.playerName,"pt-BR")).slice(0,limit).map(clone);
  };
  const getStatistics=()=>{
    const recorded=matchEngine.getResults(),goals=recorded.reduce((sum,result)=>sum+result.homeGoals+result.awayGoals,0);
    return {totalMatches:610,matchesPlayed:recorded.length,simulatedMatches:recorded.filter(result=>result.simulation).length,goals,averageGoalsPerMatch:recorded.length?Math.round(goals/recorded.length*100)/100:0,yellowCards:recorded.reduce((sum,result)=>sum+(result.homeYellowCards??0)+(result.awayYellowCards??0),0),redCards:recorded.reduce((sum,result)=>sum+(result.homeRedCards??0)+(result.awayRedCards??0),0),shots:0,shotsOnTarget:0,corners:0};
  };
  return Object.freeze({
    getFixtures,getAvailableMatches,recordMatchResult,getResults:()=>matchEngine.getResults(),getProgress,
    getGroups:()=>groups(),getStandings:groupId=>groupId?firstStandings(groupId):groups().flatMap(group=>firstStandings(group.id)),
    getTopScorers,getStatistics,
    getRules:()=>({participants:96,groups:16,clubsPerGroup:6,firstPhaseRounds:10,firstPhaseMatches:480,qualifiers:64,knockoutPhases:7,playoffPlaces:2,semifinalPlaces:4,promotionPlaces:6,totalMatches:610}),
    getNationalPlaces:()=>{const progress=getProgress();return {status:"registered-season-rules",competitionId:COMPETITION_ID,qualifiedForNextSeason:progress.qualifiedForNextSeason,...(seasonYear===2027?{qualifiedFor2028D:progress.qualifiedFor2028D}:{}),promotedToSerieC:progress.promoted,championForCopaDoBrasilThirdPhase:progress.champion};},
    getCoverage:()=>"96 clubes; 16 grupos de seis; 480 jogos na primeira fase; mata-mata em ida e volta; quatro acessos diretos pelas semifinais e duas vagas via playoffs."
  });
}
