// Chegada da apresentadora: a Neco entra no palco, a cartola cai na cabeça e ela explica a etapa
// (engine/dialogo, toque pra avançar). Pulável.

import { criar, aplicar, duracao, INFO } from "../../engine/sprite.js";
import { som } from "../../engine/som.js";
import { espera } from "../../engine/rng.js";
import { celular } from "../../engine/palco.js";
import { falar } from "../../engine/dialogo.js";
import { CHEGADA } from "./falas.js";

export async function chegada(el) {
  const esc = celular() ? 4 : 5;
  const ic = INFO["idle-cartola"];
  el.innerHTML = `
    <section class="chegada" aria-label="A apresentadora chega">
      <button type="button" class="secundario ch-pular">Pular</button>
      <div class="ch-palco">
        <div class="ab-luz"></div>
        <div class="ch-neco" style="width:${ic.w * esc}px;height:${ic.h * esc}px">
          <img class="ch-cartola" src="assets/neco/cartola.png" alt="" style="width:${18 * esc}px">
        </div>
      </div>
      <div class="ab-fala" aria-live="polite"><p class="ab-texto"></p><span class="ab-dica">toque pra continuar ▸</span></div>
    </section>`;
  const sec = el.querySelector(".chegada");
  const caixa = el.querySelector(".ch-neco");
  const chapeu = el.querySelector(".ch-cartola");
  const pulou = new Promise((r) => { el.querySelector(".ch-pular").onclick = r; });

  const seq = (async () => {
    const spr = criar("entrance", esc, { vezes: 1 });
    caixa.append(spr);
    som("entrada");
    await espera(duracao("entrance"));
    aplicar(spr, "idle", esc);
    chapeu.classList.add("cai");
    await espera(750);
    chapeu.remove();
    aplicar(spr, "idle-cartola", esc);
    som("clique");
    let timer;
    await falar(sec.querySelector(".ab-texto"), CHEGADA, {
      avancar: sec,
      aoFalar: (f) => {
        clearTimeout(timer);
        if (!f.anim) return aplicar(spr, "idle-cartola", esc);
        const t = aplicar(spr, `${f.anim}-cartola`, esc, { vezes: 1 });
        timer = setTimeout(() => aplicar(spr, "idle-cartola", esc), t);
      },
    });
    clearTimeout(timer);
  })();
  await Promise.race([seq, pulou]);
}
