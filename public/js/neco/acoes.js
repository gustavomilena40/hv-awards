// Índice de ações da Neco: tudo que ela sabe aprontar, num lugar só.
// As travessuras (sorteio a cada 6–14 s) e as reações a um card/voto sorteiam daqui.
//   { id, rodar(neco, alvo?), peso, leve (pode rodar junto com outra), alvo (aceita um elemento alvo),
//     voto (false: não serve de reação a um voto), travessura (false: fica fora do sorteio de 6–14 s) }

import { pesado, sorteio, chance } from "../engine/rng.js";
import { laser, teleporte, fala, gigante } from "./travessuras/neco.js";
import { telefone, horda, chuva, persegue } from "./travessuras/invasao.js";
import { roubaBotao, terremoto, embaralha, vira, renomeia, pisca } from "./travessuras/pagina.js";
import { carimbo, mergulho, mordida, gatinhos, ligacao } from "./travessuras/card.js";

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
];
export const acao = (id) => ACOES.find((a) => a.id === id);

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
export const reacoesDeVoto = (exceto = []) => ACOES.filter((a) => a.alvo && a.voto !== false && !exceto.includes(a.id));

// Reação a um elemento escolhido (card, opção de voto): sorteia uma ação que aceita alvo.
// exceto: ids a evitar (ex.: a última, pra não repetir). Devolve { id, fim } (fim = a promessa da ação).
export function reagir(n, alvo, { exceto = [] } = {}) {
  const lista = reacoesDeVoto(exceto);
  const a = pesado(lista.length ? lista : reacoesDeVoto());
  return { id: a.id, fim: a.rodar(n, alvo) };
}
