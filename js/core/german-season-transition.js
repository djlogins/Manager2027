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
const idsOf=value=>(value??[]).map(item=>typeof item==="string"?item:item?.id).filter(Boolean);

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

/**
 * Transição alemã:
 * Bundesliga e 2. Bundesliga mantêm 18 clubes; a 3. Liga mantém 20.
 * A 3. Liga não tem descensos para Regionalligen nesta versão do Manager.
 */
export function getGermanSeasonParticipants(state,seasonYear,{clubs=clubCatalog}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100)return null;
 const previous=seasonYear-1;
 const b=progress(state,previous,IDS.bundesliga),s=progress(state,previous,IDS.second),t=progress(state,previous,IDS.third);
 const topPlayoff=progress(state,previous,IDS.bundesligaPlayoff),secondPlayoff=progress(state,previous,IDS.secondPlayoff);
 if(!b?.competitionComplete||!s?.competitionComplete||!t?.competitionComplete||
    !topPlayoff?.competitionComplete||!secondPlayoff?.competitionComplete)return null;
 const br=ranking(b),sr=ranking(s),tr=ranking(t);
 const topWinner=topPlayoff.champion,topRunnerUp=topPlayoff.runnerUp;
 const secondWinner=secondPlayoff.champion,secondRunnerUp=secondPlayoff.runnerUp;
 if(br.length!==18||sr.length!==18||tr.length!==20||
    !topWinner||!topRunnerUp||!secondWinner||!secondRunnerUp)return null;
 if(![sr[2],br[15]].includes(topWinner)||![sr[2],br[15]].includes(topRunnerUp)||
    topWinner===topRunnerUp||![tr[2],sr[15]].includes(secondWinner)||
    ![tr[2],sr[15]].includes(secondRunnerUp)||secondWinner===secondRunnerUp)return null;
 const prior=state?.seasonParticipants?.[String(previous)]??{
  germanyBundesliga:getClubsForCompetition(IDS.bundesliga),
  germany2Bundesliga:getClubsForCompetition(IDS.second),
  germany3Liga:getClubsForCompetition(IDS.third)
 };
 const bIds=idsOf(prior.germanyBundesliga??getClubsForCompetition(IDS.bundesliga));
 const sIds=idsOf(prior.germany2Bundesliga??getClubsForCompetition(IDS.second));
 const tIds=idsOf(prior.germany3Liga??getClubsForCompetition(IDS.third));

 // Bundesliga: 17º/18º descem; 1º/2º da 2. Bundesliga sobem;
 // o vencedor do playoff fica/sobe e o perdedor fica/desce.
 const nextB=unique([
  ...bIds.filter(id=>!br.slice(-2).includes(id)&&id!==br[15]),
  ...sr.slice(0,2),topWinner
 ]);

 // 2. Bundesliga: descem 17º/18º; sobem 1º/2º da 3. Liga.
 // O perdedor do playoff superior entra aqui; o vencedor do playoff inferior
 // fica/sobe. O perdedor do playoff inferior desce para a 3. Liga.
 const nextS=unique([
  ...sIds.filter(id=>!sr.slice(0,2).includes(id)&&!sr.slice(-2).includes(id)&&id!==sr[2]&&id!==sr[15]),
  ...br.slice(-2),topRunnerUp,secondWinner,...tr.slice(0,2)
 ]);

 // A 3. Liga não rebaixa ninguém para as Regionalligen.
 // Recebe os dois últimos da 2. Bundesliga e o perdedor do playoff inferior
 // quando esse perdedor for o clube da 2. Bundesliga; se o clube da 3. Liga
 // perder, ele simplesmente permanece entre os participantes.
 const nextT=unique([
  ...tIds.filter(id=>!tr.slice(0,2).includes(id)&&id!==secondWinner),
  ...sr.slice(-2),
  secondRunnerUp
 ]);
 const germanyBundesliga=teams(nextB,clubs);
 const germany2Bundesliga=teams(nextS,clubs);
 const germany3Liga=teams(nextT,clubs);
 if(germanyBundesliga.length!==18||germany2Bundesliga.length!==18||germany3Liga.length!==20)return null;
 if(new Set([...nextB,...nextS,...nextT]).size!==56)return null;
 return {
  seasonYear,status:"complete",germanyBundesliga,germany2Bundesliga,germany3Liga,
  transition:{
   fromSeason:previous,
   bundesligaRelegated:br.slice(-2),
   secondPromoted:sr.slice(0,2),
   bundesligaPlayoffWinner:topWinner,
   bundesligaPlayoffLoser:topRunnerUp,
   secondRelegated:sr.slice(-2),
   thirdPromoted:tr.slice(0,2),
   secondPlayoffWinner:secondWinner,
   secondPlayoffLoser:secondRunnerUp,
   thirdRelegated:[]
  }
 };
}
