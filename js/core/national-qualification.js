// Distribuição de vagas nacionais conforme os regulamentos estaduais 2027.
// A classificação final é fornecida pela progressão da competição.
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
function uniqueByClub(items) {
  const seen=new Set();
  return items.filter(item=>item?.clubId&&!seen.has(item.clubId)&&seen.add(item.clubId));
}
function takeEligible(ranking, count, predicate) {
  return ranking.filter(row=>predicate(row.clubId)).slice(0,count).map(row=>row.clubId);
}

export function allocateNationalPlaces({
  competitionId,
  finalRanking = [],
  nationalStatusByClub = {},
  priorCariocaCopaDoBrasilRanking = [],
  priorCariocaTacaRioChampion = null,
  paulistaA2Ranking = []
}) {
  if(!Array.isArray(finalRanking)||!finalRanking.length) return { status:"awaiting-final-ranking", places:{} };
  const hasNationalStatus=Object.keys(nationalStatusByClub??{}).length>0;
  finalRanking=finalRanking.map((row,index)=>typeof row==="string"?{clubId:row,position:index+1}:row);
  paulistaA2Ranking=paulistaA2Ranking.map((row,index)=>typeof row==="string"?{clubId:row,position:index+1}:row);
  priorCariocaCopaDoBrasilRanking=priorCariocaCopaDoBrasilRanking.map((row,index)=>typeof row==="string"?{clubId:row,position:index+1}:row);
  if(competitionId==="carioca-2027"){
    const serieD=takeEligible(finalRanking,2,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C"]));
    const copa=priorCariocaCopaDoBrasilRanking.length
      ? uniqueByClub([
          ...priorCariocaCopaDoBrasilRanking.slice(0,4).map(row=>({clubId:row.clubId})),
          ...(priorCariocaTacaRioChampion?[{clubId:priorCariocaTacaRioChampion}]:[])
        ]).map(row=>row.clubId)
      : [];
    return {
      status:hasNationalStatus?"partially-determined":"provisional-awaiting-national-status",
      places:{
        brasileiraoSerieD2028:{clubs:serieD,required:2,source:"Carioca 2027 — classificação geral; excluídos clubes das Séries A, B e C de 2028"},
        copaDoBrasil2028:{clubs:copa,required:5,status:copa.length?"determined":"awaiting-2026-carioca-results",source:"REC FERJ 2027, art. 31, II: quatro melhores do Carioca 2026 e campeão da Taça Rio 2026"}
      }
    };
  }
  if(competitionId==="paulista-a1-2027"){
    const serieDInitial=takeEligible(finalRanking,3,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C","D"],2027));
    const serieD=[...serieDInitial];
    if(serieD.length<3){
      const extraA1=takeEligible(finalRanking,3-serieD.length,clubId=>!serieD.includes(clubId)&&!hasAnyNational(nationalStatusByClub,clubId));
      serieD.push(...extraA1);
      if(serieD.length<3&&finalRanking.every(row=>hasAnyNational(nationalStatusByClub,row.clubId))){
        serieD.push(...takeEligible(paulistaA2Ranking,3-serieD.length,clubId=>!hasSeries(nationalStatusByClub,clubId,["A","B","C","D"],2027)));
      }
    }
    const copaInitial=takeEligible(finalRanking,5,clubId=>!hasSeries(nationalStatusByClub,clubId,["A"],2028));
    const copa=[...copaInitial];
    const allA1HaveCopa=finalRanking.every(row=>hasSeries(nationalStatusByClub,row.clubId,["A"],2028)||statusOf(nationalStatusByClub,row.clubId).copaDoBrasil2028||copa.includes(row.clubId));
    if(copa.length<5&&allA1HaveCopa){
      copa.push(...takeEligible(paulistaA2Ranking,5-copa.length,clubId=>!copa.includes(clubId)&&!hasSeries(nationalStatusByClub,clubId,["A"],2028)&&!statusOf(nationalStatusByClub,clubId).copaDoBrasil2028));
    }
    return {
      status:hasNationalStatus?"determined-with-current-national-status":"provisional-awaiting-national-status",
      places:{
        brasileiraoSerieD2028:{clubs:uniqueByClub(serieD.map(clubId=>({clubId}))).map(row=>row.clubId),required:3,source:"Paulistão A1 2027 — três melhores classificados elegíveis; regras de preenchimento dos arts. 71, §§1º e 2º"},
        copaDoBrasil2028:{clubs:uniqueByClub(copa.map(clubId=>({clubId}))).map(row=>row.clubId),required:5,source:"Paulistão A1 2027 — cinco melhores classificados, excluídos clubes da Série A de 2028; art. 72"}
      }
    };
  }
  return {status:"unsupported-competition",places:{}};
}
