import { getClubById } from "../data/clubs.js";
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char])); }
export function renderClubCrest(clubId, { className = "club-crest" } = {}) {
  const club = getClubById(clubId);
  const name = club?.name ?? clubId ?? "Clube";
  const initials = String(name).trim().replace(/[-_]+/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0] ?? "").join("").toUpperCase();
  const image = club?.crest ? '<img src="./' + esc(club.crest) + '" alt="" loading="lazy" decoding="async">' : club?.crestSource ? '<img src="' + esc(club.crestSource) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<span aria-hidden="true">' + esc(initials || "CL") + '</span>';
  return '<span class="club-crest ' + esc(className) + '" data-club-id="' + esc(club?.id ?? clubId ?? "") + '" role="img" aria-label="Escudo de ' + esc(name) + '">' + image + '</span>';
}