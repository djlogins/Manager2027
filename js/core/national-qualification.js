// Distribuição de vagas nacionais conforme os regulamentos estaduais 2027.
// nationalStatusByClub: { [clubId]: { series2027: ["A"|"B"|"C"|"D"], series2028: ["A"|"B"|"C"|"D"], copaDoBrasil2028: boolean, hasAnyNationalCompetition2027: boolean } }
function statusOf(map, clubId) { return map?.[clubId] ?? {}; }
function hasSeries(map, clubId, excluded, season=2028) {
  const status=statusOf(map,clubId);
  const series=status[`series${season}`] ?? status.brazilianSeries ?? [];
  return series.some(item=>excluded.includes(item));
}
function hasAnyNational(map, clubId) {
  const status=statusOf(map,clubId);
  return Boolean(status.hasAnyNationalCompetition2027 ?? status.hasAnyNationalCompetition ?? (status.series2027??status.brazilianSeries??[]).length>0);
}
function unique(items) { return [...new Set(items.filter(Boolean))]; }
function takeEligible(ranking, count, predicate) { return ranking.filter(row=>predicate(row.clubId)).slice(0,count).map(row=>row.clubId); }

export function allocateNationalPlaces({ competitionId, finalRanking = [], tacaRioChampion = null, nationalStatusByClub = {}, paulistaA2Ranking = [] }) {
  if(!Array.isArray(finalRanking)||!finalRanking.length) return { status:"awaiting-final-ranking", places:{} };
  finalRanking=finalRanking.map((row,index)=>typeof row==="string"?{clubId:row,position:index+1}:row);
  paulistaA2Ranking=paulistaA2Ranking.map((row,index)=>typeof row==="string"?{clubId:row,position:index+1}:row);
  const hasNationalStatus=Object.keys(nationalStatusByClub??{}).length>0;
  if(competitionId==="carioca-2027"){
    const serieD=takeEligible(finalRanking,2,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C"]));
    const copa=unique([...finalRanking.slice(0,4).map(row=>row.clubId),tacaRioChampion]);
    return {
      status:tacaRioChampion?(hasNationalStatus?"determined":"provisional-awaiting-national-status"):"awaiting-taca-rio-champion",
      places:{
        brasileiraoSerieD2028:{clubs:serieD,required:2,status:hasNationalStatus?"determined":"provisional-awaiting-national-status",source:"Carioca 2027 — dois melhores da classificação geral elegíveis, excluídos clubes das Séries A, B e C de 2028"},
        copaDoBrasil2028:{clubs:copa,required:5,status:tacaRioChampion?"determined":"awaiting-taca-rio-champion",source:"REC FERJ 2027, art. 31, II: quatro melhores da classificação final de 2027 e campeão da Taça Rio 2027"}
      }
    };
  }
  if(competitionId==="amapaense-2027"){
    const champion=finalRanking[0]?.clubId??null;
    const runnerUp=finalRanking[1]?.clubId??null;
    const thirdPlace=finalRanking[2]?.clubId??null;
    return {
      status:"determined-by-final-ranking",
      places:{
        brasileiraoSerieD2028:{clubs:unique([champion,runnerUp]),required:2,status:"determined",source:"FAF — campeão e vice-campeão do Amapazão Série A 2027"},
        copaDoBrasil2028:{clubs:unique([champion,runnerUp,thirdPlace]),required:3,status:"determined",source:"FAF — campeão, vice-campeão e terceiro colocado do Amapazão Série A 2027"},
        copaNorte2028:{clubs:unique([champion]),required:1,status:"determined",source:"FAF — campeão do Amapazão Série A 2027"}
      }
    };
  }
  if(competitionId==="paulista-a1-2027"){
    const serieDInitial=takeEligible(finalRanking,3,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C","D"],2027));
    const serieD=[...serieDInitial];
    if(serieD.length<3){
      const extraA1=takeEligible(finalRanking,3-serieD.length,clubId=>!serieD.includes(clubId)&&!hasAnyNational(nationalStatusByClub,clubId));
      serieD.push(...extraA1);
      if(serieD.length<3&&finalRanking.every(row=>hasAnyNational(nationalStatusByClub,row.clubId))) serieD.push(...takeEligible(paulistaA2Ranking,3-serieD.length,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C","D"],2027)));
    }
    const copaInitial=takeEligible(finalRanking,5,clubId=>!hasSeries(nationalStatusByClub,clubId,["A"],2028));
    const copa=[...copaInitial];
    const allA1HaveCopa=finalRanking.every(row=>hasSeries(nationalStatusByClub,row.clubId,["A"],2028)||statusOf(nationalStatusByClub,row.clubId).copaDoBrasil2028||copa.includes(row.clubId));
    if(copa.length<5&&allA1HaveCopa) copa.push(...takeEligible(paulistaA2Ranking,5-copa.length,clubId=>!copa.includes(clubId)&&!hasSeries(nationalStatusByClub,clubId,["A"],2028)&&!statusOf(nationalStatusByClub,clubId).copaDoBrasil2028));
    return {status:hasNationalStatus?"determined-with-current-national-status":"provisional-awaiting-national-status",places:{
      brasileiraoSerieD2028:{clubs:unique(serieD),required:3,source:"Paulistão A1 2027 — três melhores classificados elegíveis; regras de preenchimento dos arts. 71, §§1º e 2º"},
      copaDoBrasil2028:{clubs:unique(copa),required:5,source:"Paulistão A1 2027 — cinco melhores classificados, excluídos clubes da Série A de 2028; art. 72"}
    }};
  }
  return {status:"unsupported-competition",places:{}};
}
