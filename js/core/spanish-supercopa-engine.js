import { createMatchEngine } from "./match-engine.js";
import { getClubsForCompetition } from "../data/clubs.js";
const ID="spain-supercopa-2026-27";
const INITIAL=["real-sociedad","barcelona","atletico-madrid","real-madrid"];
const clone=value=>JSON.parse(JSON.stringify(value));
export function createSpanishSupercopaSeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 const teams=seasonYear===2027?INITIAL.map(id=>({id})):participants;
 if(!Array.isArray(teams)||teams.length!==4||new Set(teams.map(t=>t?.id)).size!==4)throw new TypeError("A Supercopa da Espanha exige quatro classificados.");
 const catalog=[...getClubsForCompetition("spain-laliga-2026-27"),...getClubsForCompetition("spain-segunda-2026-27"),...teams];
 const byId=new Map(catalog.map(t=>[t.id,t]));
 const engine=createMatchEngine(savedResults);
 const matches=[
  {id:ID+"-"+seasonYear+"-semi-1",phase:"semi-final",round:1,home:teams[0].id,away:teams[3].id,date:String(seasonYear)+"-01-06"},
  {id:ID+"-"+seasonYear+"-semi-2",phase:"semi-final",round:2,home:teams[1].id,away:teams[2].id,date:String(seasonYear)+"-01-07"},
  {id:ID+"-"+seasonYear+"-final",phase:"final",round:3,home:null,away:null,date:String(seasonYear)+"-01-10",neutralVenue:true}
 ].map(m=>({...m,competitionId:ID,seasonYear,status:"scheduled",allowExtraTime:false,allowPenalties:true,dateSource:"game-generated"}));
 const results=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 function winner(match,map){const r=map.get(match.id);if(!r)return null;if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?match.home:match.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;return null;}
 function getFixtures(){const map=results(),first=winner(matches[0],map),second=winner(matches[1],map);const final={...matches[2],home:first,away:second};return [...matches.slice(0,2),...(first&&second?[final]:[])].map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));}
 function getProgress(){const map=results(),w1=winner(matches[0],map),w2=winner(matches[1],map);const final=w1&&w2?{...matches[2],home:w1,away:w2}:null;const champion=final?winner(final,map):null;return {competitionId:ID,seasonYear,totalMatches:final?3:2,matchesPlayed:map.size,competitionComplete:Boolean(champion),champion,runnerUp:champion?final.home===champion?final.away:final.home:null,finalists:champion?[final.home,final.away]:null,participants:teams.map(t=>t.id),format:"final-four-single-match-no-extra-time-penalties"};}
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),recordMatchResult:(id,input)=>getFixtures().some(m=>m.id===id)?engine.record(getFixtures().find(m=>m.id===id),input):{ok:false,reason:"match-not-found"},getProgress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({matchesPlayed:engine.getResults().length,matchesRemaining:Math.max(0,3-engine.getResults().length)}),getRules:()=>({format:"Final Four: duas semifinais e final, jogo único; empate após 90 minutos vai diretamente aos pênaltis, sem prorrogação."})});
}
