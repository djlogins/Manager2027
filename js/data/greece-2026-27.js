// Grécia 2026/27 — participantes masculinos, com escudos oficiais em SVG transparente.
const LOGO_BASE = "https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/greece/";
const logo = file => LOGO_BASE + encodeURIComponent(file);
const league = (id, name, crest, cupSeed, europeanEntrant = false, uelLeaguePhase = false, previousSeasonPoints = null) => ({
  id: "gr-" + id, name, country: "Grécia", countryId: "greece",
  competitionIds: ["greece-super-league-2026-27", "greece-cup-2026-27"],
  crestSource: logo(crest), tier: "super-league-1", cupSeed, europeanEntrant, uelLeaguePhase, previousSeasonPoints
});
const cupOnly = (id, name, crest, cupSeed, previousSeasonPoints = null) => ({
  id: "gr-" + id, name, country: "Grécia", countryId: "greece",
  competitionIds: ["greece-cup-2026-27"], tier: "super-league-2-cup-only", cupSeed, previousSeasonPoints,
  ...(crest ? { crestSource: crest.startsWith("http") ? crest : logo(crest) } : {})
});

export const greeceSuperLeagueClubs2026_27 = Object.freeze([
  league("aek-athens", "AEK Atenas", "AEK_Athens.svg", 1, true, false, 72),
  league("olympiacos", "Olympiacos", "Olympiacos.svg", 2, true, true, 66),
  league("paok", "PAOK", "PAOK.svg", 3, true, false, 64),
  league("panathinaikos", "Panathinaikos", "Panathinaikos.svg", 4, true, false, 52),
  league("ofi", "OFI", "OFI.svg", 6, true, true, 23),
  league("aris-thessaloniki", "Aris", "Aris_Thessaloniki.svg", 8, false, false, 31),
  league("asteras-tripolis", "Asteras Tripolis", "Asteras_Tripolis.svg", 14, false, false, 36),
  league("atromitos", "Atromitos", "Atromitos.svg", 9, false, false, 46),
  league("kifisia", "A.E. Kifisia", "A.E._Kifisia.svg", 10, false, false, 41),
  league("iraklis", "Iraklis", "Iraklis_Thessaloniki.svg", 15, false, false, 38),
  league("kalamata", "Kalamata", "Kalamata.svg", 16, false, false, 38),
  league("levadiakos", "Levadiakos", "Levadiakos.svg", 5, false, false, 31),
  league("panetolikos", "Panetolikos", "Panetolikos.svg", 11, false, false, 36),
  league("volos", "Volos NFC", "Volos_NFC.svg", 7, false, false, 17)
]);

// Participantes exclusivos da Copa: 13 clubes da Super League 2 (sem equipes B)
// e o campeão da Copa dos Amadores 2025/26, AO Trikala.
export const greeceCupOnlyClubs2026_27 = Object.freeze([
  cupOnly("ael", "AEL", "Larissa.svg", 12, 30),
  cupOnly("panserraikos", "Panserraikos", "Panserraikos.svg", 13, 29),
  cupOnly("panionios", "Panionios", "Panionios.svg", 21, 29),
  cupOnly("marko", "Marko", "Marko.svg", 22, 25),
  cupOnly("athens-kallithea", "Athens Kallithea", "Athens_Kallithea.svg", 18, 32),
  cupOnly("hellas-syros", "Hellas Syros", "Hellas_Syros.svg", 17, 33),
  cupOnly("niki-volou", "Niki Volou", "Niki_Volou.svg", 20, 29),
  cupOnly("nestos-chrysoupoli", "Nestos Chrysoupoli", "Nestos_Chrysoupoli.svg", 19, 31),
  cupOnly("anagennisi-karditsa", "Anagennisi Karditsa", "Anagennisi_Karditsa.svg", 23, 22),
  cupOnly("panthrakikos", "Panthrakikos", "https://webp.vp.cdn.pxr.nl/tag/clubs/21z0usjfz2afquuoxqqdr2gz0.png?width=1200", 25, 12),
  cupOnly("apollon-kalamaria", "Apollon Kalamaria", "https://images.seeklogo.com/logo-png/0/1/apollon-kalamaria-fc-logo-png_seeklogo-9756.png", 24, 13),
  cupOnly("zakynthos", "Zakynthos", "https://images.seeklogo.com/logo-png/27/1/aps-zakynthos-fc-logo-png_seeklogo-271455.png", 26, 11),
  cupOnly("pas-pyrgos", "PAS Pyrgos", "https://commons.wikimedia.org/wiki/Special:FilePath/PYRGOS_AFC_OFFICIAL_EMBLEM_2026.svg", 27, 8),
  cupOnly("ao-trikala", "AO Trikala", "https://commons.wikimedia.org/wiki/Special:FilePath/AO_Trikala_(logo).svg", 28)
]);

export const greeceCupParticipants2026_27 = Object.freeze([
  ...greeceSuperLeagueClubs2026_27,
  ...greeceCupOnlyClubs2026_27
]);
