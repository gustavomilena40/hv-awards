// Índice de ações da Neco: tudo que ela sabe aprontar, num lugar só.
// As travessuras (modo caos: sorteio a cada 3–7 s) e as reações a um card/voto sorteiam daqui.
//   { id, rodar(neco, alvo?), peso, leve (pode rodar junto com outra), alvo (aceita um elemento alvo),
//     voto (false: não serve de reação a um voto), travessura (false: fica fora do sorteio do modo caos) }

import { pesado, sorteio, chance } from "../../engine/rng.js";
import { naTela } from "../../engine/palco.js";
import { pausado } from "../../core/pausa.js";
import { criarMotor } from "./motor.js";
import { GOLPES, listarGolpes, duracaoGolpe } from "./golpes.js";
import { laser, teleporte, fala, gigante } from "./travessuras/neco.js";
import { telefone, horda, chuva, persegue } from "./travessuras/invasao.js";
import { roubaBotao, terremoto, embaralha, vira, renomeia, pisca } from "./travessuras/pagina.js";
import { carimbo, mergulho, mordida, gatinhos, ligacao } from "./travessuras/card.js";

// O motor da Neco do site (um só, criado na primeira vez). Respeita a pausa central.
// Todas as ações abaixo também entram no registro dele (tag "acao"): motor.rodar("laser") funciona.
let motor = null;
let necoAtual = null;
export const definirNeco = (n) => { necoAtual = n; };
export const motorDoSite = () => (motor ??= criarMotor({ pausado, neco: () => necoAtual }).then((m) => {
  ACOES.filter((a) => !a.id.startsWith("m-")).forEach((a) => m.registrar(cenaDeAcao(a)));
  return m;
}));

// Uma ação (n, alvo?) como cena do motor: roda com a Neco principal; o alvo, se for um elemento.
export const cenaDeAcao = (a) => ({
  id: a.id,
  tags: ["acao", ...(a.travessura !== false ? ["travessura"] : []), ...(a.alvo && a.voto !== false ? ["card"] : [])],
  peso: a.peso,
  ms: 12000,
  acao: true,
  rodar: (api) => api.neco && a.rodar(api.neco, api.alvo instanceof Element ? api.alvo : undefined),
});

// Uma cena do motor como travessura: acontece em algo visível da página (ou num lugar qualquer).
const doMotor = (id) => async (n, alvo) => {
  const m = await motorDoSite();
  await m.rodar(id, alvo ?? sorteio(naTela(".opcao, .card, h2")) ?? null)?.fim;
};

export const ACOES = [
  { id: "roubaBotao", rodar: roubaBotao },
  { id: "laser", rodar: laser, alvo: true },
  { id: "telefone", rodar: telefone, leve: true },
  { id: "horda", rodar: horda },
  { id: "teleporte", rodar: teleporte },
  { id: "fala", rodar: fala, leve: true },
  { id: "chuva", rodar: chuva },
  { id: "gigante", rodar: gigante },
  { id: "terremoto", rodar: terremoto, leve: true },
  { id: "embaralha", rodar: embaralha },
  { id: "vira", rodar: vira, leve: true, alvo: true },
  { id: "renomeia", rodar: renomeia, leve: true, alvo: true },
  { id: "persegue", rodar: persegue },
  { id: "pisca", rodar: pisca, leve: true },
  // Reações ao card escolhido na votação final (fora do sorteio de travessuras).
  { id: "carimbo", rodar: carimbo, alvo: true, peso: 1.5, travessura: false },
  { id: "mergulho", rodar: mergulho, alvo: true, travessura: false },
  { id: "mordida", rodar: mordida, alvo: true, travessura: false },
  { id: "gatinhos", rodar: gatinhos, alvo: true, peso: 1.2, travessura: false },
  { id: "ligacao", rodar: ligacao, alvo: true, travessura: false },
  // Necos do motor (portais, avião…) aparecendo pela página. A votação final usa o motor direto (reacoes.js).
  { id: "m-fofoca", rodar: doMotor("fofoca"), leve: true, alvo: true, voto: false, peso: 0.7 },
  { id: "m-aviao", rodar: doMotor("aviao"), leve: true, alvo: true, voto: false, peso: 0.7 },
  { id: "m-danca", rodar: doMotor("danca"), leve: true, alvo: true, voto: false, peso: 0.6 },
  { id: "m-arremessada", rodar: doMotor("arremessada"), leve: true, alvo: true, voto: false, peso: 0.5 },
];
export const acao = (id) => ACOES.find((a) => a.id === id);

