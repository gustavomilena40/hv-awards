// Cortinas de veludo fechadas com "Bem-vindo ao HV Awards 2026" e o botão "Entrar".
// Entrar → rufar de tambores (as cortinas tremem) → as cortinas abrem pros lados.

import { som, rufar } from "../../engine/som.js";
import { espera } from "../../engine/rng.js";
import { esc } from "../../core/util.js";
import { TITULO } from "./falas.js";

export const RUFAR_MS = 1600;

export async function cortina(raiz) {
  const c = document.createElement("div");
  c.className = "cortina";
  c.innerHTML = `
    <div class="ct-pano esq"></div><div class="ct-pano dir"></div>
    <div class="ct-sanefa"></div>
    <div class="ct-titulo"><p>${esc(TITULO.antes)}</p><h2>${esc(TITULO.nome)}</h2>
      <button type="button" class="principal ct-entrar">Entrar</button></div>`;
  raiz.append(c);
  const entrar = c.querySelector(".ct-entrar");
  entrar.focus({ preventScroll: true });
  await new Promise((r) => { entrar.onclick = r; });
  entrar.remove();
  c.classList.add("rufando");
  await espera(rufar(RUFAR_MS));
  c.classList.remove("rufando");
  c.classList.add("abre");
  som("entrada");
  await espera(1300);
  c.classList.add("sai");
  await espera(450);
  c.remove();
}
