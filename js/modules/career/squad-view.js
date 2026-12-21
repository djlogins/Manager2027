import { renderClubCrest } from "../../ui/club-crest.js";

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
const categoryLabels = { professional: "Profissional", sub20: "Sub-20", sub17: "Sub-17" };
const statusLabels = { confirmed: "Contrato confirmado", candidate: "Em avaliação", youth: "Formado na base", "loaned-out": "Emprestado" };
const attributeLabels = { pace:"Velocidade",shooting:"Finalização",passing:"Passe",dribbling:"Drible",defending:"Defesa",physical:"Físico",diving:"Defesas",handling:"Manejo",kicking:"Reposição",reflexes:"Reflexos",speed:"Agilidade",positioning:"Posicionamento" };
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[char]);
const number = value => Number.isInteger(value) ? value : "—";
const initials = name => String(name || "Jogador").trim().split(/\s+/).slice(0,2).map(part => part[0] || "").join("").toUpperCase();
function portraitIndex(key) {
  let hash=2166136261; for(const char of String(key || "player")) { hash ^= char.charCodeAt(0); hash=Math.imul(hash,16777619); }
  return (hash>>>0)%16;
}
function renderProfile(player, clubName) {
  const goalkeeper=player.position==="GOL";
  const keys=goalkeeper?["diving","handling","kicking","reflexes","speed","positioning"]:["pace","shooting","passing","dribbling","defending","physical"];
  const attrs=player.attributes && typeof player.attributes==="object" ? player.attributes : {};
  const available=keys.filter(key=>Number.isInteger(attrs[key]));
  const index=portraitIndex(player.portraitKey || player.id);
  const status=player.rosterRole==="owner" ? "Emprestado a outro clube • indisponível" : player.movementType==="loan" ? "Empréstimo recebido • disponível" : statusLabels[player.contractStatus] || "Vínculo em conferência";
  const extras=[["Nome completo",player.fullName || player.name],["Idade",Number.isInteger(player.age)?player.age+" anos":"Não informada"],["Posição",positions[player.position] || "Em avaliação"],["Categoria",categoryLabels[player.squadCategory] || "Não informada"],["Situação",status]];
  const attributes=available.length ? `<section class="player-profile-section"><h3>Atributos</h3><div class="player-profile-attribute-group"><h4>${goalkeeper?"Goleiro":"Jogador de linha"}</h4><div>${available.map(key=>`<span><small>${attributeLabels[key]}</small><strong>${attrs[key]}</strong></span>`).join("")}</div></div></section>` : '<p class="career-muted">Atributos detalhados ainda não cadastrados para este jogador.</p>';
  return `<div class="player-profile-backdrop" data-squad-profile-backdrop><section class="player-profile-modal" role="dialog" aria-modal="true" aria-labelledby="squad-profile-name" tabindex="-1">
    <button type="button" class="player-profile-close" data-squad-profile-close aria-label="Fechar ficha">×</button>
    <header class="player-profile-header"><div class="player-profile-avatar" style="--portrait-x:${(index%4)*100/3}%;--portrait-y:${Math.floor(index/4)*100/3}%" role="img" aria-label="Retrato ilustrado de ${escapeHtml(player.name)}"><span>${escapeHtml(initials(player.name))}</span></div><div><p class="eyebrow">FICHA DO JOGADOR</p><h2 id="squad-profile-name">${escapeHtml(player.name)}</h2><p>${escapeHtml(positions[player.position] || "Posição em avaliação")}</p><small>${escapeHtml(clubName)}</small></div></header>
    <div class="player-profile-ratings"><span><strong>${number(player.overall)}</strong><small>GERAL</small></span><span><strong>${number(player.potential)}</strong><small>POTENCIAL</small></span><span><strong>${number(player.shirtNumber)}</strong><small>CAMISA</small></span></div>
    <section class="player-profile-section"><h3>Informações</h3><div class="player-profile-details">${extras.map(([label,value])=>`<span><small>${label}</small><strong>${escapeHtml(value)}</strong></span>`).join("")}</div></section>
    ${attributes}<p class="player-profile-note">A ficha usa somente informações cadastradas nesta carreira. Dados ausentes não são inventados.</p>
  </section></div>`;
}
export function renderCareerSquadPanel({ career, engine, getClubName = id => id }) {
  if (!career || !engine) return "";
  const roster=engine.getClubRoster(career.clubId);
  const selectable=engine.getSelectablePlayers(career.clubId);
  const clubName=getClubName(career.clubId);
  const ordered=[...roster].sort((a,b)=>(["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"].indexOf(a.position)-["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"].indexOf(b.position)) || String(a.name).localeCompare(String(b.name),"pt-BR"));
  const summary=`<div class="squad-summary"><div><strong>${roster.length}</strong><small>NO ELENCO</small></div><div><strong>${selectable.length}</strong><small>DISPONÍVEIS</small></div><div><strong>${roster.filter(p=>p.rosterRole==="owner").length}</strong><small>EMPRESTADOS</small></div></div>`;
  const filters=[["all","Todos"],["professional","Profissional"],["sub20","Sub-20"],["sub17","Sub-17"]];
  const filterHtml=filters.map(([value,label],i)=>`<button type="button" class="squad-filter${i===0?" is-active":""}" data-squad-filter="${value}" aria-pressed="${i===0}">${label}</button>`).join("");
  const sections=groups.map(group=>{
    const players=ordered.filter(p=>group.codes.includes(p.position));
    if(!players.length)return "";
    return `<section class="squad-position-group"><div class="squad-group-heading"><h3>${group.title}</h3><span>${players.length}</span></div><div class="squad-player-list">${players.map(player=>{
      const category=player.squadCategory || "professional";
      const role=player.rosterRole==="owner"?"Emprestado a outro clube":player.movementType==="loan"?"Empréstimo recebido":statusLabels[player.contractStatus]||"Vínculo em avaliação";
      return `<button type="button" class="squad-player-card" data-squad-player-id="${escapeHtml(player.id)}" data-squad-category="${escapeHtml(category)}" data-squad-search="${escapeHtml((player.name+" "+(player.fullName||"")+" "+(positions[player.position]||"")).toLocaleLowerCase("pt-BR"))}" aria-haspopup="dialog">
        <span class="squad-shirt">${number(player.shirtNumber)}</span><span class="squad-player-copy"><strong>${escapeHtml(player.name)}</strong><small>${escapeHtml(positions[player.position]||"Posição em avaliação")} • ${Number.isInteger(player.age)?player.age+" anos":"idade pendente"}</small><small class="squad-player-status">${escapeHtml(role)}${category!=="professional"?" • "+categoryLabels[category]:""}</small></span><span class="squad-player-rating"><strong>${number(player.overall)}</strong><small>GER</small></span><span class="squad-player-rating"><strong>${number(player.potential)}</strong><small>POT</small></span>
      </button>`;
    }).join("")}</div></section>`;
  }).join("");
  return `<section class="season-panel career-squad-panel" aria-label="Meu elenco">
    <div class="squad-club-heading">${renderClubCrest(career.clubId,{className:"club-crest club-crest-list"})}<div><p class="eyebrow">ELENCO DA CARREIRA</p><h3>${escapeHtml(clubName)}</h3><small>Dados exclusivos deste save</small></div></div>
    ${summary}<label class="squad-search-label" for="squad-search">Buscar jogador</label><input id="squad-search" class="squad-search" type="search" placeholder="Digite o nome ou a posição">
    <div class="squad-filters" role="group" aria-label="Filtrar por categoria">${filterHtml}</div>
    ${sections || '<p class="career-muted">O elenco deste clube ainda não possui jogadores cadastrados.</p>'}
    <p class="career-muted">Toque em um atleta para abrir sua ficha. Os jogadores emprestados para outros clubes continuam vinculados ao clube, mas não ficam disponíveis para escalação.</p>
    <div data-squad-profile-container></div>
  </section>`;
}
export function renderCareerSquadProfile(player, clubName) { return renderProfile(player,clubName); }
