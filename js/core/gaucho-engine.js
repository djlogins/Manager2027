import { gaucho2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "gaucho-2027";
const CLUBS = new Map(gaucho2027Clubs.map(club => [club.id, club]));
const GROUPS = Object.freeze({
  A: ["gremio", "caxias", "guarany-bage", "passo-fundo", "monsoon", "sao-jose-rs"],
  B: ["internacional", "juventude", "brasil-pelotas", "ypiranga-rs", "novo-hamburgo", "sao-luiz"]
});
const FIRST_ROUNDS = [
  [["sao-jose-rs","internacional","Porto Alegre","Francisco Novelletto"],["gremio","ypiranga-rs","Porto Alegre","Arena do Grêmio"],["passo-fundo","novo-hamburgo","Passo Fundo","Vermelhão da Serra"],["monsoon","brasil-pelotas","Bento Gonçalves","Montanha dos Vinhedos"],["guarany-bage","juventude","Bagé","Estrela D’Alva"],["caxias","sao-luiz","Caxias do Sul","Centenário"]],
  [["brasil-pelotas","caxias","Pelotas","Bento Freitas"],["sao-luiz","passo-fundo","Ijuí","19 de Outubro"],["internacional","monsoon","Porto Alegre","Beira-Rio"],["novo-hamburgo","gremio","Novo Hamburgo","Estádio do Vale"],["juventude","sao-jose-rs","Caxias do Sul","Alfredo Jaconi"],["ypiranga-rs","guarany-bage","Erechim","Colosso da Lagoa"]],
  [["internacional","guarany-bage","Porto Alegre","Beira-Rio"],["sao-luiz","gremio","Ijuí","19 de Outubro"],["ypiranga-rs","monsoon","Erechim","Colosso da Lagoa"],["novo-hamburgo","caxias","Novo Hamburgo","Estádio do Vale"],["brasil-pelotas","sao-jose-rs","Pelotas","Bento Freitas"],["juventude","passo-fundo","Caxias do Sul","Alfredo Jaconi"]],
  [["guarany-bage","brasil-pelotas","Bagé","Estrela D’Alva"],["gremio","internacional","Porto Alegre","Arena do Grêmio"],["monsoon","novo-hamburgo","Bento Gonçalves","Montanha dos Vinhedos"],["caxias","juventude","Caxias do Sul","Centenário"],["sao-jose-rs","sao-luiz","Porto Alegre","Francisco Novelletto"],["passo-fundo","ypiranga-rs","Passo Fundo","Vermelhão da Serra"]],
  [["gremio","brasil-pelotas","Porto Alegre","Arena do Grêmio"],["guarany-bage","sao-luiz","Bagé","Estrela D’Alva"],["passo-fundo","internacional","Passo Fundo","Vermelhão da Serra"],["caxias","ypiranga-rs","Caxias do Sul","Centenário"],["monsoon","juventude","Bento Gonçalves","Montanha dos Vinhedos"],["sao-jose-rs","novo-hamburgo","Porto Alegre","Francisco Novelletto"]],
  [["sao-luiz","monsoon","Ijuí","19 de Outubro"],["novo-hamburgo","guarany-bage","Novo Hamburgo","Estádio do Vale"],["internacional","caxias","Porto Alegre","Beira-Rio"],["juventude","gremio","Caxias do Sul","Alfredo Jaconi"],["brasil-pelotas","passo-fundo","Pelotas","Bento Freitas"],["ypiranga-rs","sao-jose-rs","Erechim","Colosso da Lagoa"]]
];
const ROUND_DATES = ["01-09","01-13","01-16","01-20","01-23","01-31"];
const resultMap = results => new Map(results.map(result => [result.matchId, result]));
const hasScore = (map, match) => { const r = map.get(match.id); return Boolean(r && Number.isInteger(r.homeGoals) && Number.isInteger(r.awayGoals)); };
const emptyRow = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
function fixture(id,phase,round,home,away,date,year,extra={}) {
  return {id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:extra.dateSource??"manager-generated-window",...(extra.venue?{venue:extra.venue}:{}),...(extra.leg?{leg:extra.leg}:{}),...(extra.allowPenalties?{allowPenalties:true}:{})};
}
function firstFixtures(year) {
  return FIRST_ROUNDS.flatMap((games,ri)=>games.map(([home,away,city,venue],mi)=>fixture("gaucho-2027-first-"+String(ri*6+mi+1).padStart(2,"0"),"first",ri+1,home,away,"2027-"+ROUND_DATES[ri],year,{dateSource:"official-round-window",venue:venue+", "+city})));
}
function calculateRows(clubIds,matches,map) {
  const rows=new Map(clubIds.map(id=>[id,emptyRow(CLUBS.get(id))]));
  for(const m of matches){const r=map.get(m.id);if(!hasScore(map,m))continue;const h=rows.get(m.home),a=rows.get(m.away);if(!h||!a)continue;
    h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;
    h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
    if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}
  }
  return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})).sort(compareRows);
}
function compareRows(a,b){return b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");}
function pointsFor(match,result,clubId){const home=match.home===clubId;const gf=home?result.homeGoals:result.awayGoals,ga=home?result.awayGoals:result.homeGoals;return gf>ga?3:gf<ga?0:1;}
function campaign(clubId,phases,map){const row=emptyRow(CLUBS.get(clubId));for(const match of phases.flat()){const r=map.get(match.id);if(!r||!hasScore(map,match)||(match.home!==clubId&&match.away!==clubId))continue;const home=match.home===clubId,gf=home?r.homeGoals:r.awayGoals,ga=home?r.awayGoals:r.homeGoals;row.played++;row.goalsFor+=gf;row.goalsAgainst+=ga;row.points+=gf>ga?3:gf<ga?0:1;if(gf>ga)row.wins++;else if(gf<ga)row.losses++;else row.draws++;row.yellowCards+=Number(home?r.homeYellowCards??0:r.awayYellowCards??0);row.redCards+=Number(home?r.homeRedCards??0:r.awayRedCards??0);}row.goalDifference=row.goalsFor-row.goalsAgainst;return row;}
function compareCampaign(a,b,phases,map){return compareRows(campaign(a,phases,map),campaign(b,phases,map));}
function winnerSingle(match,map){const r=map.get(match.id);if(!r)return null;if(r.homeGoals>r.awayGoals)return{winner:match.home,loser:match.away};if(r.awayGoals>r.homeGoals)return{winner:match.away,loser:match.home};if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?{winner:match.home,loser:match.away,decidedBy:"penalties"}:{winner:match.away,loser:match.home,decidedBy:"penalties"};return null;}
function winnerTwoLeg(first,second,map){const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;const ids=[first.home,first.away];const points=Object.fromEntries(ids.map(id=>[id,pointsFor(first,a,id)+pointsFor(second,b,id)]));if(points[ids[0]]!==points[ids[1]])return points[ids[0]]>points[ids[1]]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};const gd=Object.fromEntries(ids.map(id=>[id,0]));for(const [m,r] of [[first,a],[second,b]]){gd[m.home]+=r.homeGoals-r.awayGoals;gd[m.away]+=r.awayGoals-r.homeGoals;}if(gd[ids[0]]!==gd[ids[1]])return gd[ids[0]]>gd[ids[1]]?{winner:ids[0],loser:ids[1]}:{winner:ids[1],loser:ids[0]};if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away,decidedBy:"penalties"}:{winner:second.away,loser:second.home,decidedBy:"penalties"};return null;}
function phaseState(matches,map,done){if(!matches.length)return"pending";if(matches.every(m=>hasScore(map,m)))return done?"completed":"awaiting-tiebreak";return matches.some(m=>hasScore(map,m))?"in-progress":"scheduled";}
function withResults(matches,map){return matches.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));}
function pairLegs(prefix,phase,round,a,b,year,dates,returnHome){return[fixture(prefix+"-01",phase,round,a,b,dates[0],year,{leg:1}),fixture(prefix+"-02",phase,round,b,a,dates[1],year,{leg:2,allowPenalties:true})];}
function roundRobinFour(ids,year){const rounds=[[0,1,2,3],[0,2,3,1],[0,3,1,2]];return rounds.flatMap((pairs,ri)=>{const [a,b,c,d]=pairs;const games=[[ids[a],ids[b]],[ids[c],ids[d]]];return games.map(([home,away],mi)=>fixture("gaucho-2027-relegation-"+String(ri*2+mi+1).padStart(2,"0"),"relegation",ri+1,home,away,"2027-"+["02-07","02-14","02-21"][ri],year));}).concat(rounds.flatMap((pairs,ri)=>{const [a,b,c,d]=pairs;return [[ids[b],ids[a]],[ids[d],ids[c]]].map(([home,away],mi)=>fixture("gaucho-2027-relegation-"+String(ri*2+mi+7).padStart(2,"0"),"relegation",ri+4,home,away,"2027-"+["02-10","02-17","02-24"][ri],year));}));}
export function createGauchoSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults(),mapResults=()=>resultMap(getResults());
  function getProgress(){
    const map=mapResults(),groups={A:calculateRows(GROUPS.A,first,map),B:calculateRows(GROUPS.B,first,map)},firstDone=first.every(m=>hasScore(map,m));
    const qualified=firstDone?[...groups.A.slice(0,4),...groups.B.slice(0,4)].map(r=>r.clubId):[];
    const fifths=firstDone?[groups.A[4],groups.B[4]].sort(compareRows):[],sixths=firstDone?[groups.A[5],groups.B[5]].sort(compareRows):[];
    const relegationIds=firstDone?[fifths[0].clubId,fifths[1].clubId,sixths[0].clubId,sixths[1].clubId]:[];
    const qf=firstDone?[
      fixture("gaucho-2027-qf-a1","quarterfinal",7,groups.A[0].clubId,groups.A[3].clubId,"2027-02-03",seasonYear,{allowPenalties:true}),
      fixture("gaucho-2027-qf-a2","quarterfinal",7,groups.A[1].clubId,groups.A[2].clubId,"2027-02-03",seasonYear,{allowPenalties:true}),
      fixture("gaucho-2027-qf-b1","quarterfinal",7,groups.B[0].clubId,groups.B[3].clubId,"2027-02-04",seasonYear,{allowPenalties:true}),
      fixture("gaucho-2027-qf-b2","quarterfinal",7,groups.B[1].clubId,groups.B[2].clubId,"2027-02-04",seasonYear,{allowPenalties:true})
    ]:[];
    const qfOutcomes=qf.map(m=>winnerSingle(m,map)),qfDone=qf.length===4&&qfOutcomes.every(Boolean),qfWinners=qfDone?qfOutcomes.map(x=>x.winner):[],qfLosers=qfDone?qfOutcomes.map(x=>x.loser):[];
    const qfCampaigns=[first,qf];
    const orderedWinners=qfDone?[...qfWinners].sort((a,b)=>compareCampaign(a,b,qfCampaigns,map)):[],orderedLosers=qfDone?[...qfLosers].sort((a,b)=>compareCampaign(a,b,qfCampaigns,map)):[];
    const semis=qfDone?[...pairLegs("gaucho-2027-semi-1","semifinal",8,orderedWinners[3],orderedWinners[0],seasonYear,["2027-02-14","2027-02-21"],orderedWinners[0]),...pairLegs("gaucho-2027-semi-2","semifinal",8,orderedWinners[2],orderedWinners[1],seasonYear,["2027-02-14","2027-02-21"],orderedWinners[1])]:[];
    const semiWinners=semis.length? [winnerTwoLeg(semis[0],semis[1],map),winnerTwoLeg(semis[2],semis[3],map)]:[];
    const semisDone=semis.length===4&&semiWinners.every(Boolean),semiFinalists=semisDone?semiWinners.map(x=>x.winner):[],semiLosers=semisDone?semiWinners.map(x=>x.loser):[];
    const semiCampaigns=[first,qf,semis];
    const orderedFinalists=semisDone?[...semiFinalists].sort((a,b)=>compareCampaign(a,b,semiCampaigns,map)):[];
    const final=semisDone?pairLegs("gaucho-2027-final","final",9,orderedFinalists[1],orderedFinalists[0],seasonYear,["2027-02-28","2027-03-07"],orderedFinalists[0]):[];
    const champion=final.length===2?winnerTwoLeg(final[0],final[1],map):null;
    const orderedSemiLosers=semisDone?[...semiLosers].sort((a,b)=>compareCampaign(a,b,semiCampaigns,map)):[];
    const farroupilhaSemis=qfDone?[...pairLegs("gaucho-2027-farroupilha-semi-1","farroupilha-semifinal",8,orderedLosers[3],orderedLosers[0],seasonYear,["2027-02-14","2027-02-21"],orderedLosers[0]),...pairLegs("gaucho-2027-farroupilha-semi-2","farroupilha-semifinal",8,orderedLosers[2],orderedLosers[1],seasonYear,["2027-02-14","2027-02-21"],orderedLosers[1])]:[];
    const farSemiWinners=farroupilhaSemis.length?[winnerTwoLeg(farroupilhaSemis[0],farroupilhaSemis[1],map),winnerTwoLeg(farroupilhaSemis[2],farroupilhaSemis[3],map)]:[];
    const farSemisDone=farroupilhaSemis.length===4&&farSemiWinners.every(Boolean),farFinalists=farSemisDone?farSemiWinners.map(x=>x.winner):[],farSemiLosers=farSemisDone?farSemiWinners.map(x=>x.loser):[];
    const farCampaigns=[first,qf,farroupilhaSemis];
    const orderedFarFinalists=farSemisDone?[...farFinalists].sort((a,b)=>compareCampaign(a,b,farCampaigns,map)):[];
    const farFinal=farSemisDone?pairLegs("gaucho-2027-farroupilha-final","farroupilha-final",9,orderedFarFinalists[1],orderedFarFinalists[0],seasonYear,["2027-02-28","2027-03-07"],orderedFarFinalists[0]):[];
    const farChampion=farFinal.length===2?winnerTwoLeg(farFinal[0],farFinal[1],map):null;
    const relegation=firstDone?roundRobinFour(relegationIds,seasonYear):[];
    const relegationTable=calculateRows(relegationIds,relegation,map),relegationDone=relegation.length===12&&relegation.every(m=>hasScore(map,m));
    const relegated=relegationDone?relegationTable.slice(-2).map(r=>r.clubId):[];
    const thirdFourth=orderedSemiLosers;
    const seventhEighth=farSemisDone?[...farSemiLosers].sort((a,b)=>compareCampaign(a,b,farCampaigns,map)):[];
    const relegationOrder=relegationDone?relegationTable.map(r=>r.clubId):[];
    const finalRanking=champion&&farChampion&&relegationDone?[champion.winner,champion.loser,...thirdFourth,farChampion.winner,farChampion.loser,...seventhEighth,...relegationOrder]:null;
    const interiorChampion=finalRanking?.find(id=>!["gremio","internacional"].includes(id))??null;
    const phases=[
      {id:"first",name:"Fase classificatória — grupos A e B",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"12 clubes em dois grupos de seis; cada equipe enfrenta os seis clubes do grupo oposto em turno único. Os quatro primeiros de cada grupo avançam."},
      {id:"quarterfinal",name:"Quartas de final — jogo único",state:phaseState(qf,map,qfDone),matches:withResults(qf,map),note:"1º x 4º e 2º x 3º de cada grupo; mando dos dois primeiros. Empate decidido nos pênaltis."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map,semisDone),matches:withResults(semis,map),note:"Os quatro vencedores das quartas; confrontos ordenados pela campanha acumulada. Desempate por pontos, saldo e pênaltis."},
      {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(champion)),matches:withResults(final,map),note:"Vencedores das semifinais; volta com mando da melhor campanha acumulada."},
      {id:"farroupilha-semifinal",name:"Troféu Farroupilha — semifinais",state:phaseState(farroupilhaSemis,map,farSemisDone),matches:withResults(farroupilhaSemis,map),note:"Os quatro eliminados nas quartas disputam o Troféu Farroupilha em duas semifinais de ida e volta."},
      {id:"farroupilha-final",name:"Troféu Farroupilha — final",state:phaseState(farFinal,map,Boolean(farChampion)),matches:withResults(farFinal,map),note:"Decisão em ida e volta; campeão recebe a quinta vaga gaúcha na Copa do Brasil 2028."},
      {id:"relegation",name:"Quadrangular 9º ao 12º — permanência",state:phaseState(relegation,map,relegationDone),matches:withResults(relegation,map),note:"Quatro clubes, turno e returno; os dois últimos desta fase são rebaixados. Pontos da fase classificatória são desconsiderados."}
    ];
    return {phases,firstPhaseComplete:firstDone,qualified,relegated,champion:champion?.winner??null,runnerUp:champion?.loser??null,thirdPlace:thirdFourth[0]??null,fourthPlace:thirdFourth[1]??null,farroupilhaChampion:farChampion?.winner??null,interiorChampion,competitionComplete:Boolean(champion&&farChampion&&relegationDone),finalRanking,groups,groupStandings:groups,relegationStandings:relegationTable,finalRankingTable:finalRanking?.map((clubId,index)=>({clubId,position:index+1}))??null};
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(p=>p.matches??[]);
  function recordMatchResult(matchId,input){
    const match=getAvailableMatches().find(m=>m.id===matchId);if(!match)return{ok:false,reason:"match-not-available"};
    const map=mapResults(),hasPens=input?.homePenalties!==undefined&&input?.homePenalties!==null&&input?.homePenalties!==""||input?.awayPenalties!==undefined&&input?.awayPenalties!==null&&input?.awayPenalties!=="";
    if(map.has(matchId)){const dependent=getAvailableMatches().some(m=>m.id!==matchId&&map.has(m.id)&&(["first","quarterfinal"].includes(match.phase)?["quarterfinal","semifinal","final","farroupilha-semifinal","farroupilha-final","relegation"].includes(m.phase):match.phase==="semifinal"?m.phase==="final":match.phase==="farroupilha-semifinal"?m.phase==="farroupilha-final":false));if(dependent)return{ok:false,reason:"dependent-results-exist"};}
    if(match.phase==="quarterfinal"){
      if(input.homeGoals===input.awayGoals&&!hasPens)return{ok:false,reason:"draw-requires-penalties"};
      if(input.homeGoals!==input.awayGoals&&hasPens)return{ok:false,reason:"penalties-not-required"};
    }
    if(["semifinal","final","farroupilha-semifinal","farroupilha-final"].includes(match.phase)){
      if(match.leg===1&&hasPens)return{ok:false,reason:"penalties-only-in-return-leg"};
      if(match.leg===2){
        const firstLeg=map.get(match.id.replace(/-02$/,"-01"));
        if(!firstLeg)return{ok:false,reason:"first-leg-not-played"};
        const firstPoints=pointsFor({home:match.away,away:match.home},firstLeg,match.home)+pointsFor(match,input,match.home);
        const secondPoints=pointsFor({home:match.away,away:match.home},firstLeg,match.away)+pointsFor(match,input,match.away);
        const firstGd=match.home===firstLeg.home?firstLeg.homeGoals-firstLeg.awayGoals:firstLeg.awayGoals-firstLeg.homeGoals;
        const aggregateGd=firstGd+(input.homeGoals-input.awayGoals);
        const penaltiesRequired=firstPoints===secondPoints&&aggregateGd===0;
        if(penaltiesRequired&&!hasPens)return{ok:false,reason:"aggregate-tie-requires-penalties"};
        if(!penaltiesRequired&&hasPens)return{ok:false,reason:"penalties-not-required"};
      }
    }
    return engine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"A",name:"Grupo A",clubIds:GROUPS.A},{id:"B",name:"Grupo B",clubIds:GROUPS.B}],
    getStandings:()=>{const p=getProgress();return [...p.groups.A,...p.groups.B];},getTopScorers:()=>[],
    getStatistics:()=>({matches:64,firstPhaseMatches:36,quarterFinalMatches:4,semiFinalMatches:4,finalMatches:2,farroupilhaMatches:6,relegationMatches:12,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,64-getResults().length),clubs:12}),
    getRules:()=>({firstPhase:{type:"two-cross-groups-single-round-robin",groups:GROUPS,clubs:12,matches:36,rounds:6,qualifiersPerGroup:4},quarterFinal:{type:"single-match",pairings:["1A x 4A","2A x 3A","1B x 4B","2B x 3B"],higherSeedHome:true,tie:"penalties"},semiFinal:{type:"two-legs",pairing:"1ª melhor campanha x 4ª; 2ª x 3ª",campaignPhases:["first","quarterfinal"],tiebreakers:["points","aggregateGoalDifference","penalties"]},final:{type:"two-legs",campaignPhases:["first","quarterfinal","semifinal"],tiebreakers:["points","aggregateGoalDifference","penalties"]},farroupilha:{type:"two-legs-semifinals-and-final",participants:"four-quarterfinal-losers",campaignPhases:["first","quarterfinal"]},relegation:{type:"four-team-double-round-robin",matches:12,clubs:"5º e 6º de cada grupo; dois últimos rebaixados",standingsOnlyThisPhase:true},tiebreakers:["wins","goalDifference","goalsFor","redCards","yellowCards","draw"]}),
    getNationalPlaces:(options={})=>{const p=getProgress();if(!p.competitionComplete)return{status:"awaiting-final-ranking",places:{}};const statusByClub=options.nationalStatusByClub??{};const hasStatus=Object.keys(statusByClub).length>0;const eligible=p.finalRanking.filter(id=>{const status=statusByClub[id]??{};const series=status.series2028??status.brazilianSeries??[];return !series.some(item=>["A","B","C","D"].includes(item));});return{status:"provisional-awaiting-national-status",places:{copaDoBrasil2028:{clubs:p.finalRanking.slice(0,4).concat(p.farroupilhaChampion).filter(Boolean),required:5,status:"determined-by-final-ranking",source:"FGF REC Gauchão 2027, arts. 5º e 17"},brasileiraoSerieD2028:{clubs:eligible.slice(0,2),required:2,status:hasStatus?"provisional-with-current-national-status":"provisional-awaiting-national-status",eligibility:"Duas melhores equipes da classificação final ainda não classificadas nas Séries A, B, C ou D de 2028, condicionadas à confirmação das três vagas gaúchas pela CBF; art. 6º do REC."}}};},
    getCoverage:()=>"FGF — REC do Gauchão 2027 aprovado em 11/11/2026 e Tabela Básica divulgada em 09/12/2026. Confrontos, mandos, municípios e estádios da primeira fase preservados. A tabela básica informa janelas de data por rodada, sem horários; o Manager2027 usa a data inicial de cada janela como referência e gera as fases finais dentro do encerramento previsto em 07/03/2027."
  });
}
