// O momento do voto: brilho dourado no card escolhido + confete. Não bloqueia (fica por cima e some).

import { confete } from "../../engine/fx.js";
import { camada } from "../../engine/palco.js";

export function momento(card, { leve = false } = {}) {
  if (!card?.isConnected) return;
  const r = card.getBoundingClientRect();
  const b = document.createElement("div");
  b.className = "brilho-voto";
  Object.assign(b.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  camada().append(b);
  setTimeout(() => b.remove(), 900);
  confete(card, { qtd: leve ? 14 : 36, forca: leve ? 0.7 : 1 });
}
