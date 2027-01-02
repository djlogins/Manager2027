// Clubes das três divisões inferiores da Inglaterra — temporada 2026/27.
// Escudos SVG transparentes: coleção pública JoseArroyave/football-logos.
// Os clubes da Premier League já estão cadastrados em european-leagues-2026-27.js.
const crest = file => `https://raw.githubusercontent.com/JoseArroyave/football-logos/main/logos/england/${file}.svg`;
const makeCupOnlyClub = (id, name, crestRef) => Object.freeze({
  id, name, country: "Inglaterra", countryId: "england",
  competitionIds: Object.freeze(["england-fa-cup-2026-27"]),
  crestSource: crestRef.startsWith("https://") ? crestRef : crest(crestRef)
});
const makeClub = (id, name, file, competitionId) => Object.freeze({
  id, name, country: "Inglaterra", countryId: "england",
  competitionIds: Object.freeze([competitionId, "england-fa-cup-2026-27", "england-efl-cup-2026-27"]),
  crestSource: crest(file)
});

export const englandChampionshipClubs2026_27 = Object.freeze([
  makeClub("birmingham-city-england","Birmingham City","Birmingham_City","england-championship-2026-27"),
  makeClub("blackburn-rovers","Blackburn Rovers","Blackburn_Rovers","england-championship-2026-27"),
  makeClub("bolton-wanderers","Bolton Wanderers","Bolton_Wanderers","england-championship-2026-27"),
  makeClub("bristol-city","Bristol City","Bristol_City","england-championship-2026-27"),
  makeClub("burnley","Burnley","Burnley","england-championship-2026-27"),
  makeClub("cardiff-city","Cardiff City","Cardiff_City","england-championship-2026-27"),
  makeClub("charlton-athletic","Charlton Athletic","Charlton_Athletic","england-championship-2026-27"),
  makeClub("derby-county","Derby County","Derby_County","england-championship-2026-27"),
  makeClub("lincoln-city","Lincoln City","Lincoln_City","england-championship-2026-27"),
  makeClub("middlesbrough","Middlesbrough","Middlesbrough","england-championship-2026-27"),
  makeClub("millwall","Millwall","Millwall","england-championship-2026-27"),
  makeClub("norwich-city","Norwich City","Norwich_City","england-championship-2026-27"),
  makeClub("portsmouth","Portsmouth","Portsmouth","england-championship-2026-27"),
  makeClub("preston-north-end","Preston North End","Preston_North_End","england-championship-2026-27"),
  makeClub("queens-park-rangers","Queens Park Rangers","Queens_Park_Rangers","england-championship-2026-27"),
  makeClub("sheffield-united","Sheffield United","Sheffield_United","england-championship-2026-27"),
  makeClub("southampton","Southampton","Southampton","england-championship-2026-27"),
  makeClub("stoke-city","Stoke City","Stoke_City","england-championship-2026-27"),
  makeClub("swansea-city","Swansea City","Swansea_City","england-championship-2026-27"),
  makeClub("watford","Watford","Watford","england-championship-2026-27"),
  makeClub("west-bromwich-albion","West Bromwich Albion","West_Bromwich_Albion","england-championship-2026-27"),
  makeClub("west-ham-united","West Ham United","West_Ham","england-championship-2026-27"),
  makeClub("wolverhampton-wanderers","Wolverhampton Wanderers","Wolverhampton_Wanderers","england-championship-2026-27"),
  makeClub("wrexham","Wrexham AFC","Wrexham_AFC","england-championship-2026-27")
]);

