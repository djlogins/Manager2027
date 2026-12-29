// Participantes oficiais da Copa do Brasil 2027, conforme relação da CBF publicada em 07/12/2026.
// A distribuição por fase e os 20 jogos da primeira fase foram conferidos na documentação/tabela oficial da CBF.
const parse = (rows, entryPhase) => rows.trim().split("\n").map(line => {
  const [id, name, state] = line.split("|");
  return Object.freeze({ id, name, state, entryPhase });
});

export const copaDoBrasil2027Participants = Object.freeze([
  ...parse(`
primavera|Primavera|SP
capivariano|Capivariano|SP
uniao-sao-joao|União São João|SP
madureira|Madureira|RJ
boavista|Boavista|RJ
bangu|Bangu|RJ
urt|URT|MG
north|North|MG
novo-hamburgo|Novo Hamburgo|RS
sao-joseense|São Joseense|PR
parana-clube|Paraná Clube|PR
marcilio-dias|Marcílio Dias|SC
porto-ba|Porto|BA
jequie|Jequié|BA
agro|Agro|GO
anapolina|Anapolina|GO
icasa|Icasa|CE
decisao|Decisão|PE
castanhal|Castanhal|PA
cameta|Cametá|PA
capitao-poco|Capitão Poço|PA
cse|CSE|AL
luverdense|Luverdense|MT
sport-sinop|Sport Sinop|MT
potiguar|Potiguar de Mossoró|RN
sobradinho|Sobradinho|DF
atletico-pi|Atlético-PI|PI
vitoria-es|Vitória-ES|ES
serra-es|Serra|ES
rio-branco-ac|Rio Branco-AC|AC
galvez|Galvez|AC
sao-jose-ap|São José-AP|AP
uniao-to|União-TO|TO
gurupi|Gurupi|TO
rondoniense|Rondoniense|RO
ji-parana|Ji-Paraná|RO
bare|Baré|RR
bataguassu|Bataguassu|MS
naviraiense|Naviraiense|MS
oratorio-ap|Oratório|AP
`, 1),
  ...parse(`
botafogo-sp|Botafogo-SP|SP
guarani|Guarani|SP
portuguesa-sp|Portuguesa|SP
botafogo-rj|Botafogo|RJ
volta-redonda|Volta Redonda|RJ
nova-iguacu|Nova Iguaçu|RJ
america-mg|América Mineiro|MG
tombense|Tombense|MG
pouso-alegre|Pouso Alegre|MG
internacional|Internacional|RS
ypiranga-rs|Ypiranga-RS|RS
caxias|Caxias|RS
sao-luiz|São Luiz|RS
operario-pr|Operário-PR|PR
londrina|Londrina|PR
azuriz|Azuriz|PR
chapecoense|Chapecoense|SC
barra-sc|Barra|SC
jacuipense|Jacuipense|BA
juazeirense|Juazeirense|BA
goias|Goiás|GO
ceara|Ceará|CE
floresta|Floresta|CE
ferroviario-ce|Ferroviário|CE
nautico|Náutico|PE
retro|Retrô|PE
santa-cruz|Santa Cruz|PE
remo|Remo|PA
crb|CRB|AL
csa|CSA|AL
asa|ASA|AL
cuiaba|Cuiabá|MT
mixto|Mixto|MT
amazonas|Amazonas|AM
manaus|Manaus|AM
manauara|Manauara|AM
nacional-am|Nacional-AM|AM
confianca|Confiança|SE
itabaiana|Itabaiana|SE
sergipe|Sergipe|SE
botafogo-pb|Botafogo-PB|PB
sousa|Sousa|PB
treze|Treze|PB
sampaio-correa-ma|Sampaio Corrêa|MA
maranhao|Maranhão|MA
iape|IAPE|MA
abc|ABC|RN
america-rn|América-RN|RN
ceilandia|Ceilândia|DF
gama|Gama|DF
fluminense-pi|Fluminense-PI|PI
piaui|Piauí|PI
porto-vitoria|Porto Vitória|ES
guapore|Guaporé|RO
gas|GAS|RR
sao-raimundo-rr|São Raimundo-RR|RR
santos-ap|Santos-AP|AP
operario-ms|Operário-MS|MS
tocantinopolis|Tocantinópolis|TO
santa-cruz-ac|Santa Cruz-AC|AC
`, 2),
  ...parse(`
sport|Sport|PE
paysandu|Paysandu|PA
anapolis|Anápolis|GO
avai|Avaí|SC
maringa|Maringá|PR
uberlandia|Uberlândia|MG
criciuma|Criciúma|SC
atletico-go|Atlético-GO|GO
`, 3),
  ...parse(`
athletico-pr|Athletico Paranaense|PR
atletico-mg|Atlético Mineiro|MG
bahia|Bahia|BA
corinthians|Corinthians|SP
coritiba|Coritiba|PR
cruzeiro|Cruzeiro|MG
flamengo|Flamengo|RJ
fluminense|Fluminense|RJ
fortaleza|Fortaleza|CE
gremio|Grêmio|RS
juventude|Juventude|RS
mirassol|Mirassol|SP
novorizontino|Novorizontino|SP
palmeiras|Palmeiras|SP
red-bull-bragantino|Red Bull Bragantino|SP
santos|Santos|SP
sao-paulo|São Paulo|SP
vasco|Vasco da Gama|RJ
vila-nova|Vila Nova|GO
vitoria|Vitória|BA
`, 5)
]);

export const copaDoBrasil2027FirstRound = Object.freeze([
  ["vitoria-es","porto-ba","2027-01-06"],
  ["ji-parana","galvez","2027-01-07"],
  ["luverdense","gurupi","2027-01-07"],
  ["rondoniense","rio-branco-ac","2027-01-06"],
  ["castanhal","sao-jose-ap","2027-01-06"],
  ["icasa","decisao","2027-01-06"],
  ["cameta","oratorio-ap","2027-01-07"],
  ["cse","potiguar","2027-01-06"],
  ["agro","bare","2027-01-06"],
  ["uniao-to","sport-sinop","2027-01-05"],
  ["parana-clube","novo-hamburgo","2027-01-06"],
  ["capitao-poco","atletico-pi","2027-01-05"],
  ["jequie","north","2027-01-06"],
  ["capivariano","bataguassu","2027-01-05"],
  ["sobradinho","anapolina","2027-01-07"],
  ["madureira","serra-es","2027-01-05"],
  ["naviraiense","sao-joseense","2027-01-06"],
  ["bangu","uniao-sao-joao","2027-01-06"],
  ["urt","boavista","2027-01-07"],
  ["marcilio-dias","primavera","2027-01-05"]
].map(([home, away, date], index) => Object.freeze({ number: index + 1, home, away, date })));

export function getCopaDoBrasil2027Participant(clubId) {
  return copaDoBrasil2027Participants.find(club => club.id === clubId) ?? null;
}
