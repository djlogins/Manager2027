function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function dateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ""))) return "Data não definida";
  return new Date(value + "T12:00:00").toLocaleDateString("pt-BR", { day:"2-digit", month:"short" });
}
function resolveName(id, resolver) { return esc(resolver?.(id) ?? id); }
function heading(step, competition, clubNameValue) {
  const titles = ["Relatório da partida","Resultados da rodada","Desenvolvimento dos atletas","Processamento e salvamento"];
  const descriptions = [
    "Confira o placar, as estatísticas e os principais acontecimentos registrados pelo motor.",
    "Veja os confrontos desta etapa e a classificação recalculada com os resultados já salvos.",
    "Consulte os indicadores atuais do elenco. Nenhum atributo será alterado nesta etapa.",
    "O jogo vai conferir o resultado, reconstruir os dados da rodada, consultar o elenco e confirmar o processamento."
  ];
  return '<div class="post-match-heading"><p class="eyebrow">PÓS-JOGO • '+esc(competition?.shortName ?? competition?.name ?? "COMPETIÇÃO")+'</p><h3 id="post-match-title">'+titles[step]+'</h3><p>'+esc(descriptions[step])+'</p><p>'+esc(clubNameValue)+' • Temporada 2027</p></div><div class="post-match-step"><span>ETAPA '+(step+1)+' DE 4</span><strong>'+Math.round((step+1)*25)+'%</strong></div>';
}
function scoreBlock(match, result, resolver, crestResolver) {
  const homeCrest = crestResolver?.(match.home) ?? "";
  const awayCrest = crestResolver?.(match.away) ?? "";
  return '<div class="post-match-score"><div class="post-match-score-team">'+homeCrest+'<span>'+resolveName(match.home,resolver)+'</span></div><strong>'+Number(result.homeGoals ?? 0)+' x '+Number(result.awayGoals ?? 0)+'</strong><div class="post-match-score-team">'+awayCrest+'<span>'+resolveName(match.away,resolver)+'</span></div></div>';
}
function eventRows(result) {
  const highlights = Array.isArray(result.simulation?.matchHighlights) ? result.simulation.matchHighlights : [];
  const source = highlights.length ? highlights : (result.simulation?.events ?? []);
  const events = source.filter(item => ["goal","penalty-goal","yellow-card","red-card","gol","cartao-amarelo","cartao-vermelho"].includes(item.type));
  if (!events.length) return '<p class="post-match-muted">Nenhum gol ou cartão foi registrado nesta partida.</p>';
  return '<ul class="post-match-events">'+events.map(item => {
    const isGoal=["goal","penalty-goal","gol"].includes(item.type);
    const cardLabel=["yellow-card","cartao-amarelo"].includes(item.type)?"Advertido: ":["red-card","cartao-vermelho"].includes(item.type)?"Expulso: ":"";
    const playerLabel=item.playerName?(isGoal?" • Autor: "+esc(item.playerName):cardLabel?" • "+cardLabel+esc(item.playerName):""):"";
    return '<li><strong>'+esc(item.minute ?? "—")+"' </strong><span>"+esc(item.description ?? item.playerName ?? "Acontecimento registrado")+(item.teamName ? " • "+esc(item.teamName) : "")+playerLabel+'</span></li>';
  }).join("")+'</ul>';
}
function stat(label, home, away) {
  return '<div class="post-match-stat"><span>'+label+'</span><strong>'+Number(home ?? 0)+' x '+Number(away ?? 0)+'</strong></div>';
}
function playerRatingsSection(result) {
  const ratings=Array.isArray(result.simulation?.playerRatings)?result.simulation.playerRatings:[];
  if(!ratings.length)return '<p class="post-match-note">Notas individuais não estão disponíveis para esta partida porque não há registros individuais suficientes no resultado salvo.</p>';
  const groups=[["home","MANDANTE"],["away","VISITANTE"]].map(([side,label])=>{
    const rows=ratings.filter(p=>p.side===side);if(!rows.length)return "";
    const average=rows.reduce((sum,p)=>sum+Number(p.rating??0),0)/rows.length;
    return '<div class="post-match-section"><h4>'+label+' • MÉDIA '+average.toFixed(1)+'</h4><div class="post-match-rating-list">'+rows.map(p=>'<div class="post-match-rating-row"><span><strong>'+esc(p.shirtNumber??"•")+' • '+esc(p.name)+'</strong><small>'+esc(p.position??"—")+' • '+Number(p.minutesPlayed??0)+' min</small></span><b>'+Number(p.rating??0).toFixed(1)+'</b></div>').join("")+'</div></div>';
  }).join("");
  return '<div class="post-match-section"><h4>NOTAS INDIVIDUAIS</h4><p class="post-match-muted">Avaliação calculada pelos acontecimentos registrados e pelo desempenho de cada atleta em campo. Reservas que não entraram não recebem nota.</p></div>'+groups;
}