export const englandLeagueOneClubs2026_27 = Object.freeze([
  makeClub("afc-wimbledon","AFC Wimbledon","AFC_Wimbledon","england-league-one-2026-27"),
  makeClub("barnsley","Barnsley","Barnsley","england-league-one-2026-27"),
  makeClub("blackpool","Blackpool","Blackpool","england-league-one-2026-27"),
  makeClub("bradford-city","Bradford City","Bradford_City","england-league-one-2026-27"),
  makeClub("bromley","Bromley","Bromley","england-league-one-2026-27"),
  makeClub("burton-albion","Burton Albion","Burton_Albion","england-league-one-2026-27"),
  makeClub("cambridge-united","Cambridge United","Cambridge_United","england-league-one-2026-27"),
  makeClub("doncaster-rovers","Doncaster Rovers","Doncaster_Rovers","england-league-one-2026-27"),
  makeClub("huddersfield-town","Huddersfield Town","Huddersfield_Town","england-league-one-2026-27"),
  makeClub("leicester-city","Leicester City","Leicester","england-league-one-2026-27"),
  makeClub("leyton-orient","Leyton Orient","Leyton_Orient","england-league-one-2026-27"),
  makeClub("luton-town","Luton Town","Luton_Town","england-league-one-2026-27"),
  makeClub("mansfield-town","Mansfield Town","Mansfield_Town","england-league-one-2026-27"),
  makeClub("mk-dons","Milton Keynes Dons","Milton_Keynes_Dons","england-league-one-2026-27"),
  makeClub("notts-county","Notts County","Notts_County","england-league-one-2026-27"),
  makeClub("oxford-united","Oxford United","Oxford_United","england-league-one-2026-27"),
  makeClub("peterborough-united","Peterborough United","Peterborough_United","england-league-one-2026-27"),
  makeClub("plymouth-argyle","Plymouth Argyle","Plymouth_Argyle","england-league-one-2026-27"),
  makeClub("reading","Reading","Reading","england-league-one-2026-27"),
  makeClub("sheffield-wednesday","Sheffield Wednesday","Sheffield_Wednesday","england-league-one-2026-27"),
  makeClub("stevenage","Stevenage","Stevenage","england-league-one-2026-27"),
  makeClub("stockport-county","Stockport County","Stockport_County","england-league-one-2026-27"),
  makeClub("wigan-athletic","Wigan Athletic","Wigan_Athletic","england-league-one-2026-27"),
  makeClub("wycombe-wanderers","Wycombe Wanderers","Wycombe_Wanderers","england-league-one-2026-27")
]);

export const englandLeagueTwoClubs2026_27 = Object.freeze([
  makeClub("accrington-stanley","Accrington Stanley","Accrington_Stanley","england-league-two-2026-27"),
  makeClub("barnet","Barnet","Barnet","england-league-two-2026-27"),
  makeClub("bristol-rovers","Bristol Rovers","Bristol_Rovers","england-league-two-2026-27"),
  makeClub("cheltenham-town","Cheltenham Town","Cheltenham_Town","england-league-two-2026-27"),
  makeClub("chesterfield","Chesterfield","Chesterfield","england-league-two-2026-27"),
  makeClub("colchester-united","Colchester United","Colchester_United","england-league-two-2026-27"),
  makeClub("crawley-town","Crawley Town","Crawley_Town","england-league-two-2026-27"),
  makeClub("crewe-alexandra","Crewe Alexandra","Crewe_Alexandra","england-league-two-2026-27"),
  makeClub("exeter-city","Exeter City","Exeter_City","england-league-two-2026-27"),
  makeClub("fleetwood-town","Fleetwood Town","Fleetwood_Town","england-league-two-2026-27"),
  makeClub("gillingham","Gillingham","Gillingham","england-league-two-2026-27"),
  makeClub("grimsby-town","Grimsby Town","Grimsby_Town","england-league-two-2026-27"),
  makeClub("newport-county","Newport County","Newport_County","england-league-two-2026-27"),
  makeClub("northampton-town","Northampton Town","Northampton_Town","england-league-two-2026-27"),
  makeClub("oldham-athletic","Oldham Athletic","Oldham_Athletic","england-league-two-2026-27"),
  makeClub("port-vale","Port Vale","Port_Vale_FC","england-league-two-2026-27"),
  makeClub("rochdale","Rochdale","Rochdale","england-league-two-2026-27"),
  makeClub("rotherham-united","Rotherham United","Rotherham_United","england-league-two-2026-27"),
  makeClub("salford-city","Salford City","Salford_City","england-league-two-2026-27"),
  makeClub("shrewsbury-town","Shrewsbury Town","Shrewsbury_Town","england-league-two-2026-27"),
  makeClub("swindon-town","Swindon Town","Swindon_Town","england-league-two-2026-27"),
  makeClub("tranmere-rovers","Tranmere Rovers","Tranmere_Rovers","england-league-two-2026-27"),
  makeClub("walsall","Walsall","Walsall","england-league-two-2026-27"),
  makeClub("york-city","York City","York_City","england-league-two-2026-27")
]);

