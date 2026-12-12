// A Neco reage a uma escolha confirmada, em CHANCE_REACAO das vezes, com uma ação sorteada de neco/acoes.
// Não bloqueia: a próxima categoria abre na hora e a reação acontece numa cópia do card (fantasma),
// fixa por cima da tela, que some no fim. Nunca reage com algo pausado (calma, envio…).
// Não repete a mesma ação duas vezes seguidas.

import { pausado } from "../../core/pausa.js";
import { chance, espera } from "../../engine/rng.js";
import { camada } from "../../engine/palco.js";
import { reagir, comentarJa } from "../../neco/acoes.js";

export const CHANCE_REACAO = 0.4; // o Gustavo pediu de 30% a 50%
const CHANCE_COMENTARIO = 0.35;   // sem reação, às vezes só um comentário
const MAX_MS = 5000;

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

// Devolve o id da ação (ou "comentario" / null), pra teste.
export function reagirAoVoto(neco, card) {
  if (pausado() || !card?.isConnected) return null;
  if (!chance(CHANCE_REACAO)) {
    if (chance(CHANCE_COMENTARIO)) { comentarJa(neco); return "comentario"; }
    return null;
  }
  const f = fantasma(card);
  const { id, fim } = reagir(neco, f, { exceto: [ultima] });
  ultima = id;
  Promise.race([fim, espera(MAX_MS)]).catch(() => {}).finally(async () => {
    f.classList.add("some");
    await espera(400);
    f.remove();
  });
  return id;
}
