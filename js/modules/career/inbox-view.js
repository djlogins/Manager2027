const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const dateLabel = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? "")) ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "Data não informada";
const sourceLabel = source => ({ contracts: "JOGADOR", club: "CLUBE", market: "MERCADO", staff: "COMISSÃO TÉCNICA", board: "DIRETORIA" })[source] ?? "CARREIRA";

export function renderCareerInboxPanel({ inbox, archived = false } = {}) {
  if (!inbox) return "";
  const messages = inbox.getMessages({ archived });
  const unread = inbox.getUnreadCount();
  const rows = messages.length ? messages.map(message => {
    const unreadClass = !message.read ? " is-unread" : "";
    return '<article class="career-inbox-message' + unreadClass + '" data-inbox-message="' + esc(message.id) + '">' +
      '<div class="career-inbox-message-top"><span class="career-inbox-source">' + sourceLabel(message.source) + '</span><time>' + dateLabel(message.date) + '</time></div>' +
      '<button type="button" class="career-inbox-open" data-inbox-open="' + esc(message.id) + '" aria-expanded="false"><strong>' + esc(message.title) + '</strong><span>' + esc(message.playerName ?? message.sender ?? "Manager2027") + '</span></button>' +
      '<p class="career-inbox-body" hidden>' + esc(message.body) + '</p>' +
      '<div class="career-inbox-actions">' +
      (message.read ? "" : '<button type="button" class="secondary-button" data-inbox-read="' + esc(message.id) + '">Marcar como lida</button>') +
      (archived ? '<button type="button" class="secondary-button" data-inbox-restore="' + esc(message.id) + '">Restaurar</button>' : '<button type="button" class="secondary-button" data-inbox-archive="' + esc(message.id) + '">Arquivar</button>') +
      '</div></article>';
  }).join("") : '<p class="career-muted">' + (archived ? "Nenhuma mensagem arquivada." : "Sua caixa de entrada está vazia.") + '</p>';
  return '<section class="system-panel career-inbox-panel" aria-label="Central de mensagens">' +
    '<div class="section-heading"><p class="eyebrow">COMUNICAÇÃO DA CARREIRA</p><h2>Central de mensagens</h2></div>' +
    '<div class="career-inbox-summary"><strong>' + unread + '</strong><span>mensagens não lidas</span></div>' +
    '<nav class="career-inbox-tabs" aria-label="Pastas de mensagens"><button type="button" class="' + (!archived ? "is-active" : "") + '" data-inbox-folder="inbox">Caixa de entrada</button><button type="button" class="' + (archived ? "is-active" : "") + '" data-inbox-folder="archive">Arquivadas</button></nav>' +
    '<div class="career-inbox-list">' + rows + '</div></section>';
}
