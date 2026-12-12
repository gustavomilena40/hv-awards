// Desfile das categorias: todas numa lista que sobe sozinha, como créditos (~5 s). Pulável.

import { espera } from "../../engine/rng.js";
import { esc } from "../../core/util.js";
import { DESFILE } from "./falas.js";

export const DURACAO_DESFILE = 5000;

export async function desfile(el, j) {
  const { etapas, ctx } = j;
  el.innerHTML = `
    <section class="desfile" aria-labelledby="df-tit">
      <h2 id="df-tit" class="df-tit" tabindex="-1">${esc(DESFILE.titulo)}</h2>
      <div class="df-janela">
        <ol class="df-lista">
          ${etapas.cats.map((c, i) => `<li><span class="df-n">${String(i + 1).padStart(2, "0")}</span><span>${esc(etapas.titulo(c))}</span></li>`).join("")}
        </ol>
      </div>
      <button type="button" class="secundario df-pular">Pular</button>
    </section>`;
  ctx.neco.falarJa(DESFILE.fala, DURACAO_DESFILE);
  ctx.neco.tocar("cats");
  const janela = el.querySelector(".df-janela");
  const lista = el.querySelector(".df-lista");
  const pulou = new Promise((r) => { el.querySelector(".df-pular").onclick = r; });
  const anim = lista.animate(
    [{ transform: `translateY(${janela.clientHeight}px)` }, { transform: `translateY(${-lista.scrollHeight}px)` }],
    { duration: DURACAO_DESFILE, easing: "linear", fill: "forwards" },
  );
  await Promise.race([anim.finished.catch(() => {}), pulou, espera(DURACAO_DESFILE + 500)]);
  anim.cancel();
  ctx.neco.falarJa(DESFILE.fim, 2500);
  ctx.neco.tocar("hit");
}
