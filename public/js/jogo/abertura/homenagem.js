// Homenagem ao Rafael Schilling: tela escura, foto em moldura, ~3 s ou toque pra seguir.
// Sem a foto (assets/homenagem/rafael.jpg), é pulada.

import { espera } from "../../engine/rng.js";
import { esc } from "../../core/util.js";
import { HOMENAGEM } from "./falas.js";

export const temFoto = () => new Promise((r) => {
  const img = new Image();
  img.onload = () => r(true);
  img.onerror = () => r(false);
  img.src = HOMENAGEM.foto;
});

export const homenagemHtml = () => `
  <figure class="ab-homenagem-fig">
    <div class="moldura"><img src="${esc(HOMENAGEM.foto)}" alt="Foto de ${esc(HOMENAGEM.nome)}" width="256" height="256"></div>
    <figcaption>${esc(HOMENAGEM.texto)}</figcaption>
  </figure>`;

export async function homenagem(raiz) {
  if (!(await temFoto())) return;
  const el = document.createElement("div");
  el.className = "ab-homenagem";
  el.innerHTML = homenagemHtml();
  raiz.append(el);
  await espera(50);
  el.classList.add("entra");
  await espera(600);
  await Promise.race([espera(3500), new Promise((r) => raiz.addEventListener("pointerdown", r, { once: true }))]);
  el.classList.remove("entra");
  await espera(500);
  el.remove();
}
