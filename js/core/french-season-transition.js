import { clubs as clubCatalog, getClubsForCompetition } from "../data/clubs.js";
import { frenchLeagueClubs2026_27, frenchLigue1Clubs2026_27, frenchLigue2Clubs2026_27, frenchLigue3Clubs2026_27 } from "../data/french-leagues-2026-27.js";

const IDS=Object.freeze({ligue1:"france-ligue-1-2026-27",ligue2:"france-ligue-2-2026-27",ligue3:"france-ligue-3-2026-27",cup:"france-coupe-de-france-2026-27",lowerBarrage:"france-ligue-3-ligue-2-barrage-2026-27"});
const unique=values=>[...new Set((values??[]).filter(Boolean))];
const idsOf=teams=>(teams??[]).map(team=>typeof team==="string"?team:team?.id).filter(Boolean);
function snapshot(state,year,id){const value=state?.seasons?.[String(year)]?.competitions?.[id];return value?.progressSnapshot??value??null;}
function objects(ids,catalog){const byId=new Map(catalog.map(club=>[club.id,club]));return ids.map(id=>byId.get(id)).filter(Boolean).map(club=>({...club}));}
function baseParticipants(){return {franceLigue1:frenchLigue1Clubs2026_27.map(c=>({...c})),franceLigue2:frenchLigue2Clubs2026_27.map(c=>({...c})),franceLigue3:frenchLigue3Clubs2026_27.map(c=>({...c})),franceCoupeDeFrance:frenchLeagueClubs2026_27.map(c=>({...c}))};}

/** Participantes e vencedores dos playoffs franceses já definidos na temporada em curso. */
export function getFrenchPlayoffParticipants(state,seasonYear,competitionId=null){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 const l2=snapshot(state,seasonYear,IDS.ligue2),l3=snapshot(state,seasonYear,IDS.ligue3),cup=snapshot(state,seasonYear,IDS.cup);
 const result={};
 if(cup?.competitionComplete&&cup.champion)result.franceCupWinner=cup.champion;
 if(competitionId===IDS.lowerBarrage&&l3?.competitionComplete&&l2?.competitionComplete&&l3.promotionPlayoffWinner&&l2.finalRanking?.[15]){
  result.franceLigue3Ligue2Barrage=[l3.promotionPlayoffWinner,l2.finalRanking[15]];
 }
 if(competitionId===IDS.ligue1&&l2?.competitionComplete&&l2.promotionPlayoffWinner)result.franceLigue2PromotionWinner=l2.promotionPlayoffWinner;
 return Object.keys(result).length?result:null;
}

/** Calcula os participantes da próxima época; a Ligue 3 não rebaixa clubes para o escalão inferior. */
export function getFrenchSeasonParticipants(globalFootballState,seasonYear,{clubs=clubCatalog}={}){
 if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)return null;
 const stored=globalFootballState?.seasonParticipants?.[String(seasonYear)];
 if(stored&&["franceLigue1","franceLigue2","franceLigue3"].every(key=>Array.isArray(stored[key]))){
  return {...stored,franceCoupeDeFrance:stored.franceCoupeDeFrance??[...stored.franceLigue1,...stored.franceLigue2,...stored.franceLigue3]};
 }
 if(seasonYear===2027)return baseParticipants();
 const previous=seasonYear-1;
 const l1=snapshot(globalFootballState,previous,IDS.ligue1),l2=snapshot(globalFootballState,previous,IDS.ligue2),l3=snapshot(globalFootballState,previous,IDS.ligue3),lowerBarrage=snapshot(globalFootballState,previous,IDS.lowerBarrage);
 if(![l1,l2,l3].every(p=>p?.competitionComplete===true&&Array.isArray(p.finalRanking)&&p.finalRanking.length===18)||lowerBarrage?.competitionComplete!==true)return null;
 const l1BarrageWinner=l1.promotionBarrageWinner,l2BarrageWinner=lowerBarrage.champion;
 const l2PlayoffWinner=l2.promotionPlayoffWinner,l3PlayoffWinner=l3.promotionPlayoffWinner;
 if(!l1BarrageWinner||!l2BarrageWinner||!l2PlayoffWinner||!l3PlayoffWinner)return null;
 const prior=globalFootballState?.seasonParticipants?.[String(previous)]??(previous===2027?baseParticipants():null);
 if(!prior)return null;
 const priorL1=idsOf(prior.franceLigue1??getClubsForCompetition(IDS.ligue1));
 const priorL2=idsOf(prior.franceLigue2??getClubsForCompetition(IDS.ligue2));
 const priorL3=idsOf(prior.franceLigue3??getClubsForCompetition(IDS.ligue3));
 const l1Relegated=unique(l1.relegated??l1.finalRanking.slice(-2));
 const l2Relegated=unique([...(l2.relegated??l2.finalRanking.slice(-2)),...(l2BarrageWinner===l3PlayoffWinner?[l2.finalRanking[15]]:[])]);
 const l2Promoted=unique([...l2.finalRanking.slice(0,2),...(l1BarrageWinner===l2PlayoffWinner?[l2PlayoffWinner]:[])]);
 const l3Promoted=unique([...l3.finalRanking.slice(0,2),...(l2BarrageWinner===l3PlayoffWinner?[l3PlayoffWinner]:[])]);
 const nextL1=unique([...priorL1.filter(id=>!l1Relegated.includes(id)),...l2Promoted]);
 const nextL2=unique([...priorL2.filter(id=>!l2Relegated.includes(id)&&!l2Promoted.includes(id)),...l1Relegated,...l3Promoted]);
 const nextL3=unique([...priorL3.filter(id=>!l3Promoted.includes(id)),...l2Relegated]);
 const franceLigue1=objects(nextL1,clubs),franceLigue2=objects(nextL2,clubs),franceLigue3=objects(nextL3,clubs);
 if(franceLigue1.length!==18||franceLigue2.length!==18||franceLigue3.length!==18||new Set([...nextL1,...nextL2,...nextL3]).size!==54)return null;
 return {seasonYear,status:"complete",franceLigue1,franceLigue2,franceLigue3,franceCoupeDeFrance:[...franceLigue1,...franceLigue2,...franceLigue3],transition:{fromSeason:previous,ligue1Relegated:l1Relegated,ligue2Promoted:l2Promoted,ligue2Relegated:l2Relegated,ligue3Promoted:l3Promoted,ligue3Relegated:[]}};
}
