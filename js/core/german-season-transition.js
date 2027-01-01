import { clubs as clubCatalog, getClubsForCompetition } from "../data/clubs.js";

const IDS=Object.freeze({
  bundesliga:"germany-bundesliga-2026-27",
  second:"germany-2-bundesliga-2026-27",
  third:"germany-3-liga-2026-27",
  bundesligaPlayoff:"germany-bundesliga-playoff-2026-27",
  secondPlayoff:"germany-2-bundesliga-playoff-2026-27"
});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
const ranking=progress=>(progress?.finalRanking??[]).filter(Boolean);
function progress(state,year,id){const value=state?.seasons?.[String(year)]?.competitions?.[id];return value?.progressSnapshot??value??null;}
function teams(ids,catalog){const byId=new Map(catalog.map(club=>[club.id,club]));return ids.map(id=>byId.get(id)).filter(Boolean).map(club=>({...club}));}

/** Identifica os confrontos de playoff a partir das classificações concluídas. */
export function getGermanPlayoffParticipants(state,seasonYear,competitionId){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 const year=seasonYear, b=progress(state,year,IDS.bundesliga),s=progress(state,year,IDS.second),t=progress(state,year,IDS.third);
 if(!b?.competitionComplete||!s?.competitionComplete||!t?.competitionComplete)return null;
 const br=ranking(b),sr=ranking(s),tr=ranking(t);
 if(br.length!==18||sr.length!==18||tr.length!==20)return null;
 if(competitionId===IDS.bundesligaPlayoff)return [sr[2],br[15]].every(Boolean)?[sr[2],br[15]]:null;
 if(competitionId===IDS.secondPlayoff)return [tr[2],sr[15]].every(Boolean)?[tr[2],sr[15]]:null;
 return null;
}

/** Transição alemã: aplica acessos, descensos e vencedores dos dois playoffs. */
export function getGermanSeasonParticipants(state,seasonYear,{clubs=clubCatalog}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100)return null;
 const previous=seasonYear-1;
 const b=progress(state,previous,IDS.bundesliga),s=progress(state,previous,IDS.second),t=progress(state,previous,IDS.third);
 const topPlayoff=progress(state,previous,IDS.bundesligaPlayoff),secondPlayoff=progress(state,previous,IDS.secondPlayoff);
 if(!b?.competitionComplete||!s?.competitionComplete||!t?.competitionComplete||
    !topPlayoff?.competitionComplete||!secondPlayoff?.competitionComplete)return null;
 const br=ranking(b),sr=ranking(s),tr=ranking(t);
 const topWinner=topPlayoff.champion,secondWinner=secondPlayoff.champion;
 if(br.length!==18||sr.length!==18||tr.length!==20||!topWinner||!secondWinner)return null;
 const prior=state?.seasonParticipants?.[String(previous)]??{
  germanyBundesliga:getClubsForCompetition(IDS.bundesliga),
  germany2Bundesliga:getClubsForCompetition(IDS.second),
  germany3Liga:getClubsForCompetition(IDS.third)
 };
 const idsOf=value=>(value??[]).map(item=>typeof item==="string"?item:item?.id).filter(Boolean);
 const bIds=idsOf(prior.germanyBundesliga??getClubsForCompetition(IDS.bundesliga));
 const sIds=idsOf(prior.germany2Bundesliga??getClubsForCompetition(IDS.second));
 const tIds=idsOf(prior.germany3Liga??getClubsForCompetition(IDS.third));
 // Bundesliga: 17º e 18º descem; vencedor do playoff de acesso sobe.
 const nextB=unique([...bIds.filter(id=>!br.slice(-2).includes(id)&&id!==br[15]),...sr.slice(0,2),topWinner]);
 // 2. Bundesliga: 17º e 18º descem; vencedor do playoff inferior sobe;
 // 16º permanece apenas se vencer o playoff contra o 3º da 3. Liga.
 const nextS=unique([...sIds.filter(id=>!sr.slice(0,2).includes(id)&&!sr.slice(-2).includes(id)&&id!==sr[2]&&id!==sr[15]),...br.slice(-2),topPlayoff.runnerUp,secondWinner,...tr.slice(0,2)]);
 // A 3. Liga exige quatro campeões promovidos das Regionalligen. Sem essa base,
 // a transição completa não é liberada para evitar preencher vagas com clubes inventados.
 const regionalligaPromoted=state?.seasons?.[String(previous)]?.germanRegionalligaPromoted;
 const common={seasonYear,status:"partial",germanyBundesliga:teams(nextB,clubs),germany2Bundesliga:teams(nextS,clubs),
  transition:{fromSeason:previous,bundesligaRelegated:br.slice(-2),secondPromoted:sr.slice(0,2),bundesligaPlayoffWinner:topWinner,
   secondRelegated:sr.slice(-2),thirdPromoted:tr.slice(0,2),secondPlayoffWinner:secondWinner}};
 if(common.germanyBundesliga.length!==18||common.germany2Bundesliga.length!==18)return null;
 if(!Array.isArray(regionalligaPromoted)||regionalligaPromoted.length!==4)return common;
 const nextT=unique([...tIds.filter(id=>!tr.slice(0,2).includes(id)&&!tr.slice(-4).includes(id)&&id!==tr[2]),...sIds.filter(id=>sr.slice(-2).includes(id)),secondPlayoff.runnerUp,...regionalligaPromoted]);
 const germany3Liga=teams(nextT,clubs);
 if(germany3Liga.length!==20)return common;
 return {...common,status:"complete",germany3Liga,transition:{...common.transition,regionalligaPromoted:[...regionalligaPromoted]}};
}
