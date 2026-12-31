import { getClubsForCompetition } from "../data/clubs.js";
import { italianSerieC2026_27 } from "../data/italian-leagues-2026-27.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "italy-coppa-italia-2026-27";
const PRELIMINARY_IDS = ["itb-ascoli","itb-benevento","itb-vicenza","itb-arezzo","itc-potenza","itc-union-brescia","itc-ravenna","itc-catania"];
const BYE_IDS = ["inter","bologna","milan","como","roma","juventus","atalanta","napoli"];
const PRELIMINARY_PAIRS = [["itb-ascoli","itc-potenza"],["itb-arezzo","itc-union-brescia"],["itb-benevento","itc-ravenna"],["itb-vicenza","itc-catania"]];
const ROUND32_PAIRS = [
  ["parma",{winner:3}],["cagliari",{winner:1}],["monza","itb-avellino"],["fiorentina",{winner:2}],
  ["itb-catanzaro","itb-sudtirol"],["udinese","itb-padova"],["venezia","itb-modena"],["torino","itb-carrarese"],
  ["frosinone","itb-juve-stabia"],["genoa",{winner:0}],["itb-hellas-verona","itb-virtus-entella"],["lazio","itb-mantova"],
  ["itb-pisa","itb-empoli"],["sassuolo","itb-cesena"],["itb-cremonese","itb-sampdoria"],["itb-palermo","lecce"]
];
const SEDICESIMI_PAIRS = [[9,4],[15,11],[7,2],[0,14],[1,10],[13,8],[5,6],[3,12]];
const OTTAVI_PAIRS = [["inter",{winner:0}],["bologna",{winner:1}],["milan",{winner:2}],["como",{winner:3}],["roma",{winner:4}],["juventus",{winner:5}],["atalanta",{winner:6}],["napoli",{winner:7}]];
const SEED_POSITION = Object.freeze({
  inter:1,napoli:2,roma:3,como:4,milan:5,juventus:6,atalanta:7,bologna:8,
  lazio:9,udinese:10,sassuolo:11,torino:12,parma:13,cagliari:14,fiorentina:15,genoa:16,
  lecce:17,venezia:18,frosinone:19,monza:20,
  "itb-cremonese":21,"itb-hellas-verona":22,"itb-pisa":23,"itb-catanzaro":24,"itb-palermo":25,
  "itb-modena":26,"itb-juve-stabia":27,"itb-avellino":28,"itb-mantova":29,"itb-padova":30,
  "itb-cesena":31,"itb-carrarese":32,"itb-sampdoria":33,"itb-virtus-entella":34,"itb-empoli":35,
  "itb-sudtirol":36,"itb-vicenza":37,"itb-arezzo":38,"itb-benevento":39,"itb-ascoli":40,
  "itc-catania":41,"itc-union-brescia":42,"itc-ravenna":43,"itc-potenza":44
});
const QUARTER_PAIRS = [[0,1],[3,2],[4,5],[7,6]];
const DATES = Object.freeze({
  preliminary:["2026-08-08","2026-08-09","2026-08-09","2026-08-08"],
  round32:["2026-08-14","2026-08-14","2026-08-14","2026-08-14","2026-08-15","2026-08-15","2026-08-15","2026-08-15","2026-08-16","2026-08-16","2026-08-16","2026-08-16","2026-08-17","2026-08-17","2026-08-17","2026-08-17"],
  round16:["2026-09-02","2026-09-02","2026-09-02","2026-09-02","2026-09-15","2026-09-15","2026-09-15","2026-09-15"],
  roundOf16:["2026-12-01","2026-12-02","2026-12-03","2026-12-15","2026-12-16","2027-01-12","2027-01-13","2027-01-26"],
  quarter:["2027-02-03","2027-02-03","2027-02-10","2027-02-10"],
  semi:["2027-03-03","2027-04-21"], final:"2027-05-19"
});
const configs = [
  { id:"preliminary", name:"Preliminar", type:"single" },
  { id:"round32", name:"32-avos de final", type:"single" },
  { id:"round16", name:"16-avos de final", type:"single" },
  { id:"roundOf16", name:"Oitavas de final", type:"single" },
  { id:"quarter", name:"Quartas de final", type:"single" },
  { id:"semi", name:"Semifinais", type:"two-legs" },
  { id:"final", name:"Final", type:"single" }
];
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const played = (match, results) => results.has(match.id);
const idFor = (phase, index, leg, year) => `italy-coppa-italia-${year}-${phase}-${String(index+1).padStart(2,"0")}${leg ? "-l"+leg : ""}`;

