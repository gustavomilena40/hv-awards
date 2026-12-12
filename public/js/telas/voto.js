// Votação final: um indicado por categoria oficial.

import { categoria, indicadosDe } from "../core/config.js";
import { api } from "../core/api.js";
import { pausar } from "../core/pausa.js";
import { comentar } from "../neco/travessuras/catalogo.js";
import { esc, meusEnvios, guardarEnvios } from "../core/util.js";
import { obrigado, avisoEnvioAnterior } from "./envios.js";

export function montar(main, ctx, finalistas) {
  const total = finalistas.length;
  ctx.header("Votação oficial", `Escolhe um nome em cada uma das ${total} categorias. Pode pular alguma se não souber.`);
  const votos = new Map();
  main.innerHTML = finalistas.map((id, i) => `
    <section class="cat-voto" data-cat="${id}">
      <h3><span class="num">${String(i + 1).padStart(2, "0")}</span> ${esc(categoria(id)?.titulo ?? id)}</h3>
      <div class="opcoes">
        ${indicadosDe(id).map((m) => `<button class="opcao" aria-pressed="false" data-ind="${m.id}">${m.foto ? `<img src="${m.foto}" alt="" loading="lazy" width="256" height="256">` : ""}<span>${esc(m.nome)}</span></button>`).join("")}
      </div>
    </section>`).join("") + `
    <div class="barra">
      <span class="contador" aria-live="polite"></span>
      <button class="principal" disabled>Enviar votos</button>
    </div>`;

  const contador = main.querySelector(".contador");
  const enviar = main.querySelector(".principal");

  function atualizar() {
    const k = votos.size;
    contador.textContent = `${k} de ${total} votadas`;
    enviar.disabled = k === 0;
    ctx.neco.falar(k === 0 ? "Vota em todo mundo, nya!" : k < total ? `Faltam ${total - k}, nya!` : "Pronto! Manda pro palco, nya!");
  }

  main.querySelectorAll(".cat-voto").forEach((sec) => {
    const cat = sec.dataset.cat;
    sec.querySelectorAll(".opcao").forEach((b) => b.addEventListener("click", () => {
      const ja = votos.get(cat) === b.dataset.ind;
      sec.querySelectorAll(".opcao").forEach((o) => o.setAttribute("aria-pressed", "false"));
      if (ja) votos.delete(cat);
      else { votos.set(cat, b.dataset.ind); b.setAttribute("aria-pressed", "true"); comentar(); }
      atualizar();
    }));
  });

  enviar.addEventListener("click", async () => {
    pausar("envio");
    enviar.disabled = true;
    enviar.textContent = "Enviando…";
    try {
      const r = await api.votar([...votos].map(([categoria, indicado]) => ({ categoria, indicado })), meusEnvios("final"));
      guardarEnvios("final", [r.envio]);
      obrigado(main, ctx, "Votos entregues!", "Agora é esperar a cerimônia. A Neco jura que não vai abrir os envelopes antes.",
        () => montar(main, ctx, finalistas), "final");
    } catch (e) {
      ctx.neco.falarJa(e.message, 4000);
      enviar.disabled = false;
      enviar.textContent = "Enviar votos";
    } finally {
      pausar("envio", false);
    }
  });

  atualizar();
  avisoEnvioAnterior(main, ctx, "final", () => montar(main, ctx, finalistas));
}