function reportScreen(match, result, resolver, crestResolver) {
  const stats = result.simulation?.stats ?? {};
  return scoreBlock(match,result,resolver,crestResolver)
    +'<div class="post-match-section"><h4>ESTATÍSTICAS DA PARTIDA</h4><div class="post-match-stats">'
    +stat("Finalizações",stats.homeShots,stats.awayShots)
    +stat("No alvo",stats.homeShotsOnTarget,stats.awayShotsOnTarget)
    +stat("Passes",stats.homePasses,stats.awayPasses)
    +stat("Desarmes",stats.homeTackles,stats.awayTackles)
    +stat("Faltas",stats.homeFouls,stats.awayFouls)
    +stat("Cartões amarelos",stats.homeYellowCards,stats.awayYellowCards)
    +stat("Cartões vermelhos",stats.homeRedCards,stats.awayRedCards)
    +'</div></div><div class="post-match-section"><h4>GOLS E CARTÕES</h4>'+eventRows(result)+'</div>'
    +playerRatingsSection(result);
}
function roundScreen(match, season, career, resolver) {
  const fixtures = season.getAvailableMatches().filter(item => {
    if (match.phase != null) return item.phase === match.phase && String(item.round ?? "") === String(match.round ?? "");
    return String(item.round ?? "") === String(match.round ?? "");
  });
  const matches = fixtures.length ? fixtures : [match];
  const fixtureHtml = matches.map(item => {
    const played = item.status === "played" || Number.isInteger(item.homeGoals) && Number.isInteger(item.awayGoals);
    return '<div class="post-match-fixture"><span>'+resolveName(item.home,resolver)+'</span><strong>'+(played ? Number(item.homeGoals)+' x '+Number(item.awayGoals) : 'AGENDADO')+'</strong><span>'+resolveName(item.away,resolver)+'</span><small>'+(played ? "Resultado registrado" : "Data oficial: "+dateLabel(item.date))+'</small></div>';
  }).join("");
  const standings = season.getGroups().map(group => {
    const rows = season.getStandings(group.id);
    return '<div class="post-match-section"><h4>'+esc(group.name).toUpperCase()+'</h4><div class="post-match-table-wrap"><table class="post-match-table"><thead><tr><th>#</th><th>CLUBE</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>PTS</th></tr></thead><tbody>'+rows.map((row,index)=>'<tr class="'+(row.clubId===career.clubId?'post-match-user-club':'')+'"><td>'+(index+1)+'</td><td>'+esc(row.clubName)+'</td><td>'+row.played+'</td><td>'+row.wins+'</td><td>'+row.draws+'</td><td>'+row.losses+'</td><td>'+row.goalDifference+'</td><td><strong>'+row.points+'</strong></td></tr>').join("")+'</tbody></table></div></div>';
  }).join("");
  return '<div class="post-match-section"><h4>CONFRONTOS DA MESMA RODADA / FASE</h4><div class="post-match-fixtures">'+fixtureHtml+'</div><p class="post-match-muted">Partidas futuras aparecem sem placar. Somente resultados já registrados entram na classificação.</p></div>'+standings;
}
function playersScreen(players) {
  const rows = players.length ? players.map(player => {
    const overall = Number.isInteger(player.overall) && player.overall >= 1 && player.overall <= 99 ? player.overall : null;
    const potential = Number.isInteger(player.potential) && player.potential >= 1 && player.potential <= 99 ? player.potential : null;
    const meter = overall !== null && potential !== null
      ? '<div class="post-match-development-meter" data-player-development-meter style="--overall-level:'+overall+'%;--potential-level:'+potential+'%" role="img" aria-label="Overall '+overall+' de 99; potencial '+potential+' de 99"><span></span><i></i></div>'
      : '';
    return '<div class="post-match-player"><strong>'+esc(player.shirtName || player.popularName || player.displayName || player.name || player.fullName || "Jogador")+'</strong><span>OVER '+(overall ?? "—")+'</span><small>'+esc(player.position ?? "Posição não informada")+' • Potencial: '+(potential ?? "Não cadastrado")+'</small>'+meter+'</div>';
  }).join("") : '<p class="post-match-muted">Elenco não disponível para consulta nesta carreira.</p>';
  return '<div class="post-match-section"><h4>ELENCO ATUAL • '+players.length+' ATLETAS</h4><div class="post-match-squad">'+rows+'</div></div><p class="post-match-note">Indicador visual: a barra mostra o OVER atual e a marca mostra o potencial cadastrado, ambos na escala de 1 a 99. Não representa treino realizado nem evolução automática. Nenhum OVER ou potencial foi modificado.</p>';
}
function processingScreen() {
  return '<div class="post-match-section"><p class="post-match-progress-value" data-post-match-progress-value>0%</p><div class="post-match-progress"><span data-post-match-progress-fill></span></div><p class="post-match-muted" data-post-match-progress-status>Aguardando confirmação do processamento.</p><ul class="post-match-task-list"><li data-post-match-task="1">Conferir o resultado salvo</li><li data-post-match-task="2">Recalcular calendário e classificação</li><li data-post-match-task="3">Consultar o elenco sem alterar atributos</li><li data-post-match-task="4">Confirmar e salvar o processamento</li></ul><p class="post-match-error" data-post-match-processing-error hidden>O processamento não foi concluído. Você pode tentar novamente.</p><div class="post-match-actions"><button type="button" class="primary-button" data-process-post-match>PROCESSAR E CONCLUIR</button></div></div>';
}
export function renderPostMatchScreen({ step=0, match, result, career, competition, season, players=[], clubName: managedClubName="", getClubName, getClubCrest }) {
  const current = Math.max(0,Math.min(3,Number(step)||0));
  const top = heading(current,competition,managedClubName);
  let body = "";
  if (current===0) body = reportScreen(match,result,getClubName,getClubCrest);
  if (current===1) body = roundScreen(match,season,career,getClubName);
  if (current===2) body = playersScreen(players);
  if (current===3) body = processingScreen();
  const action = current===3 ? "" : '<div class="post-match-actions"><button type="button" class="primary-button" data-post-match-next>SEGUIR</button></div>';
  return top+body+action;
}
