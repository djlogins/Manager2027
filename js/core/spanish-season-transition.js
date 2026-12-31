import { clubs as clubCatalog, getClubsForCompetition } from "../data/clubs.js";
import { spanishCopaDelRey2026_27, spanishCopaDelReyReserveClubs2026_27 } from "../data/spanish-copa-del-rey-2026-27.js";
const IDS=Object.freeze({laliga:"spain-laliga-2026-27",segunda:"spain-segunda-2026-27",federacion:"spain-primera-federacion-2026-27",copa:"spain-copa-del-rey-2026-27"});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
function progress(state,year,id){const value=state?.seasons?.[String(year)]?.competitions?.[id];return value?.progressSnapshot??value??null;}
function ids(value){return (value??[]).map(item=>typeof item==="string"?item:item?.id).filter(Boolean);}
function objects(values,catalog){const byId=new Map(catalog.map(club=>[club.id,club]));return values.map(id=>byId.get(id)).filter(Boolean).map(club=>({...club}));}
function ranking(p){return ids(p?.finalRanking??p?.standings?.map(row=>row.clubId));}
export function getSpanishSeasonParticipants(state,seasonYear,{clubs}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100)return null;
 const previous=seasonYear-1;
 const laliga=progress(state,previous,IDS.laliga),segunda=progress(state,previous,IDS.segunda),fed=progress(state,previous,IDS.federacion);
 if(!laliga?.competitionComplete||!segunda?.competitionComplete||!fed?.competitionComplete)return null;
 const aDown=unique(laliga.relegated),bUp=unique(segunda.promoted),bDown=unique(segunda.relegated),cUp=unique(fed.promoted);
 if(aDown.length!==3||bUp.length!==3||bDown.length!==4||cUp.length!==4)return null;
 const prior=state?.seasonParticipants?.[String(previous)]??{
  spainSegunda:getClubsForCompetition(IDS.segunda),
  spainPrimeraFederacion:{group1:getClubsForCompetition(IDS.federacion).slice(0,20),group2:getClubsForCompetition(IDS.federacion).slice(20)}
 };
 const laligaIds=ids(prior.spainLaLiga??getClubsForCompetition(IDS.laliga));
 const nextLaliga=unique([...laligaIds.filter(id=>!aDown.includes(id)),...bUp]);
 const secondIds=ids(prior.spainSegunda??getClubsForCompetition(IDS.segunda));
 const fedGroups=prior.spainPrimeraFederacion??{group1:getClubsForCompetition(IDS.federacion).slice(0,20),group2:getClubsForCompetition(IDS.federacion).slice(20)};
 const group1Ids=ids(fedGroups.group1).filter(id=>!cUp.includes(id));
 const group2Ids=ids(fedGroups.group2).filter(id=>!cUp.includes(id));
 // Mantém os dois grupos de 20; os quatro rebaixados da Segunda preenchem as vagas abertas.
 const incomingGroup1=bDown.slice(0,Math.max(0,20-group1Ids.length));
 const incomingGroup2=bDown.slice(incomingGroup1.length,incomingGroup1.length+Math.max(0,20-group2Ids.length));
 const nextFedGroup1=unique([...group1Ids,...incomingGroup1]);
 const nextFedGroup2=unique([...group2Ids,...incomingGroup2]);
 const nextSecond=unique([...secondIds.filter(id=>!bUp.includes(id)&&!bDown.includes(id)),...aDown,...cUp]);
 const catalog=Array.isArray(clubs)?clubs:clubCatalog;
 const spainLaLiga=objects(nextLaliga,catalog),spainSegunda=objects(nextSecond,catalog);
 const nextFedGroup1Objects=objects(nextFedGroup1,catalog),nextFedGroup2Objects=objects(nextFedGroup2,catalog);
 if(spainLaLiga.length!==20||spainSegunda.length!==22||nextFedGroup1Objects.length!==20||nextFedGroup2Objects.length!==20)return null;
 return {seasonYear,status:"complete",spainLaLiga,spainSegunda,spainPrimeraFederacion:{group1:nextFedGroup1Objects,group2:nextFedGroup2Objects},transition:{fromSeason:previous,segundaPromoted:bUp,segundaRelegated:bDown,primeraFederacionPromoted:cUp,primeraFederacionRelegated:[]}};
}
export function getSpanishSupercopaParticipants(state,seasonYear,{clubs}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100)return null;
 const previous=seasonYear-1,l=progress(state,previous,IDS.laliga),c=progress(state,previous,IDS.copa);
 if(!l?.competitionComplete||!c?.competitionComplete)return null;
 const leagueRank=ranking(l);
 const finalists=unique([c.finalist,c.runnerUp,...(c.finalists??[]),...(c.finalRanking??[]).slice(0,2)]);
 const cupFinalists=unique([c.finalist,c.runnerUp,...(c.finalists??[])]);
 if(cupFinalists.length!==2)return null;
 const selected=[...cupFinalists];
 for(const id of leagueRank){if(selected.length>=4)break;if(!selected.includes(id))selected.push(id);}
 if(selected.length!==4)return null;
 const catalog=Array.isArray(clubs)?clubs:clubCatalog,teams=objects(selected,catalog);
 return teams.length===4?teams:null;
}