export function getItalianCoppaItaliaParticipants() {
  const serieA = getClubsForCompetition("italy-serie-a-2026-27");
  const serieB = getClubsForCompetition("italy-serie-b-2026-27");
  const serieC = italianSerieC2026_27;
  const all = [...serieA,...serieB,...serieC].filter((club,index,array)=>array.findIndex(item=>item.id===club.id)===index);
  const byId = new Map(all.map(club=>[club.id,club]));
  const preliminary = PRELIMINARY_IDS.map(id=>byId.get(id)).filter(Boolean);
  const bye = BYE_IDS.map(id=>byId.get(id)).filter(Boolean);
  const direct = [...serieA,...serieB].filter(club=>!PRELIMINARY_IDS.includes(club.id)&&!BYE_IDS.includes(club.id));
  if (preliminary.length!==8 || bye.length!==8 || direct.length!==28) return null;
  return { preliminary, bye, direct, all:[...preliminary,...bye,...direct] };
}
function resolveSingle(match, results) {
  const result=results.get(match.id); if(!result) return null;
  const homeGoals=result.homeGoals+Number(result.extraTimeHomeGoals??0), awayGoals=result.awayGoals+Number(result.extraTimeAwayGoals??0);
  if(homeGoals!==awayGoals) return homeGoals>awayGoals?match.home:match.away;
  if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)
    return result.homePenalties>result.awayPenalties?match.home:match.away;
  return null;
}
function resolveTwo(matches, results) {
  if(matches.length!==2) return null;
  const first=results.get(matches[0].id), second=results.get(matches[1].id);
  if(!first||!second) return null;
  const home=first.homeGoals+second.awayGoals+Number(second.extraTimeAwayGoals??0), away=first.awayGoals+second.homeGoals+Number(second.extraTimeHomeGoals??0);
  if(home!==away) return home>away?matches[0].home:matches[0].away;
  if(Number.isInteger(second.homePenalties)&&Number.isInteger(second.awayPenalties)&&second.homePenalties!==second.awayPenalties)
    return second.homePenalties>second.awayPenalties?matches[1].home:matches[1].away;
  return null;
}
export function createItalianCoppaItaliaSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(seasonYear!==2027) throw new Error("A tabela e os participantes das próximas edições aguardam confirmação oficial.");
  const participants=getItalianCoppaItaliaParticipants();
  if(!participants) throw new Error("Os 44 participantes oficiais da Coppa Italia não foram encontrados.");
  const byId=new Map(participants.all.map(club=>[club.id,club]));
  const engine=createMatchEngine(savedResults);
  const generated=new Map();
  const match=(phase,index,home,away,date,leg=null,extra={})=>({
    id:idFor(phase,index,leg,seasonYear),competitionId:ID,phase,round:configs.findIndex(c=>c.id===phase)+1,
    home,away,homeName:byId.get(home)?.name??home,awayName:byId.get(away)?.name??away,
    date,dateSource:"official-calendar-date",status:"scheduled",allowPenalties:leg!==1,
    allowExtraTime:phase==="semi"||phase==="final",neutralVenue:phase==="final",...(leg?{leg}:{}),...extra
  });
  const pairs=(clubs)=>Array.from({length:clubs.length/2},(_,i)=>[clubs[i],clubs[clubs.length-1-i]]);
  generated.set("preliminary",PRELIMINARY_PAIRS.map(([home,away],i)=>match("preliminary",i,home,away,DATES.preliminary[i])));
  const getResultMap=()=>resultMap(engine.getResults());
  function build() {
    const results=getResultMap(), phases=[];
    const winners=[];
    for(const cfg of configs) {
      const matches=generated.get(cfg.id)??[];
      const ties=cfg.type==="two-legs"?Array.from({length:matches.length/2},(_,i)=>matches.slice(i*2,i*2+2)):matches.map(m=>[m]);
      const qualified=ties.map(tie=>cfg.type==="single"?resolveSingle(tie[0],results):resolveTwo(tie,results));
      const complete=ties.length>0&&qualified.every(Boolean);
      phases.push({id:cfg.id,name:cfg.name,state:complete?"completed":matches.some(m=>played(m,results))?"in-progress":"scheduled",
        matches:matches.map(m=>({...m,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})})),
        note:cfg.type==="two-legs"?"Semifinais em ida e volta; empate no agregado após a volta leva à prorrogação e, se necessário, pênaltis.":"Jogo único; empate após 90 minutos vai diretamente aos pênaltis."});
      if(!complete) break;
      winners.push(...qualified);
      if(cfg.id==="final") break;
      const next=cfg.id==="preliminary"?"round32":cfg.id==="round32"?"round16":cfg.id==="round16"?"roundOf16":cfg.id==="roundOf16"?"quarter":cfg.id==="quarter"?"semi":"final";
      if(generated.has(next)) continue;
      const resolveSlot = slot => typeof slot === "string" ? slot : qualified[slot.winner];
      let pairList;
      if(cfg.id==="preliminary") pairList=ROUND32_PAIRS.map(([a,b])=>[resolveSlot(a),resolveSlot(b)]);
      else if(cfg.id==="round32") pairList=SEDICESIMI_PAIRS.map(([a,b])=>[qualified[a],qualified[b]]);
      else if(cfg.id==="round16") pairList=OTTAVI_PAIRS.map(([a,b])=>[resolveSlot(a),resolveSlot(b)]);
      else if(cfg.id==="roundOf16") pairList=QUARTER_PAIRS.map(([a,b])=>[qualified[a],qualified[b]]);
      else pairList=Array.from({length:qualified.length/2},(_,i)=>[qualified[i*2],qualified[i*2+1]]);
      if(next==="semi") {
        generated.set(next,pairList.map(([a,b],i)=>{
          const aSeed=SEED_POSITION[a]??99, bSeed=SEED_POSITION[b]??99;
          const firstHome=aSeed<bSeed?b:a, firstAway=aSeed<bSeed?a:b;
          return [
            match(next,i,firstHome,firstAway,DATES.semi[0],1,{tieId:"semi-"+i,allowExtraTimeOnAggregateTie:true}),
            match(next,i,firstAway,firstHome,DATES.semi[1],2,{tieId:"semi-"+i,allowExtraTimeOnAggregateTie:true})
          ];
        }).flat());
      } else {
        const dateFor = (phase,index) => phase==="round32"?DATES.round32[index]:phase==="round16"?DATES.round16[index]:phase==="roundOf16"?DATES.roundOf16[index]:phase==="quarter"?DATES.quarter[index]:DATES.final;
        generated.set(next,pairList.map(([a,b],i)=>match(next,i,a,b,dateFor(next,i))));
      }
    }
    const finalPhase=phases.find(p=>p.id==="final");
    const finalMatch=finalPhase?.matches?.[0];
    const champion=finalMatch?resolveSingle(finalMatch,getResultMap()):null;
    const runnerUp=champion&&finalMatch?(champion===finalMatch.home?finalMatch.away:finalMatch.home):null;
    return {phases,champion,runnerUp,competitionComplete:Boolean(champion),finalRanking:champion?[champion,runnerUp]:null,
      matchesPlayed:engine.getResults().length,matchesTotal:45,clubs:44};
  }
  function getAvailableMatches(){build();return [...generated.values()].flat().map(m=>({...m,...(getResultMap().has(m.id)?{...getResultMap().get(m.id),status:"played"}:{})}));}
  function recordMatchResult(matchId,input) {
    const available=getAvailableMatches(), m=available.find(x=>x.id===matchId);
    if(!m)return {ok:false,reason:"match-not-available"};
    const currentResults=getResultMap();
    if(currentResults.has(matchId)) {
      const dependent=getAvailableMatches().some(item=>item.id!==matchId&&currentResults.has(item.id)&&
        (item.round>m.round||(item.tieId&&item.tieId===m.tieId&&Number(item.leg??0)>Number(m.leg??0))));
      if(dependent)return {ok:false,reason:"dependent-results-exist"};
    }
    if(m.leg===1&&(input?.homePenalties!==undefined||input?.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-allowed"};
    if(m.leg===2) {
      const first=available.find(x=>x.tieId===m.tieId&&x.leg===1), firstResult=first?getResultMap().get(first.id):null;
      if(!firstResult)return {ok:false,reason:"first-leg-required"};
      const aggregateHome=firstResult.homeGoals+Number(input?.awayGoals),aggregateAway=firstResult.awayGoals+Number(input?.homeGoals);
      if(aggregateHome===aggregateAway&&input?.extraTimeHomeGoals===undefined)return {ok:false,reason:"extra-time-required"};
      if(aggregateHome!==aggregateAway&&(input?.extraTimeHomeGoals!==undefined||input?.homePenalties!==undefined))return {ok:false,reason:"extra-time-not-required"};
    }
    if(m.allowExtraTime&&m.phase==="final"&&input?.homeGoals===input?.awayGoals&&input?.extraTimeHomeGoals===undefined)return {ok:false,reason:"extra-time-required"};
    if(m.phase==="final"&&input?.extraTimeHomeGoals!==undefined&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&input?.homePenalties===undefined)return {ok:false,reason:"extra-time-tie-requires-penalties"};
    if(m.phase==="semi"&&m.leg===2){
      const first=available.find(x=>x.tieId===m.tieId&&x.leg===1), prior=first?getResultMap().get(first.id):null;
      const totalHome=prior.homeGoals+Number(input?.awayGoals)+Number(input?.extraTimeAwayGoals??0);
      const totalAway=prior.awayGoals+Number(input?.homeGoals)+Number(input?.extraTimeHomeGoals??0);
      if(totalHome===totalAway&&input?.extraTimeHomeGoals!==undefined&&input?.homePenalties===undefined)return {ok:false,reason:"extra-time-tie-requires-penalties"};
    }
    if(m.allowPenalties&&m.leg!==1&&input?.homeGoals===input?.awayGoals&&input?.homePenalties===undefined&&m.phase!=="semi"&&m.phase!=="final")return {ok:false,reason:"draw-requires-penalties"};
    return engine.record(m,input);
  }
  return Object.freeze({
    getFixtures:()=>generated.get("preliminary")??[],getAvailableMatches,recordMatchResult,getResults:engine.getResults,
    getProgress:build,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],
    getStatistics:()=>({clubs:44,phases:7,matchesPlayed:engine.getResults().length,matchesTotal:45}),
    getRules:()=>({participants:44,entry:{preliminary:8,round32:28,roundOf16:8},singleMatch:["preliminary","round32","round16","roundOf16","quarter","final"],semifinal:"two-legs",extraTime:["semifinal","final"],penalties:"after-extra-time-in-semi-and-final;direct-after-90-in-single-match-rounds"}),
    getNationalPlaces:()=>({status:"not-applicable"}),getCoverage:()=>"44 clubes: 20 Serie A, 20 Serie B e quatro convidados da Serie C. Turno preliminar e trentaduesimi seguem a tabela oficial; chave e mandos respeitam as posições de entrada e o regulamento da Lega Serie A."
  });
}