export const englandLowerDivisionClubs2026_27 = Object.freeze([
  ...englandChampionshipClubs2026_27,
  ...englandLeagueOneClubs2026_27,
  ...englandLeagueTwoClubs2026_27
]);

export const englandFACupOnlyClubs2026_27 = Object.freeze([
  makeCupOnlyClub("dover-athletic","Dover Athletic","Dover_Athletic"),
  makeCupOnlyClub("wealdstone","Wealdstone","Wealdstone"),
  makeCupOnlyClub("macclesfield","Macclesfield","Macclesfield"),
  makeCupOnlyClub("forest-green-rovers","Forest Green Rovers","Forest_Green_Rovers"),
  makeCupOnlyClub("kidderminster-harriers","Kidderminster Harriers","Kidderminster_Harriers"),
  makeCupOnlyClub("harborough-town","Harborough Town","Harborough_Town"),
  makeCupOnlyClub("aldershot-town","Aldershot Town","Aldershot_Town"),
  makeCupOnlyClub("plymouth-parkway","Plymouth Parkway","Plymouth_Parkway"),
  makeCupOnlyClub("berkhamsted","Berkhamsted","Berkhamsted"),
  makeCupOnlyClub("yeovil-town","Yeovil Town","Yeovil_Town"),
  makeCupOnlyClub("barrow","Barrow","Barrow_AFC"),
  makeCupOnlyClub("harrogate-town","Harrogate Town","Harrogate_Town"),
  makeCupOnlyClub("afc-fylde","AFC Fylde","AFC_Fylde"),
  makeCupOnlyClub("afc-rushden-diamonds","AFC Rushden & Diamonds","https://afcdiamonds.com/wp-content/uploads/2026/02/AFC-Diamonds-Logo.png"),
  makeCupOnlyClub("cray-wanderers","Cray Wanderers","Cray_Wanderers"),
  makeCupOnlyClub("scunthorpe-united","Scunthorpe United","Scunthorpe_United"),
  makeCupOnlyClub("fc-halifax-town","FC Halifax Town","FC_Halifax_Town"),
  makeCupOnlyClub("worcester-city","Worcester City","Worcester_City"),
  makeCupOnlyClub("eastleigh","Eastleigh","Eastleigh"),
  makeCupOnlyClub("wimborne-town","Wimborne Town","Wimborne_Town"),
  makeCupOnlyClub("alvechurch","Alvechurch","Alvechurch"),
  makeCupOnlyClub("hornchurch","Hornchurch","Hornchurch"),
  makeCupOnlyClub("guiseley","Guiseley","Guiseley_AFC"),
  makeCupOnlyClub("sutton-united","Sutton United","Sutton_United"),
  makeCupOnlyClub("stafford-rangers","Stafford Rangers","https://cdn.brandfetch.io/idII3BLfsg/w/512/h/512/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1795704800954"),
  makeCupOnlyClub("oxford-city","Oxford City","Oxford_City"),
  makeCupOnlyClub("marine","Marine","Marine"),
  makeCupOnlyClub("altrincham","Altrincham","Altrincham_FC"),
  makeCupOnlyClub("boreham-wood","Boreham Wood","Boreham_Wood"),
  makeCupOnlyClub("carlisle-united","Carlisle United","Carlisle_United"),
  makeCupOnlyClub("salisbury","Salisbury","Salisbury_FC"),
  makeCupOnlyClub("sholing","Sholing","Sholing_FC")
]);

export const englandLeagues2026_27 = Object.freeze([
  { id:"england-championship-2026-27", countryId:"england", country:"Inglaterra", name:"EFL Championship 2026/27", shortName:"Championship", season:2027, participantCount:24, startDate:"2026-08-14", endDate:"2027-05-08", relegationPlaces:3, calendarType:"split-year" },
  { id:"england-league-one-2026-27", countryId:"england", country:"Inglaterra", name:"EFL League One 2026/27", shortName:"League One", season:2027, participantCount:24, startDate:"2026-08-14", endDate:"2027-05-08", relegationPlaces:4, calendarType:"split-year" },
  { id:"england-league-two-2026-27", countryId:"england", country:"Inglaterra", name:"EFL League Two 2026/27", shortName:"League Two", season:2027, participantCount:24, startDate:"2026-08-14", endDate:"2027-05-08", relegationPlaces:2, calendarType:"split-year" }
]);