/** Participantes da Copa del Rey: classificação da carreira para as divisões jogáveis;
 * os escalões inferiores e representantes territoriais continuam exclusivos da copa. */
export function getSpanishCopaDelReyParticipants(state,seasonYear,{clubs}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 if(seasonYear===2027)return spanishCopaDelRey2026_27.map(club=>({...club}));
 const previous=seasonYear-1;
 const laliga=progress(state,previous,IDS.laliga),segunda=progress(state,previous,IDS.segunda),fed=progress(state,previous,IDS.federacion);
 if(!laliga?.competitionComplete||!segunda?.competitionComplete||!fed?.competitionComplete)return null;
 const prior=state?.seasonParticipants?.[String(previous)]??{};
 const catalog=Array.isArray(clubs)?clubs:clubCatalog;
 const laligaIds=ids(prior.spainLaLiga??getClubsForCompetition(IDS.laliga));
 const segundaIds=ids(prior.spainSegunda??getClubsForCompetition(IDS.segunda));
 const laligaTeams=objects(laligaIds,catalog).map(t=>({...t,tier:"primera"}));
 const segundaRank=ids(segunda.finalRanking);
 const secondBase=segundaRank.length?segundaRank:segundaIds;
 const segundaTeams=objects(secondBase.filter(id=>id!=="sp2-celta-fortuna").slice(0,21),catalog).map(t=>({...t,tier:"segunda"}));
 const groupTables=fed.groups??[];
 const firstGroup=groupTables.find(g=>g.id==="grupo-1")?.standings??[];
 const secondGroup=groupTables.find(g=>g.id==="grupo-2")?.standings??[];
 let firstFedIds=[...firstGroup.slice(0,5),...secondGroup.slice(0,5)].map(row=>row.clubId);
 const sixth=[firstGroup[5],secondGroup[5]].filter(Boolean).sort((a,b)=>b.points-a.points||b.goalDifference-a.goalDifference);
 if(sixth[0])firstFedIds.push(sixth[0].clubId);
 if(firstFedIds.length!==11){firstFedIds=spanishCopaDelRey2026_27.filter(t=>t.tier==="primera-federacion").map(t=>t.id);}
 const primeraFedTeams=objects(firstFedIds,catalog).map(t=>({...t,tier:"primera-federacion"}));
 const occupied=new Set([...laligaTeams,...segundaTeams,...primeraFedTeams].map(t=>t.id));
 const lowerBase=spanishCopaDelRey2026_27.filter(t=>["segunda-federacion","tercera-federacion","copa-federacion","territorial"].includes(t.tier));
 const lowerSecond=lowerBase.filter(t=>t.tier==="segunda-federacion"&&!occupied.has(t.id));
 const reserveNeeded=Math.max(0,25-lowerSecond.length);
 const reserve=spanishCopaDelReyReserveClubs2026_27.filter(t=>!occupied.has(t.id)).slice(0,reserveNeeded);
 const lowerOther=lowerBase.filter(t=>t.tier!=="segunda-federacion");
 const lower=[...lowerSecond,...reserve,...lowerOther].map(t=>({...t}));
 const all=[...laligaTeams,...segundaTeams,...primeraFedTeams,...lower];
 const supercopa=getSpanishSupercopaParticipants(state,seasonYear);
 if(!supercopa||supercopa.length!==4)return null;
 const superIds=new Set(supercopa.map(t=>t.id));
 const marked=all.map(t=>({...t,supercopa:superIds.has(t.id)}));
 return marked.length===126&&new Set(marked.map(t=>t.id)).size===126?marked:null;
}
