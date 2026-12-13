// Fúria da Neco: nível 0–5 salvo no navegador (hv-furia, hv-furia-t), baixando 1 nível a cada 20 min.
// Com fúria, a Neco do header fica na pose "brava" e o body ganha .brava e .furia-N.

import { estado } from "./estado.js";

const DECAI_MS = 20 * 60 * 1000;
export const MAX_FURIA = 5;

export function furia() {
  const n = +localStorage.getItem("hv-furia") || 0;
  const t = +localStorage.getItem("hv-furia-t") || 0;
  const baixou = Math.floor((Date.now() - t) / DECAI_MS);
  return Math.max(0, n - baixou);
}
function gravar(n) {
  localStorage.setItem("hv-furia", n);
  localStorage.setItem("hv-furia-t", Date.now());
  mostrarFuria();
}
export const subirFuria = () => gravar(Math.min(MAX_FURIA, furia() + 1));
export const baixarFuria = () => gravar(Math.max(0, furia() - 1));

export function mostrarFuria() {
  const n = estado.ligada ? furia() : 0;
  for (let i = 1; i <= MAX_FURIA; i++) document.body.classList.toggle(`furia-${i}`, n === i);
  document.body.classList.toggle("brava", n > 0);
  const neco = estado.neco;
  if (neco) {
    const pose = n > 0 ? "brava" : "idle";
    if (neco.repouso !== pose) { neco.repouso = pose; neco.parada(); }
  }
}
