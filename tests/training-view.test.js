import test from "node:test";
import assert from "node:assert/strict";
import { renderCareerTrainingPanel } from "../js/modules/career/training-view.js";

function fixture(players) {
  return {
    career:{clubId:"club-a",playerDevelopment:{lastSummary:{weeksProcessed:2,attributeGains:3}}},
    engine:{getClubRoster:()=>players}
  };
}

test("renderiza o Centro de Treinamento com indicadores e focos individuais",()=>{
  const {career,engine}=fixture([
    {id:"p1",name:"Atacante",position:"ATA",age:20,overall:65,potential:80,currentClubId:"club-a",developmentFocus:"shooting"},
    {id:"p2",name:"Goleiro",position:"GOL",age:22,overall:70,potential:70,currentClubId:"club-a"}
  ]);
  const html=renderCareerTrainingPanel({career,engine,getClubName:()=> "Clube Teste"});
  assert.match(html,/CENTRO DE TREINAMENTO/);
  assert.match(html,/Clube Teste/);
  assert.match(html,/2 atleta\(s\)/);
  assert.match(html,/3 aumento\(s\) de atributo/);
  assert.match(html,/data-player-development-focus="p1"/);
  assert.match(html,/value="shooting" selected/);
  assert.match(html,/data-player-development-focus="p2"/);
  assert.match(html,/value="goalkeeper"/);
});

test("não inclui jogadores emprestados para fora nem jogadores de outro clube",()=>{
  const {career,engine}=fixture([
    {id:"p1",name:"No clube",position:"ATA",currentClubId:"club-a"},
    {id:"p2",name:"Emprestado",position:"ATA",currentClubId:"club-b"},
    {id:"p3",name:"Proprietário",position:"ATA",currentClubId:"club-a",rosterRole:"owner"}
  ]);
  const html=renderCareerTrainingPanel({career,engine});
  assert.match(html,/No clube/);
  assert.doesNotMatch(html,/Emprestado/);
  assert.doesNotMatch(html,/Proprietário/);
});

test("apresenta foco equilibrado como padrão e sinaliza potencial atingido",()=>{
  const {career,engine}=fixture([
    {id:"p4",name:"Veterano",position:"MC",overall:75,potential:75,currentClubId:"club-a"}
  ]);
  const html=renderCareerTrainingPanel({career,engine});
  assert.match(html,/value="balanced" selected/);
  assert.match(html,/Potencial atual atingido/);
});


test("mostra seletor de intensidade e condição física atual",()=>{
 const {career,engine}=fixture([{id:"p1",name:"Atacante",position:"ATA",overall:65,potential:80,currentClubId:"club-a",physicalCondition:76,trainingIntensity:"intense"}]);
 const html=renderCareerTrainingPanel({career,engine});
 assert.match(html,/data-player-training-intensity="p1"/);
 assert.match(html,/value="intense" selected/);
 assert.match(html,/Condição física/);
 assert.match(html,/76%/);
});


test("mostra planos coletivos e qualidade da comissão técnica",()=>{
 const {career,engine}=fixture([{id:"p1",name:"Atacante",position:"ATA",overall:65,potential:80,currentClubId:"club-a"}]);
 career.playerDevelopment={collectivePlan:"physical",staffLevel:"advanced"};
 const html=renderCareerTrainingPanel({career,engine});
 assert.match(html,/data-collective-training-plan/);
 assert.match(html,/value="physical" selected/);
 assert.match(html,/data-coaching-staff-level/);
 assert.match(html,/value="advanced" selected/);
 assert.match(html,/Treinamento coletivo/);
 assert.match(html,/Comissão técnica/);
});
