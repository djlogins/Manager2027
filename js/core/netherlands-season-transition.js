import { clubs as clubCatalog } from "../data/clubs.js";
import { netherlandsEredivisieClubs2026_27, netherlandsEersteDivisieClubs2026_27, netherlandsCupEligibleClubs2026_27 } from "../data/netherlands-leagues-2026-27.js";
const IDS={first:"netherlands-eredivisie-2026-27",second:"netherlands-eerste-divisie-2026-27",cup:"netherlands-knvb-beker-2026-27",playoff:"netherlands-promotion-playoff-2026-27"};
const ids=v=>(v??[]).map(x=>typeof x==="string"?x:x?.id).filter(Boolean);
const unique=v=>[...new Set(v.filter(Boolean))];
const base=()=>({netherlandsEredivisie:netherlandsEredivisieClubs2026_27.map(c=>({...c})),netherlandsEersteDivisie:netherlandsEersteDivisieClubs2026_27.map(c=>({...c})),netherlandsCup:netherlandsCupEligibleClubs2026_27.map(c=>({...c}))});
const snapshot=(state,year,id)=>{const x=state?.seasons?.[String(year)]?.competitions?.[id];return x?.progressSnapshot??x??null;};
const objects=values=>{const map=new Map(clubCatalog.map(c=>[c.id,c]));return ids(values).map(id=>map.get(id)).filter(Boolean).map(c=>({...c}));};
export function getNetherlandsPlayoffParticipants(state,year){
 if(!Number.isInteger(year)||year<2027)return null;
 const first=snapshot(state,year,IDS.first),second=snapshot(state,year,IDS.second),cup=snapshot(state,year,IDS.cup),out={};
 if(cup?.competitionComplete&&cup.champion)out.netherlandsCupWinner=cup.champion;
 if(first?.competitionComplete&&second?.competitionComplete&&Array.isArray(first.finalRanking)&&Array.isArray(second.finalRanking)){
  const previous=state?.seasonParticipants?.[String(year)]??(year===2027?base():null);
  const secondTeams=previous?.netherlandsEersteDivisie??netherlandsEersteDivisieClubs2026_27;
  const eligible=secondTeams.filter(c=>c.promotionEligible!==false&&!c.reserveTeam).map(c=>c.id);
  const candidates=(second.promotionPlayoffCandidates??second.finalRanking.filter(id=>eligible.includes(id)).slice(2,8)).filter(id=>eligible.includes(id)).slice(0,6);
  if(candidates.length===6&&first.finalRanking[15])out.netherlandsPromotionPlayoff=[first.finalRanking[15],...candidates];
 }
 return Object.keys(out).length?out:null;
}
export function getNetherlandsSeasonParticipants(state,year){
 if(!Number.isInteger(year)||year<2027||year>2100)return null;
 const stored=state?.seasonParticipants?.[String(year)];
 if(stored&&Array.isArray(stored.netherlandsEredivisie)&&Array.isArray(stored.netherlandsEersteDivisie))return {...stored,netherlandsCup:stored.netherlandsCup??[...stored.netherlandsEredivisie,...stored.netherlandsEersteDivisie.filter(c=>c.cupEligible!==false&&!c.reserveTeam)]};
 if(year===2027)return base();
 const prev=year-1,first=snapshot(state,prev,IDS.first),second=snapshot(state,prev,IDS.second),playoff=snapshot(state,prev,IDS.playoff);
 if(!first?.competitionComplete||!second?.competitionComplete||!playoff?.competitionComplete||!Array.isArray(first.finalRanking)||!Array.isArray(second.finalRanking)||!playoff.champion)return null;
 const prior=state?.seasonParticipants?.[String(prev)]??(prev===2027?base():null);if(!prior)return null;
 const firstIds=ids(prior.netherlandsEredivisie),secondIds=ids(prior.netherlandsEersteDivisie);
 const eligible=prior.netherlandsEersteDivisie.filter(c=>c.promotionEligible!==false&&!c.reserveTeam).map(c=>c.id);
 const direct=second.finalRanking.filter(id=>eligible.includes(id)).slice(0,2);
 const challenger=playoff.champion===first.finalRanking[15]?playoff.runnerUp:playoff.champion;
 const firstBottom=first.finalRanking.slice(-2),first16=first.finalRanking[15];
 const relegated=unique([...firstBottom,...(playoff.champion===challenger?[first16]:[])]);
 const promoted=unique([...direct,...(playoff.champion===challenger?[challenger]:[])]);
 const nextFirst=unique([...firstIds.filter(id=>!relegated.includes(id)),...promoted]);
 const nextSecond=unique([...secondIds.filter(id=>!promoted.includes(id)),...firstBottom,...(playoff.champion===challenger?[first16]:[])]);
 const netherlandsEredivisie=objects(nextFirst).map(c=>({...c,competitionIds:[IDS.first,IDS.cup],reserveTeam:false,cupEligible:true,promotionEligible:true}));
 const netherlandsEersteDivisie=objects(nextSecond).map(c=>{const reserve=c.reserveTeam===true;return {...c,competitionIds:reserve?[IDS.second]:[IDS.second,IDS.cup],reserveTeam:reserve,cupEligible:!reserve,promotionEligible:!reserve};});
 const netherlandsCup=[...netherlandsEredivisie,...netherlandsEersteDivisie.filter(c=>c.cupEligible&&!c.reserveTeam)];
 if(netherlandsEredivisie.length!==18||netherlandsEersteDivisie.length!==20||netherlandsCup.length!==34||new Set([...nextFirst,...nextSecond]).size!==38)return null;
 return {seasonYear:year,status:"complete",netherlandsEredivisie,netherlandsEersteDivisie,netherlandsCup,transition:{fromSeason:prev,firstDivisionRelegated:relegated,secondDivisionPromoted:promoted,secondDivisionRelegated:[],playoffWinner:playoff.champion}};
}
