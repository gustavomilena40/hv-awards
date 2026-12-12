// Pré-votação: marcar até 15 das 30 categorias.

import { CANDIDATAS, GRUPOS, MAX_PRE } from "../core/config.js";
import { api } from "../core/api.js";
import { som } from "../engine/som.js";
import { pausar } from "../core/pausa.js";
import { comentar } from "../neco/motor/index.js";
import { esc, meusEnvios, guardarEnvios } from "../core/util.js";
import { obrigado, avisoEnvioAnterior } from "./envios.js";

export function montar(main, ctx) {
  ctx.header("Pré-votação das categorias",
    `Marca até ${MAX_PRE} categorias que você quer ver na premiação. As ${MAX_PRE} mais votadas viram as oficiais. A extra “Membro mais forte do Pulchaverso” já está garantida.`);
  const sel = new Set();
  let n = 0;
  main.innerHTML = GRUPOS.map((g) => `
    <section class="secao">
      <h3>${g}</h3>
      <div class="grade">
        ${CANDIDATAS.filter((c) => c.grupo === g).map((c) => `
          <button class="card" aria-pressed="false" data-id="${c.id}">
            <span class="num">${String(++n).padStart(2, "0")}</span>
            <span class="tit">${esc(c.titulo)}</span>
            <span class="check" aria-hidden="true">✓</span>
          </button>`).join("")}
      </div>
    </section>`).join("") + `
    <div class="barra">
      <span class="contador" aria-live="polite"></span>
      <button class="principal" disabled>Mandar pro palco</button>
    </div>`;

  const contador = main.querySelector(".contador");
  const enviar = main.querySelector(".principal");

  function atualizar() {
    const k = sel.size;
    contador.textContent = `${k} de ${MAX_PRE} escolhidas`;
    enviar.disabled = k === 0;
    main.classList.toggle("cheio", k === MAX_PRE);
    ctx.neco.falar(k === 0 ? "Escolhe 15, nya!" : k < MAX_PRE ? `Faltam ${MAX_PRE - k}, nya!` : "Pronto! Manda pro palco, nya!");
  }

  main.querySelectorAll(".card").forEach((card) => card.addEventListener("click", () => {
    const id = card.dataset.id;
    if (sel.has(id)) sel.delete(id);
    else if (sel.size >= MAX_PRE) {
      ctx.neco.tocar("hit");
      ctx.neco.falarJa(`Burakkyua! Já são ${MAX_PRE}!`);
      som("clique");
      card.classList.add("tremendo");
      setTimeout(() => card.classList.remove("tremendo"), 600);
      return;
    } else { sel.add(id); comentar(); }
    card.setAttribute("aria-pressed", sel.has(id));
    atualizar();
  }));

  enviar.addEventListener("click", async () => {
    pausar("envio");
    enviar.disabled = true;
    enviar.textContent = "Enviando…";
    try {
      const r = await api.preVotar([...sel], meusEnvios("pre"));
      guardarEnvios("pre", [r.envio]);
      obrigado(main, ctx, "Voto entregue!", "A Neco vai contar (mal). Quando as 15 oficiais saírem, a votação abre aqui mesmo.",
        () => montar(main, ctx), "pre");
    } catch (e) {
      ctx.neco.falarJa(e.message, 4000);
      enviar.disabled = false;
      enviar.textContent = "Mandar pro palco";
    } finally {
      pausar("envio", false);
    }
  });

  atualizar();
  avisoEnvioAnterior(main, ctx, "pre", () => montar(main, ctx));
}
