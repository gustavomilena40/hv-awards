// Efeitos visuais genéricos.

import { INFO, aplicar, duracao } from "./sprite.js";

// Feixe real do laser (efeito do jogo), saindo do olho do sprite `spr` que está tocando "laser".
// virado: o sprite está espelhado (olhando pra esquerda). angulo: mira (rad); sem ele, o feixe segue o olhar.
// Devolve a posição do olho na tela.
const ANG_FEIXE = -0.2; // inclinação natural dos dois feixes
export function feixe(spr, esc, { virado = false, angulo = null } = {}) {
  const f = INFO.feixe;
  const r = spr.getBoundingClientRect();
  const ex = f.olhoX * esc, ey = f.olhoY * esc;
  const olho = { x: virado ? r.right - ex : r.left + ex, y: r.top + ey };
  const el = document.createElement("div");
  el.className = "feixe spr";
  aplicar(el, "feixe", esc, { vezes: 1 });
  el.style.left = `${olho.x - f.origX * esc}px`;
  el.style.top = `${olho.y - f.origY * esc}px`;
  el.style.transformOrigin = `${f.origX * esc}px ${f.origY * esc}px`;
  el.style.transform = angulo === null ? (virado ? "scaleX(-1)" : "") : `rotate(${angulo - ANG_FEIXE}rad)`;
  document.body.append(el);
  setTimeout(() => el.remove(), duracao("feixe") + 60);
  return olho;
}
