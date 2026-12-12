// A Neco reage a uma escolha confirmada em metade dos votos (o Gustavo pediu), e às vezes à seleção.
//   voto: quase sempre uma cena do motor da Neco (Necos saindo de portais, avião, fofoca, a apresentadora
//         visitando o card…); às vezes uma das reações antigas (carimbo, mordida, gatinhos…).
//   seleção: às vezes uma Neco mini espia do canto do card ("Esse?").
// Não bloqueia: a próxima categoria abre na hora e a cena acontece numa cópia do card (fantasma), fixa
// por cima da tela, que some no fim. Nada roda com algo pausado (calma, envio…). Não repete a última.

import { pausado } from "../../core/pausa.js";
import { chance, espera } from "../../engine/rng.js";
import { camada } from "../../engine/palco.js";
import { reagir, comentarJa, motorDoSite } from "../../neco/motor/index.js";

export const CHANCE_REACAO = 0.5;  // metade dos votos
const CHANCE_MOTOR = 0.8;          // das reações, quantas são cenas do motor
const CHANCE_COMENTARIO = 0.35;    // sem reação, às vezes só um comentário
export const CHANCE_SELECAO = 0.2; // Neco espiando ao selecionar
const MAX_MS_RAPIDO = 1700;        // modo rápido: só cenas curtas
const MAX_MS = 6500;

let motor = null;
motorDoSite().then((m) => { motor = m; }).catch(() => {});
let ultima = null;

function fantasma(card) {
  const r = card.getBoundingClientRect();
  const f = card.cloneNode(true);
  f.classList.add("fantasma");
  f.removeAttribute("id");
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  Object.assign(f.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  camada().append(f);
  return f;
}

// A apresentadora só "visita" o card se estiver no palco, visível.
const apresentadoraDe = (neco) => (neco?.afundar && neco.visivel ? neco : null);

// Devolve o id da cena/ação (ou "comentario" / null), pra teste. `cena`: força uma cena do motor (teste).
export function reagirAoVoto(neco, card, { rapido = false, cena = null } = {}) {
  if (pausado() || !card?.isConnected) return null;
  if (!cena && !chance(CHANCE_REACAO)) {
    if (chance(CHANCE_COMENTARIO)) { comentarJa(neco); return "comentario"; }
    return null;
  }
  const f = fantasma(card);
  let r = null;
  const ctx = { apresentadora: apresentadoraDe(neco) };
  if (motor && cena) r = motor.rodar(cena, f, ctx);
  else if (motor && (rapido || chance(CHANCE_MOTOR))) {
    r = motor.sortear(f, { tags: ["voto"], exceto: [ultima], maxMs: rapido ? MAX_MS_RAPIDO : Infinity,
      ctx });
  }
  if (!r && !rapido) r = reagir(neco, f, { exceto: [ultima] });
  if (!r) { f.remove(); return null; }
  ultima = r.id;
  Promise.race([r.fim, espera(MAX_MS)]).catch(() => {}).finally(async () => {
    f.classList.add("some");
    await espera(400);
    f.remove();
  });
  return r.id;
}

// Ao selecionar um card (não no modo rápido): às vezes uma Neco mini espia do canto dele.
export function reagirASelecao(card, { rapido = false, sempre = false } = {}) {
  if (rapido || !motor || pausado() || !card?.isConnected || !(sempre || chance(CHANCE_SELECAO))) return null;
  return motor.rodar("espiar", card)?.id ?? null;
}

// Troca de tela: some com todas as Necos do motor na hora.
export function pararReacoes() { motor?.parar(); }
