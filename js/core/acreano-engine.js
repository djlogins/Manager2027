import { acreano2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "acreano-2027";
const CLUBS = new Map(acreano2027Clubs.map(club => [club.id, club]));
const clone = value => JSON.parse(JSON.stringify(value));
const WINDOWS = ["2027-01-09","2027-01-16","2027-01-23","2027-01-30","2027-02-13","2027-02-20","2027-02-27"];
const KNOWN = new Map([
  ["atletico-acreano|santa-cruz-ac",["santa-cruz-ac","atletico-acreano","2027-01-09","15:30","Tonicão"]],
  ["placido-de-castro|rio-branco-ac",["rio-branco-ac","placido-de-castro","2027-01-12","17:00","Arena da Floresta"]],
  ["adesg|galvez",["galvez","adesg","2027-01-12","19:15","Arena da Floresta"]],
  ["atletico-acreano|independencia-ac",["independencia-ac","atletico-acreano","2027-01-16","15:30","Tonicão"]],
  ["adesg|rio-branco-ac",["adesg","rio-branco-ac","2027-01-16","17:45","Tonicão"]],
  ["galvez|humaita",["galvez","humaita","2027-01-17","16:00","Arena da Floresta"]],
  ["placido-de-castro|santa-cruz-ac",["santa-cruz-ac","placido-de-castro","2027-01-17","18:15","Arena da Floresta"]],
  ["adesg|placido-de-castro",["placido-de-castro","adesg","2027-01-23","15:30","Tonicão"]],
  ["humaita|placido-de-castro",["placido-de-castro","humaita","2027-01-30","15:30","Tonicão"]],
  ["independencia-ac|rio-branco-ac",["rio-branco-ac","independencia-ac","2027-02-13","15:30","Tonicão"]],
  ["galvez|rio-branco-ac",["rio-branco-ac","galvez","2027-02-20","15:30","Tonicão"]],
  ["rio-branco-ac|santa-cruz-ac",["santa-cruz-ac","rio-branco-ac","2027-02-27","15:30","Tonicão"]]
]);
const pairKey = (a,b) => [a,b].sort().join("|");
function makeFixture(id, phase, round, home, away, date, year, extra={}) {
  return {
    id:id.replaceAll("2027",String(year)), competitionId:COMPETITION_ID, phase, round, home, away,
    homeName:CLUBS.get(home)?.name??home, awayName:CLUBS.get(away)?.name??away,
    date:String(year)+date.slice(4), status:"scheduled", homeGoals:null, awayGoals:null,
    dateSource:extra.dateSource??"manager-generated",
    ...(extra.time?{time:extra.time}:{}), ...(extra.venue?{venue:extra.venue}:{}),
    ...(extra.neutral?{neutral:true}:{}), ...(extra.allowPenalties?{allowPenalties:true}:{}),
    ...(extra.dateWindow?{dateWindow:extra.dateWindow.map(value=>String(year)+value.slice(4))}:{})
  };
}
function firstFixtures(year) {
  const rotation=acreano2027Clubs.map(c=>c.id), matches=[];
  for(let round=0;round<7;round++){
    for(let i=0;i<4;i++){
      let home=rotation[i],away=rotation[7-i];
      if((round+i)%2===1)[home,away]=[away,home];
      const known=KNOWN.get(pairKey(home,away));
      if(known){home=known[0];away=known[1];}
      const index=matches.length, date=known?.[2]??WINDOWS[round];
      matches.push(makeFixture(`acreano-2027-first-${index+1}`,"first",round+1,home,away,date,year,{
        dateSource:known?"official-updated-table":"manager-generated-window",
        time:known?.[3]??undefined,venue:known?.[4]??undefined,
        dateWindow:known?undefined:[date,date]
      }));
    }
    rotation.splice(1,0,rotation.pop());
  }
  return matches;
}
const emptyRow=club=>({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap=results=>new Map(results.map(x=>[x.matchId,x]));
const scored=(results,m)=>{const r=results.get(m.id);return Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));};
function tableFor(matches,results) {
  const rows=new Map(acreano2027Clubs.map(c=>[c.id,emptyRow(c)]));
  for(const m of matches){const r=results.get(m.id);if(!r||!Number.isInteger(r.homeGoals)||!Number.isInteger(r.awayGoals))continue;
    const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;
    h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
    if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}
  }
  return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
}
function winner(m,results){const r=results.get(m.id);if(!r)return null;if(r.homeGoals>r.awayGoals)return {winner:m.home,loser:m.away};if(r.awayGoals>r.homeGoals)return {winner:m.away,loser:m.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:m.home,loser:m.away}:{winner:m.away,loser:m.home};return null;}
function twoLeg(first,second,results,seed){const a=results.get(first.id),b=results.get(second.id);if(!a||!b)return null;
  const homeGoals=a.homeGoals+b.awayGoals,awayGoals=a.awayGoals+b.homeGoals;
  if(homeGoals>awayGoals)return {winner:first.home,loser:first.away};if(awayGoals>homeGoals)return {winner:first.away,loser:first.home};
  return {winner:seed,loser:seed===first.home?first.away:first.home,decidedBy:"higher-seed"};
}
const state=(matches,results,done)=>!matches.length?"pending":matches.every(m=>scored(results,m))?(done&&!done()?"awaiting-tiebreak":"completed"):matches.some(m=>scored(results,m))?"in-progress":"scheduled";
const withResults=(matches,results)=>matches.map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})}));
export function createAcreanoSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
  function getProgress(){
    const results=resultMap(getResults()),standings=tableFor(first,results),firstComplete=first.every(m=>scored(results,m));
    let semis=[],semiWinners=[];
    if(firstComplete){
      const top=standings.slice(0,4).map(r=>r.clubId);
      semis=[
        makeFixture("acreano-2027-semi-1-leg-1","semifinal",8,top[2],top[0],"2027-03-06",seasonYear,{dateSource:"official-date",allowPenalties:true}),
        makeFixture("acreano-2027-semi-2-leg-1","semifinal",8,top[3],top[1],"2027-03-06",seasonYear,{dateSource:"official-date",allowPenalties:true}),
        makeFixture("acreano-2027-semi-1-leg-2","semifinal",9,top[0],top[2],"2027-03-13",seasonYear,{dateSource:"official-date",allowPenalties:true}),
        makeFixture("acreano-2027-semi-2-leg-2","semifinal",9,top[1],top[3],"2027-03-13",seasonYear,{dateSource:"official-date",allowPenalties:true})
      ];
      semiWinners=[twoLeg(semis[0],semis[2],results,top[0]),twoLeg(semis[1],semis[3],results,top[1])];
    }
    const semisComplete=semis.length===4&&semiWinners.every(Boolean);
    let final=[],third=[];
    if(semisComplete){
      final=[makeFixture("acreano-2027-final","final",10,semiWinners[0].winner,semiWinners[1].winner,"2027-03-22",seasonYear,{dateSource:"official-date",allowPenalties:true,neutral:true})];
      third=[makeFixture("acreano-2027-third-place","third-place",10,semiWinners[0].loser,semiWinners[1].loser,"2027-03-19",seasonYear,{dateSource:"official-date",allowPenalties:true})];
    }
    const champion=final.length?winner(final[0],results):null,thirdWinner=third.length?winner(third[0],results):null;
    const semiLosers=semisComplete?semiWinners.map(x=>x.loser):[];
    const finalRanking=champion&&thirdWinner?[champion.winner,champion.loser,thirdWinner.winner,thirdWinner.loser,...standings.slice(4).map(r=>r.clubId)]:null;
    const phases=[
      {id:"first",name:"1ª fase — turno único",state:state(first,results),matches:withResults(first,results),note:"Oito clubes em turno único: sete jogos por equipe e 28 partidas. Os quatro primeiros avançam às semifinais; os dois últimos são rebaixados."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:state(semis,results,()=>semisComplete),matches:withResults(semis,results),note:"1º x 4º e 2º x 3º. Os dois primeiros da fase classificatória têm vantagem de dois resultados iguais; empate nos critérios esportivos dá a vaga ao melhor colocado."},
      {id:"third-place",name:"Disputa do terceiro lugar",state:state(third,results),matches:withResults(third,results),note:"Os eliminados das semifinais disputam a terceira vaga acreana na Copa do Brasil 2028."},
      {id:"final",name:"Final — jogo único",state:state(final,results,()=>Boolean(champion)),matches:withResults(final,results),note:"Partida única; empate decidido nos pênaltis."}
    ];
    return {phases,firstPhaseComplete:firstComplete,qualified:firstComplete?standings.slice(0,4).map(r=>r.clubId):[],relegated:firstComplete?standings.slice(6).map(r=>r.clubId):null,champion:champion?.winner??null,runnerUp:champion?.loser??null,thirdPlace:thirdWinner?.winner??null,finalRanking,competitionComplete:Boolean(champion&&thirdWinner),firstPhaseStandings:standings,finalRankingTable:finalRanking?.map((clubId,i)=>({clubId,position:i+1}))??null};
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
  function recordMatchResult(matchId,input){const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};const results=resultMap(getResults());if(results.has(matchId)){const dependent=match.phase==="first"?["semifinal","third-place","final"]:match.phase==="semifinal"?["third-place","final"]:[];if(getAvailableMatches().some(m=>dependent.includes(m.phase)&&results.has(m.id)))return {ok:false,reason:"dependent-results-exist"};}return engine.record(match,input);}
  return Object.freeze({
    getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:acreano2027Clubs.map(c=>c.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:34,firstPhaseMatches:28,semifinalMatches:4,thirdPlaceMatches:1,finalMatches:1,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,34-getResults().length),clubs:8}),
    getRules:()=>({firstPhase:{type:"single-round-robin",clubs:8,rounds:7,matches:28,qualifiers:4,relegated:2},semifinal:{type:"two-legs",pairings:"1º x 4º; 2º x 3º",higherSeedAdvantageOnAggregateTie:true},thirdPlace:{type:"single-match",copaDoBrasil2028Place:3},final:{type:"single-match",penaltiesOnDraw:true}}),
    getNationalPlaces:()=>({status:"available-after-season",places:{copaDoBrasil2028:{clubs:getProgress().finalRanking?.slice(0,3)??[],thirdPlaceWinner:getProgress().thirdPlace??null}}}),
    getCoverage:()=>"Tabela da FFAC atualizada em 21/12/2026. Datas confirmadas preservadas para os jogos publicados; os demais confrontos usam janelas de calendário geradas pelo Manager2027 e identificadas como tal."
  });
}
