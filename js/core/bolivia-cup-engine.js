import { createMatchEngine } from "./match-engine.js";

const ID = "copa-division-profesional-bolivia-2027";
const GROUPS = {
  A: ["bolivar","blooming","real-potosi","abb","guabira","aurora","independiente-petrolero","real-tomayapo"],
  B: ["the-strongest","oriente-petrolero","nacional-potosi","always-ready","san-juan-fc","san-antonio-bulo-bulo","real-oruro","universitario-de-vinto"]
};
const validScore = value => Number.isInteger(value) && value >= 0;
function makeGroupFixtures(groupId, ids, seasonYear) {
  const rotation = [...ids], first = [];
  for (let round = 1; round <= 7; round++) {
    for (let i = 0; i < 4; i++) {
      let home = rotation[i], away = rotation[7-i];
      if ((round + i) % 2 === 0) [home, away] = [away, home];
      first.push({ id: `${ID}-${seasonYear}-${groupId}-r${round}-${i+1}`, competitionId: ID, seasonYear, round, phase: "groups", group: groupId, home, away, date: new Date(Date.UTC(seasonYear,0,29+(round-1)*7)).toISOString().slice(0,10), status: "scheduled", homeGoals: null, awayGoals: null });
    }
    rotation.splice(1,0,rotation.pop());
  }
  const second = first.map((m,index)=>({...m,id:m.id+"-return",round:m.round+7,home:m.away,away:m.home,date:new Date(Date.UTC(seasonYear,2,19+(m.round-1)*7)).toISOString().slice(0,10)}));
  return [...first,...second];
}
function row(teamId, teams) {
  const team=teams.find(t=>t.id===teamId);
  return {clubId:teamId,clubName:team?.name??teamId,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0};
}
export function createBoliviaCupEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if (teams.length!==16 || new Set(teams.map(t=>t.id)).size!==16 || Object.values(GROUPS).flat().some(id=>!teams.some(t=>t.id===id))) throw new TypeError("A Copa División Profesional exige os 16 clubes bolivianos.");
  const names=new Map(teams.map(t=>[t.id,t.name]));
  const groupFixtures=Object.entries(GROUPS).flatMap(([g,ids])=>makeGroupFixtures(g,ids,seasonYear).map(m=>({...m,homeName:names.get(m.home),awayName:names.get(m.away)})));
  const crossFixtures=GROUPS.A.map((home,index)=>({id:`${ID}-${seasonYear}-intergroup-${index+1}`,competitionId:ID,seasonYear,round:15,phase:"groups",group:"cross",home,away:GROUPS.B[index],homeName:names.get(home),awayName:names.get(GROUPS.B[index]),date:new Date(Date.UTC(seasonYear,3,1+index*3)).toISOString().slice(0,10),status:"scheduled",homeGoals:null,awayGoals:null})).flatMap((m,index)=>[m,{...m,id:m.id+"-return",round:16,home:m.away,away:m.home,homeName:m.awayName,awayName:m.homeName,date:new Date(Date.UTC(seasonYear,4,1+index*3)).toISOString().slice(0,10)}]);
  const initial=[...groupFixtures,...crossFixtures];
  const matchEngine=createMatchEngine(savedResults);
  const resultMap=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  function groupTable(groupId) {
    const ids=GROUPS[groupId], rows=new Map(ids.map(id=>[id,row(id,teams)])), results=resultMap();
    for(const match of initial.filter(m=>m.group===groupId || (m.group==="cross" && (GROUPS[groupId].includes(m.home) || GROUPS[groupId].includes(m.away))))) {
      const result=results.get(match.id); if(!result)continue;
      const h=rows.get(match.home),a=rows.get(match.away);
      if(h){h.played++;h.goalsFor+=result.homeGoals;h.goalsAgainst+=result.awayGoals;}
      if(a){a.played++;a.goalsFor+=result.awayGoals;a.goalsAgainst+=result.homeGoals;}
      if(result.homeGoals>result.awayGoals){if(h){h.wins++;h.points+=3;}if(a)a.losses++;}
      else if(result.homeGoals<result.awayGoals){if(a){a.wins++;a.points+=3;}if(h)h.losses++;}
      else{if(h){h.draws++;h.points++;}if(a){a.draws++;a.points++;}}
    }
    return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"pt-BR"));
  }
  function winner(match,results) {
    const r=results.get(match.id); if(!r)return null;
    if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?match.home:match.away;
    if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;
    return null;
  }
  function knockout(results=resultMap()) {
    const a=groupTable("A"),b=groupTable("B");
    const groupsComplete=initial.every(m=>results.has(m.id));
    const rounds=[];
    if(groupsComplete) {
      const qfPairs=[[a[0].clubId,b[3].clubId],[b[0].clubId,a[3].clubId],[a[1].clubId,b[2].clubId],[b[1].clubId,a[2].clubId]];
      const qf=qfPairs.map(([home,away],i)=>({id:`${ID}-${seasonYear}-qf-${i+1}`,competitionId:ID,seasonYear,round:15,phase:"quartas",roundName:"Quartas de final",home,away,homeName:names.get(home),awayName:names.get(away),date:`${seasonYear}-05-26`,neutralVenue:true,homeAdvantage:false,allowPenalties:true,status:"scheduled"}));
      rounds.push(qf);
      if(qf.every(m=>winner(m,results))) {
        const adv=qf.map(m=>winner(m,results));
        const sf=[[adv[0],adv[1]],[adv[2],adv[3]]].map(([home,away],i)=>({id:`${ID}-${seasonYear}-sf-${i+1}`,competitionId:ID,seasonYear,round:16,phase:"semifinal",roundName:"Semifinais",home,away,homeName:names.get(home),awayName:names.get(away),date:`${seasonYear}-06-02`,neutralVenue:true,homeAdvantage:false,allowPenalties:true,status:"scheduled"}));
        rounds.push(sf);
        if(sf.every(m=>winner(m,results))) {
          const [home,away]=sf.map(m=>winner(m,results));
          rounds.push([{id:`${ID}-${seasonYear}-final-1`,competitionId:ID,seasonYear,round:17,phase:"final",roundName:"Final",home,away,homeName:names.get(home),awayName:names.get(away),date:`${seasonYear}-06-09`,neutralVenue:true,homeAdvantage:false,allowPenalties:true,status:"scheduled"}]);
        }
      }
    }
    return rounds;
  }
  function allMatches() { const results=resultMap();return [...initial,...knockout(results).flat()].map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})}));}
  function recordMatchResult(matchId,input) {
    const match=allMatches().find(m=>m.id===matchId); if(!match)return {ok:false,reason:"match-not-available"};
    if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return {ok:false,reason:"invalid-score"};
    if(match.allowPenalties) {
      const tied=input.homeGoals===input.awayGoals;
      if(tied&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"draw-requires-penalties"};
      if(!tied&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-require-draw"};
    }
    return matchEngine.record(match,input);
  }
  function getProgress() {
    const matches=allMatches(),results=resultMap(),phases=[
      {id:"groups",name:"Fase de grupos",matches:initial.map(m=>matches.find(x=>x.id===m.id)),count:128},
      ...knockout(results).map(round=>({id:round[0].phase,name:round[0].roundName,matches:round.map(m=>matches.find(x=>x.id===m.id)),count:round.length}))
    ];
    const final=phases.find(p=>p.id==="final"),finalMatch=final?.matches?.[0],champion=finalMatch&&winner(finalMatch,results),runnerUp=champion?(champion===finalMatch.home?finalMatch.away:finalMatch.home):null;
    return {competitionId:ID,seasonYear,totalMatches:143,matchesPlayed:results.size,competitionComplete:Boolean(champion),champion,runnerUp,phases,finalRanking:champion?[champion,runnerUp]:null};
  }
  return Object.freeze({
    getFixtures:()=>initial.map(m=>({...m})),getAvailableMatches:allMatches,recordMatchResult,
    getResults:()=>matchEngine.getResults(),getProgress,
    getGroups:()=>Object.entries(GROUPS).map(([id,clubIds])=>({id,name:`Grupo ${id}`,clubIds})),
    getStandings:groupId=>groupId?groupTable(groupId):[...groupTable("A"),...groupTable("B")],
    getTopScorers:()=>[],getStatistics:()=>({totalMatches:143,matchesPlayed:matchEngine.getResults().length}),
    getRules:()=>({format:"Dois grupos de oito, ida e volta, mais confrontos intergrupos; quatro primeiros de cada grupo avançam às quartas, depois semifinais e final em jogo único.",groups:GROUPS,knockout:"jogo único; empate decidido por pênaltis"}),
    getNationalPlaces:()=>{const progress=getProgress(),clubs=[progress.champion,progress.runnerUp].filter(Boolean);return {status:progress.competitionComplete?"completed":"awaiting-completion",places:{copaLibertadores2028:{clubs,required:2,status:progress.competitionComplete?"qualified":"pending",source:"Campeão e vice-campeão do torneio por séries 2027: vagas Bolivia 3 e Bolivia 4 da Libertadores 2028, conforme formato aprovado pela FBF em dezembro de 2026."}}};},
    getCoverage:()=>"Fase de grupos e mata-mata gerados pelo Manager2027; datas provisórias até confirmação da FBF."
  });
}
