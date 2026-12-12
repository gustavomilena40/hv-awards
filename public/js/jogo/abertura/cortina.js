// Cortinas de veludo cobrindo a tela que abrem pros lados, com "Bem-vindo ao HV Awards 2026".

import { som } from "../../engine/som.js";
import { espera } from "../../engine/rng.js";
import { esc } from "../../core/util.js";
import { TITULO } from "./falas.js";

export async function cortina(raiz) {
  const c = document.createElement("div");
  c.className = "cortina";
  c.innerHTML = `
    <div class="ct-pano esq"></div><div class="ct-pano dir"></div>
    <div class="ct-sanefa"></div>
    <div class="ct-titulo"><p>${esc(TITULO.antes)}</p><h2>${esc(TITULO.nome)}</h2></div>`;
  raiz.append(c);
  await espera(1100);
  c.classList.add("abre");
  som("entrada");
  await espera(1700);
  c.classList.add("sai");
  await espera(500);
  c.remove();
}
