import { renderClubCrest } from "../../ui/club-crest.js";
import { generatePlayerAttributes } from "../../core/player-attributes.js";

const positions = {
  GOL: "Goleiros", ZAG: "Zagueiros", LE: "Laterais-esquerdos", LD: "Laterais-direitos",
  VOL: "Volantes", MC: "Meias centrais", MEI: "Meias ofensivos",
  PE: "Pontas esquerdas", PD: "Pontas direitas", ATA: "Atacantes", UNK: "Posição em avaliação"
};
const groups = [
  { title: "GOLEIROS", codes: ["GOL"] },
  { title: "DEFESA", codes: ["ZAG", "LE", "LD"] },
  { title: "MEIO-CAMPO", codes: ["VOL", "MC", "MEI"] },
  { title: "ATAQUE", codes: ["PE", "PD", "ATA"] },
  { title: "OUTROS", codes: ["UNK"] }
];
const categoryLabels = { professional: "Profissional", sub20: "Categorias de base", sub17: "Categorias de base" };
const statusLabels = { confirmed: "Contrato confirmado", candidate: "Em avaliação", youth: "Formado na base", "loaned-out": "Emprestado" };
const attributeLabels = {pace:"Ritmo",shooting:"Finalização",passing:"Passe",dribbling:"Drible",defending:"Defesa",physical:"Físico",diving:"Mergulho",handling:"Manejo",kicking:"Reposição",reflexes:"Reflexos",speed:"Velocidade",positioning:"Posicionamento",acceleration:"Aceleração",sprintSpeed:"Velocidade",attackingPosition:"Posicionamento ofensivo",finishing:"Precisão nas finalizações",shotPower:"Força do chute",longShots:"Chutes de longe",volleys:"Voleios",penalties:"Pênaltis",headingAccuracy:"Precisão de cabeça",vision:"Visão",crossing:"Cruzamento",freeKickAccuracy:"Falta",shortPassing:"Passe curto",longPassing:"Passe longo",curve:"Efeito",agility:"Agilidade",balance:"Equilíbrio",reactions:"Reações",ballControl:"Controle de bola",composure:"Compostura",interceptions:"Interceptações",defensiveAwareness:"Consciência defensiva",standingTackle:"Desarme em pé",slidingTackle:"Carrinho",jumping:"Impulsão",stamina:"Fôlego",strength:"Força",aggression:"Agressividade"};
const attributeGroups=[{title:"Ritmo",keys:["acceleration","sprintSpeed"]},{title:"Finalização",keys:["attackingPosition","finishing","shotPower","longShots","volleys","penalties","headingAccuracy"]},{title:"Passe",keys:["vision","crossing","freeKickAccuracy","shortPassing","longPassing","curve"]},{title:"Drible",keys:["agility","balance","reactions","ballControl","dribbling","composure"]},{title:"Defesa",keys:["interceptions","defensiveAwareness","standingTackle","slidingTackle"]},{title:"Físico",keys:["jumping","stamina","strength","aggression"]}];
const focusLabels={balanced:"Equilibrado",pace:"Ritmo",shooting:"Finalização",passing:"Passe",dribbling:"Drible",defending:"Defesa",physical:"Físico",goalkeeper:"Goleiro"};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[char]);
const number = value => Number.isInteger(value) ? value : "—";
export function getRelatedRosterStatus(players = [], relatedIds = []) {
 const ids = new Set(Array.isArray(relatedIds) ? relatedIds : []); const selected = players.filter(player => ids.has(player.id)); const goalkeepers = selected.filter(player => player.position === "GOL").length;
 return { count: ids.size, goalkeepers, ready: ids.size >= 20 && ids.size <= 25 && goalkeepers >= 2 };
}
const initials = name => String(name || "Jogador").trim().split(/\s+/).slice(0,2).map(part => part[0] || "").join("").toUpperCase();
function portraitIndex(key) {
  let hash=2166136261; for(const char of String(key || "player")) { hash ^= char.charCodeAt(0); hash=Math.imul(hash,16777619); }
  return (hash>>>0)%16;
}
function renderProfile(player, clubName) {
  const goalkeeper=player.position==="GOL";
  const generated=generatePlayerAttributes(player);
  const attrs=generated.ok?generated.attributes:{};
  const groupsToRender=goalkeeper?[{title:"Goleiro",keys:["diving","handling","kicking","reflexes","speed","positioning"]}]:attributeGroups;
  const index=portraitIndex(player.portraitKey||player.id);
  const status=player.rosterRole==="owner"?"Emprestado a outro clube • indisponível":player.movementType==="loan"?"Empréstimo recebido • disponível":statusLabels[player.contractStatus]||"Vínculo em conferência";
  const extras=[["Nome completo",player.fullName||player.name],["Idade",Number.isInteger(player.age)?player.age+" anos":"Não informada"],["Posição",positions[player.position]||"Em avaliação"],["Categoria",categoryLabels[player.squadCategory]||"Não informada"],["Situação",status]];
  const attributes=generated.ok?`<section class="player-profile-section"><h3>Atributos estimados</h3>${groupsToRender.map(group=>{const keys=group.keys.filter(key=>Number.isInteger(attrs[key]));return keys.length?`<div class="player-profile-attribute-group"><h4>${group.title}</h4><div>${keys.map(key=>`<span><small>${attributeLabels[key]||key}</small><strong>${attrs[key]}</strong></span>`).join("")}</div></div>`:"";}).join("")}<p class="player-profile-note">Notas geradas pelo modelo do Manager2027 com base na posição e no geral cadastrado. São estimativas de jogo, não avaliações oficiais.</p></section>`:'<p class="career-muted">Não foi possível gerar atributos: posição ou dados básicos insuficientes.</p>';
  const focusOptions=goalkeeper?["balanced","goalkeeper"]:["balanced","pace","shooting","passing","dribbling","defending","physical"];
  const currentFocus=focusOptions.includes(player.developmentFocus)?player.developmentFocus:"balanced";
  const training=`<section class="player-profile-section"><h3>Desenvolvimento</h3><label class="player-development-label" for="player-development-${escapeHtml(player.id)}">Foco de treinamento</label><select id="player-development-${escapeHtml(player.id)}" data-player-development-focus="${escapeHtml(player.id)}">${focusOptions.map(focus=>`<option value="${focus}"${focus===currentFocus?" selected":""}>${focusLabels[focus]}</option>`).join("")}</select><p class="player-profile-note">O treinamento é processado semanalmente quando o calendário avança. Idade e potencial influenciam a evolução; o potencial limita o geral.</p></section>`;
  const disciplineRecord=player.discipline??{};
  const disciplineHistory=Array.isArray(disciplineRecord.history)?disciplineRecord.history:[];
  const disciplineStatus=Number(disciplineRecord.suspendedMatches??0)>0?"Suspenso • precisa cumprir "+Number(disciplineRecord.suspendedMatches)+" partida(s)": "Sem suspensão pendente";
  const disciplineRows=disciplineHistory.length?disciplineHistory.slice(-5).reverse().map(item=>`<li><strong>${escapeHtml(item.date||"Data não informada")}</strong><span>${Number(item.yellowCards??0)} amarelo(s)${item.redCard?(item.redCardType==="second-yellow"?" • Expulsão por segundo amarelo":" • Vermelho direto"):""}</span></li>`).join(""):'<li><span>Sem cartões registrados nesta competição.</span></li>';
  const discipline=`<section class="player-profile-section"><h3>Disciplina • ${escapeHtml(player.disciplineCompetitionName||"Competição atual")}</h3><div class="player-profile-details"><span><small>Amarelos acumulados</small><strong>${Number(disciplineRecord.yellowCards??0)}</strong></span><span><small>Vermelhos na temporada</small><strong>${Number(disciplineRecord.redCards??0)}</strong></span><span><small>Situação</small><strong>${escapeHtml(disciplineStatus)}</strong></span></div><ul class="player-profile-discipline-history">${disciplineRows}</ul><p class="player-profile-note">O controle disciplinar é separado por competição e temporada. Suspensões são cumpridas na próxima partida da mesma competição.</p></section>`;
  return `<div class="player-profile-backdrop" data-squad-profile-backdrop><section class="player-profile-modal" role="dialog" aria-modal="true" aria-labelledby="squad-profile-name" tabindex="-1">
    <button type="button" class="player-profile-close" data-squad-profile-close aria-label="Fechar ficha">×</button>
    <header class="player-profile-header"><div class="player-profile-avatar" style="--portrait-x:${(index%4)*100/3}%;--portrait-y:${Math.floor(index/4)*100/3}%" role="img" aria-label="Retrato ilustrado de ${escapeHtml(player.name)}"><span>${escapeHtml(initials(player.name))}</span></div><div><p class="eyebrow">FICHA DO JOGADOR</p><h2 id="squad-profile-name">${escapeHtml(player.name)}</h2><p>${escapeHtml(positions[player.position]||"Posição em avaliação")}</p><small>${escapeHtml(clubName)}</small></div></header>
    <div class="player-profile-ratings"><span><strong>${number(player.overall)}</strong><small>GERAL</small></span><span><strong>${number(player.potential)}</strong><small>POTENCIAL</small></span><span><strong>${number(player.shirtNumber)}</strong><small>CAMISA</small></span></div>
    <section class="player-profile-section"><h3>Informações</h3><div class="player-profile-details">${extras.map(([label,value])=>`<span><small>${label}</small><strong>${escapeHtml(value)}</strong></span>`).join("")}</div></section>
    ${attributes}${training}${discipline}<p class="player-profile-note">As notas estimadas são calculadas uma vez e passam a evoluir dentro desta carreira. Elencos globais e outras carreiras não são alterados.</p>
  </section></div>`;
}
export function renderCareerSquadPanel({ career, engine, getClubName = id => id }) {
  if (!career || !engine) return "";
  const roster=engine.getClubRoster(career.clubId);
  const selectable=engine.getSelectablePlayers(career.clubId);
  const clubName=getClubName(career.clubId);
  const ordered=[...roster].sort((a,b)=>(["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"].indexOf(a.position)-["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"].indexOf(b.position)) || String(a.name).localeCompare(String(b.name),"pt-BR"));
  const summary=`<div class="squad-summary"><div><strong>${roster.length}</strong><small>NO ELENCO</small></div><div><strong>${selectable.length}</strong><small>DISPONÍVEIS</small></div><div><strong>${roster.filter(p=>p.rosterRole==="owner").length}</strong><small>EMPRESTADOS</small></div></div>`;
  const relatedIds = Array.isArray(career.squadRelatedPlayerIds) ? career.squadRelatedPlayerIds : [];
  const relatedStatus = getRelatedRosterStatus(selectable, relatedIds);
  const relatedStatusText = relatedStatus.ready ? "Lista pronta para o pré-jogo." : `${Math.max(0,20-relatedStatus.count)} atleta(s) para atingir o mínimo de 20 • ${Math.max(0,2-relatedStatus.goalkeepers)} goleiro(s) para cumprir o mínimo de 2.`;
  const filters=[["all","Todos"],["professional","Profissional"],["base","Categorias de base"]];
  const filterHtml=filters.map(([value,label],i)=>`<button type="button" class="squad-filter${i===0?" is-active":""}" data-squad-filter="${value}" aria-pressed="${i===0}">${label}</button>`).join("");
  const sections=groups.map(group=>{
    const players=ordered.filter(p=>group.codes.includes(p.position));
    if(!players.length)return "";
    return `<section class="squad-position-group"><div class="squad-group-heading"><h3>${group.title}</h3><span>${players.length}</span></div><div class="squad-player-list">${players.map(player=>{
      const category=player.squadCategory || "professional";
      const role=player.rosterRole==="owner"?"Emprestado a outro clube":player.movementType==="loan"?"Empréstimo recebido":statusLabels[player.contractStatus]||"Vínculo em avaliação";
      const related = relatedIds.includes(player.id);
      const canSelect = selectable.some(item => item.id === player.id);
      const filterCategory = category === "professional" ? "professional" : "base";
      return `<div class="squad-player-entry" data-squad-category="${filterCategory}" data-squad-search="${escapeHtml((player.name+" "+(player.fullName||"")+" "+(positions[player.position]||"")).toLocaleLowerCase("pt-BR"))}">
        <button type="button" class="squad-player-card" data-squad-player-id="${escapeHtml(player.id)}" aria-haspopup="dialog">
          <span class="squad-shirt">${number(player.shirtNumber)}</span><span class="squad-player-copy"><strong>${escapeHtml(player.name)}</strong><small>${escapeHtml(positions[player.position]||"Posição em avaliação")} • ${Number.isInteger(player.age)?player.age+" anos":"idade pendente"}</small><small class="squad-player-status">${escapeHtml(role)}${category!=="professional"?" • Categorias de base":""}</small></span><span class="squad-player-rating"><strong>${number(player.overall)}</strong><small>GER</small></span><span class="squad-player-rating"><strong>${number(player.potential)}</strong><small>POT</small></span>
        </button><button type="button" class="squad-related-toggle${related?" is-selected":""}" data-squad-related-toggle="${escapeHtml(player.id)}" aria-pressed="${related}" ${canSelect?"":"disabled"}>${canSelect?(related?"REMOVER":"RELACIONAR"):"INDISPONÍVEL"}</button>
      </div>`;
    }).join("")}</div></section>`;
  }).join("");
  return `<section class="season-panel career-squad-panel" aria-label="Meu elenco">
    <div class="squad-club-heading">${renderClubCrest(career.clubId,{className:"club-crest club-crest-list"})}<div><p class="eyebrow">ELENCO DA CARREIRA</p><h3>${escapeHtml(clubName)}</h3><small>Dados exclusivos deste save</small></div></div>
    ${summary}<section class="squad-related-panel" aria-label="Lista permanente de relacionados"><div class="squad-related-title"><div><p class="eyebrow">LISTA PERMANENTE</p><h3>Relacionados</h3></div><strong data-squad-related-count>${relatedStatus.count}/25</strong></div><p class="squad-related-rules">Mínimo de 20 • máximo de 25 • pelo menos 2 goleiros</p><p class="squad-related-feedback" data-squad-related-status>${escapeHtml(relatedStatusText)}</p></section><label class="squad-search-label" for="squad-search">Buscar jogador</label><input id="squad-search" class="squad-search" type="search" placeholder="Digite o nome ou a posição">
    <div class="squad-filters" role="group" aria-label="Filtrar por categoria">${filterHtml}</div>
    ${sections || '<p class="career-muted">O elenco deste clube ainda não possui jogadores cadastrados.</p>'}
    <p class="career-muted">Toque em um atleta para abrir sua ficha. Os jogadores emprestados para outros clubes continuam vinculados ao clube, mas não ficam disponíveis para escalação.</p>
    <div data-squad-profile-container></div>
  </section>`;
}
export function renderCareerSquadProfile(player, clubName) { return renderProfile(player,clubName); }
