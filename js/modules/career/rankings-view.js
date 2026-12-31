import { getCareerCbfPoints, getCareerConmebolBreakdown } from "../../core/club-rankings-engine.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function rankingRows(career, kind, getClubName, year) {
  const state = career.rankingsState ?? {};
  const baseline = Array.isArray(state[kind]) ? state[kind] : [];
  const records = Array.isArray(state[kind + "SeasonRecords"]) ? state[kind + "SeasonRecords"] : [];
  const ids = new Set([...baseline, ...records].map(row => row.clubId).filter(Boolean));
  const positionByClub = new Map(baseline.map(row => [row.clubId, row.position]));
  return [...ids].map(clubId => {
    const breakdown = kind === "conmebol" ? getCareerConmebolBreakdown(state, clubId, year) : null;
    return {
      clubId,
      name: getClubName(clubId),
      points: kind === "cbf" ? getCareerCbfPoints(state, clubId, year) : breakdown.total,
      historic: breakdown?.historic ?? 0,
      performance: breakdown?.performance ?? 0,
      officialPosition: positionByClub.get(clubId) ?? null
    };
  }).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, "pt-BR"));
}

function renderTable({ title, subtitle, rows, currentClubId, decimals = 0, breakdown = false }) {
  const currentIndex = rows.findIndex(row => row.clubId === currentClubId);
  const format = value => Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals
  });
  const body = rows.map((row, index) => {
    const points = breakdown
      ? '<td>' + format(row.historic) + '</td><td>' + format(row.performance) + '</td><td><strong>' + format(row.points) + '</strong></td>'
      : '<td><strong>' + format(row.points) + '</strong></td>';
    return '<tr class="' + (row.clubId === currentClubId ? "user-club" : "") + '">' +
      '<td>' + (index + 1) + 'º</td>' +
      '<td><strong>' + escapeHtml(row.name) + '</strong></td>' +
      '<td>' + (row.officialPosition ? row.officialPosition + "º" : "—") + '</td>' +
      points + '</tr>';
  }).join("");
  const currentPosition = currentIndex >= 0 ? (currentIndex + 1) + "º lugar" : "Ainda sem pontuação";
  const currentPoints = currentIndex >= 0 ? format(rows[currentIndex].points) : "—";
  const headers = breakdown
    ? "<th>Histórico</th><th>Desempenho</th><th>Total</th>"
    : "<th>Pontos na carreira</th>";
  return '<section class="season-panel career-ranking-panel">' +
    '<div class="career-ranking-heading"><div><p class="eyebrow">' + escapeHtml(subtitle) +
    '</p><h3>' + escapeHtml(title) + '</h3></div>' +
    '<div class="career-ranking-current"><small>SEU CLUBE</small><strong>' + currentPosition +
    '</strong><span>' + currentPoints + ' pontos</span></div></div>' +
    (rows.length ? '<div class="standings-scroll"><table class="standings-table career-ranking-table' +
      (breakdown ? ' is-conmebol' : '') + '"><thead><tr><th>#</th><th>Clube</th><th>Pos. oficial 2027</th>' +
      headers + '</tr></thead><tbody>' + body + '</tbody></table></div>' :
      '<p class="career-muted">Ainda não há pontuação registrada.</p>') +
    '</section>';
}

export function renderCareerRankingsPanel({ career, getClubName = id => id } = {}) {
  if (!career) return "";
  const year = Math.max(2027, Number(career.season) || Number(String(career.currentDate ?? "").slice(0, 4)) || 2027);
  const cbfRows = rankingRows(career, "cbf", getClubName, year);
  const conmebolRows = rankingRows(career, "conmebol", getClubName, year);
  const cbfIsProvisional = (career.rankingsState?.cbfSeasonRecords ?? []).some(row => row.year === year && row.provisional);
  return '<section class="career-ranking-intro">' +
    '<p class="eyebrow">RANKINGS OFICIAIS • TEMPORADA ' + year + '</p>' +
    '<p>As posições iniciais seguem as listas oficiais de 2027. As tabelas exibem os clubes com correspondência identificada no catálogo do jogo; clubes sem identificação segura não são associados por suposição.</p>' +
    '<p>Os pontos das novas temporadas são somados conforme os resultados desta carreira. A pontuação CONMEBOL acompanha jogos e fases registrados.</p>' +
    (cbfIsProvisional ? '<p><strong>CBF:</strong> pontuação parcial e provisória, calculada pela classificação atual e pelas fases já alcançadas na Copa do Brasil.</p>' : "") +
    '</section>' +
    renderTable({ title: "Ranking Nacional de Clubes", subtitle: "CBF • FUTEBOL MASCULINO", rows: cbfRows, currentClubId: career.clubId }) +
    renderTable({ title: "Ranking de Clubes", subtitle: "CONMEBOL • AMÉRICA DO SUL", rows: conmebolRows, currentClubId: career.clubId, decimals: 1, breakdown: true });
}
