// A Neco grande no centro do palco entra (entrance) e narra com engine/dialogo: texto digitando, toque pra avançar.

import { criar, aplicar, duracao } from "../../engine/sprite.js";
import { espera } from "../../engine/rng.js";
import { celular } from "../../engine/palco.js";
import { falar } from "../../engine/dialogo.js";
import { INTRO } from "./falas.js";

export async function intro(raiz) {
  const esc = celular() ? 4 : 6;
  const el = document.createElement("div");
  el.className = "ab-intro";
  el.innerHTML = `<div class="ab-luz"></div><div class="ab-neco"></div>
    <div class="ab-fala" aria-live="polite"><p class="ab-texto"></p><span class="ab-dica">toque pra continuar ▸</span></div>`;
  raiz.append(el);
  const spr = criar("entrance", esc, { vezes: 1 });
  el.querySelector(".ab-neco").append(spr);
  await espera(duracao("entrance"));
  aplicar(spr, "idle", esc);
  let timer;
  await falar(el.querySelector(".ab-texto"), INTRO, {
    avancar: raiz,
    aoFalar: (f) => {
      clearTimeout(timer);
      if (!f.anim) return aplicar(spr, "idle", esc);
      const t = aplicar(spr, f.anim, esc, { vezes: 1 });
      timer = setTimeout(() => aplicar(spr, "idle", esc), t);
    },
  });
  clearTimeout(timer);
  el.classList.add("sai");
  await espera(400);
  el.remove();
}
