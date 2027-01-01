// Participantes da Albânia 2026/27 com escudos atuais em SVG e fundo transparente.
const LOGO_BASE = "https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/albania/";
const logo = file => LOGO_BASE + encodeURIComponent(file);
const club = (id, name, crestFile, competitionIds) => ({
  id: "alb-" + id,
  name,
  country: "Albânia",
  countryId: "albania",
  competitionIds,
  crestSource: logo(crestFile)
});

export const albaniaLeagueClubs2026_27 = [
  club("egnatia", "KF Egnatia", "Egnatia.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("elbasani", "AF Elbasani", "AF_Elbasani.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("vllaznia", "KF Vllaznia", "Vllaznia.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("dinamo-city", "FC Dinamo City", "Dinamo_City.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("partizani", "FK Partizani", "Partizani.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("tirana", "KF Tirana", "Tirana.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  { ...club("vora", "FK Vora", null, ["albania-superiore-2026-27","albania-cup-2026-27"]), crestSource: "https://commons.wikimedia.org/wiki/Special:FilePath/Fk_vora_2.png" },
  club("teuta", "KF Teuta", "Teuta.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("laci", "KF Laçi", "Laç.svg", ["albania-superiore-2026-27","albania-cup-2026-27"]),
  club("skenderbeu", "KF Skënderbeu", "Skënderbeu.svg", ["albania-superiore-2026-27","albania-cup-2026-27"])
];

export const albaniaCupOnlyClubs2026_27 = [
  club("besa", "KS Besa", "Besa.svg", ["albania-cup-2026-27"]),
  club("pogradeci", "KS Pogradeci", "Pogradec.svg", ["albania-cup-2026-27"]),
  club("flamurtari", "Flamurtari FC", "Flamurtari.svg", ["albania-cup-2026-27"]),
  club("bylis", "KF Bylis", "Bylis.svg", ["albania-cup-2026-27"]),
  {
    ...club("beselidhja", "KS Besëlidhja", null, ["albania-cup-2026-27"]),
    crestSource: "https://logo-index.com/wp-content/uploads/2026/06/beselidhja.svg"
  },
  {
    ...club("iliria", "KF Iliria", null, ["albania-cup-2026-27"]),
    crestSource: "https://logo-index.com/wp-content/uploads/2026/06/iliria.svg"
  }
];
