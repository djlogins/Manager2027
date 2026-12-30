import { createMatchEngine } from "./match-engine.js";

function validTeams(teams) {
  return Array.isArray(teams) && teams.length === 18 &&
    teams.every(team => team && typeof team.id === "string" && typeof team.name === "string") &&
    new Set(teams.map(team => team.id)).size === teams.length;
}
function makeRounds(teams, seasonYear, startDate, phase, reverse = false) {
  const rotation = teams.map(team => team.id);
  const rounds = [];
  for (let round = 1; round <= 17; round++) {
    const matches = [];
    for (let i = 0; i < 9; i++) {
      let home = rotation[i], away = rotation[17 - i];
      if ((round + i) % 2 === 0) [home, away] = [away, home];
      if (reverse) [home, away] = [away, home];
      const globalRound = reverse ? round + 17 : round;
      const date = new Date(startDate + "T12:00:00Z");
      date.setUTCDate(date.getUTCDate() + (globalRound - 1) * 7);
      matches.push({ id: `peru-liga-1-${seasonYear}-${phase}-r${round}-${i+1}`, round: globalRound, phase, home, away, date: date.toISOString().slice(0,10), status:"scheduled", homeGoals:null, awayGoals:null, dateSource:"game-generated" });
    }
    rounds.push(...matches);
    rotation.splice(1, 0, rotation.pop());
  }
  return rounds;
}
function empty(team) { return {clubId:team.id,clubName:team.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0}; }
function rank(rows) { return rows.sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"pt-BR")); }
export function createPeruLeagueEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if (!Number.isInteger(seasonYear) || seasonYear<2027 || !validTeams(teams)) throw new Error("A Liga 1 do Peru exige exatamente 18 clubes cadastrados.");
  const first = makeRounds(teams,seasonYear,`${seasonYear}-01-29`,"apertura");
  const second = makeRounds(teams,seasonYear,`${seasonYear}-01-29`,"clausura",true);
  const fixtures=[...first,...second];
  const matchEngine=createMatchEngine(savedResults);
  const results=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  function table(matches) {
    const rows=new Map(teams.map(team=>[team.id,empty(team)]));
    const done=results();
    for(const match of matches) {
      const result=done.get(match.id); if(!result) continue;
      const h=rows.get(match.home),a=rows.get(match.away);
      for(const [row,gf,ga,yc,rc] of [[h,result.homeGoals,result.awayGoals,result.homeYellowCards,result.homeRedCards],[a,result.awayGoals,result.homeGoals,result.awayYellowCards,result.awayRedCards]]) {
        row.played++;row.goalsFor+=gf;row.goalsAgainst+=ga;row.yellowCards+=yc??0;row.redCards+=rc??0;
        if(gf>ga){row.wins++;row.points+=3;}else if(gf===ga){row.draws++;row.points++;}else row.losses++;
      }
    }
    return rank([...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})));
  }
  function getProgress() {
    const apertura=table(first),clausura=table(second),overall=table(fixtures);
    const aDone=first.every(m=>results().has(m.id)),cDone=second.every(m=>results().has(m.id));
    const qualifiers=[];
    if(aDone&&cDone) {
      const candidates=[apertura[0]?.clubId,clausura[0]?.clubId,...overall.map(r=>r.clubId)];
      for(const id of candidates) if(id&&!qualifiers.includes(id)&&qualifiers.length<4)qualifiers.push(id);
    }
    const phases=[
      {id:"apertura",name:"Torneo Apertura",state:aDone?"completed":first.some(m=>results().has(m.id))?"in-progress":"scheduled",matches:getFixtures().filter(m=>m.phase==="apertura"),standings:apertura,champion:aDone?apertura[0]?.clubId:null},
      {id:"clausura",name:"Torneo Clausura",state:cDone?"completed":second.some(m=>results().has(m.id))?"in-progress":"scheduled",matches:getFixtures().filter(m=>m.phase==="clausura"),standings:clausura,champion:cDone?clausura[0]?.clubId:null}
    ];
    if(qualifiers.length===4) {
      const semi=[];
      for(let i=0;i<2;i++)semi.push({id:`peru-${seasonYear}-semifinal-${i+1}`,phase:"semifinal",round:35,home:qualifiers[i],away:qualifiers[3-i],date:`${seasonYear}-11-24`,status:"scheduled",homeGoals:null,awayGoals:null,allowPenalties:true});
      phases.push({id:"playoffs",name:"Play-Offs pelo título",state:"scheduled",matches:semi,note:"Quatro classificados: campeões do Apertura e Clausura e melhores posições restantes da tabela acumulada."});
    }
    return {competitionId:"peru-liga-1-2027",seasonYear,phases,competitionComplete:false,finalRanking:overall.map(r=>r.clubId),overallStandings:overall,aperturaStandings:apertura,clausuraStandings:clausura,qualifiers};
  }
  function getFixtures(){return fixtures.map(m=>({...m,...(results().has(m.id)?{...results().get(m.id),status:"played"}:{})}));}
  function recordMatchResult(id,input){const match=fixtures.find(m=>m.id===id);return match?matchEngine.record(match,input):{ok:false,reason:"match-not-available"};}
  return Object.freeze({getFixtures,getAvailableMatches:()=>getFixtures(),recordMatchResult,getResults:matchEngine.getResults,getProgress,getGroups:()=>[{id:"geral",name:"Classificação acumulada",clubIds:teams.map(t=>t.id)}],getStandings:groupId=>table(groupId==="apertura"?first:groupId==="clausura"?second:fixtures),getTopScorers:()=>[],getStatistics:()=>({}),getRules:()=>({reference:"Regulamento FPF Liga 1 2026 adaptado pelo Manager2027 para 18 clubes em 2027",points:[3,1,0],tiebreakers:["points","wins","goalDifference","goalsFor"]}),getNationalPlaces:()=>({status:"available-after-season",competitionId:"peru-liga-1-2027",libertadores:4,sudamericana:4}),getCoverage:()=>"18 clubes; Apertura e Clausura em turno único, 17 rodadas cada; 306 partidas regulares. Formato de 2026 usado como referência de implementação, pois o regulamento 2027 não foi publicado."});
}