// Liga/desliga uma ação (some do modo caos e das reações a voto). ligarAcao("laser", false)
const desligadas = new Set();
export function ligarAcao(id, sim = true) { sim ? desligadas.delete(id) : desligadas.add(id); }
export const acaoLigada = (id) => !desligadas.has(id);

export const COMENTARIOS = [
  "Boa escolha, nya!", "Sério isso?", "Essa é minha!", "Hmm, inútil!", "Nyaaa~",
  "Anotado no caderninho.", "Vou contar pro Holandês!", "Polêmico, nya…",
];

// Comentário curto (às vezes com animação). Não checa pausa: quem chama decide.
export function comentarJa(n) {
  n.falarJa(sorteio(COMENTARIOS), 1800);
  if (chance(0.3)) n.tocar(sorteio(["hit", "cats"]));
}

// Ações que servem de reação a um voto (aceitam alvo), menos as `exceto`.
export const reacoesDeVoto = (exceto = []) =>
  ACOES.filter((a) => a.alvo && a.voto !== false && !exceto.includes(a.id) && acaoLigada(a.id));

// Reação a um elemento escolhido (card, opção de voto): sorteia uma ação que aceita alvo.
// exceto: ids a evitar (ex.: a última, pra não repetir). Devolve { id, fim } (fim = a promessa da ação).
export function reagir(n, alvo, { exceto = [] } = {}) {
  const lista = reacoesDeVoto(exceto);
  const a = pesado(lista.length ? lista : reacoesDeVoto());
  if (!a) return { id: null, fim: Promise.resolve() };
  return { id: a.id, fim: a.rodar(n, alvo) };
}

// Clique na Neco (header, apresentadora…): ~70% das vezes ela faz um golpe com a tag "clique" NELA MESMA
// (não sai do lugar, então a contagem da vingança continua valendo). Os testes zeram: CLIQUE.chance = 0.
//   chance: probabilidade de um golpe · intervaloMs: folga depois de um golpe acabar
//   maxMs: golpes mais longos ficam de fora · semTags: golpes com essas tags ficam de fora (o gato gigante não cabe no header)
export const CLIQUE = { chance: 0.7, intervaloMs: 900, maxMs: 2500, semTags: ["grande"] };
let livreEm = 0;
let ultimoGolpe = null;

// Devolve true se um golpe começou; false = quem chamou faz a reação de sempre (hit + "Burakkyua!").
export function reagirAoClique(neco) {
  const agora = performance.now();
  if (!neco?.golpe || pausado() || agora < livreEm || !chance(CLIQUE.chance)) return false;
  const ok = (id) => duracaoGolpe(id) <= CLIQUE.maxMs && !CLIQUE.semTags.some((t) => GOLPES[id].tags.includes(t));
  const ids = listarGolpes(["clique"]).filter(ok);
  const id = sorteio(ids.filter((x) => x !== ultimoGolpe).length ? ids.filter((x) => x !== ultimoGolpe) : ids);
  if (!id) return false;
  // não atropela um aviso da vingança que acabou de aparecer no balão
  const ms = neco.golpe(id, { falar: !neco.timerFala });
  if (!ms) return false;
  ultimoGolpe = id;
  livreEm = agora + ms + CLIQUE.intervaloMs;
  return true;
}
