// Revisão = "lacrar os envelopes": cada categoria é um envelope com a escolha, pra trocar qualquer uma.
// Envio: pausar("envio") → servico.votar → (com visual) carimbo "LACRADO" e os envelopes voam → enviado.
// Em erro, a Neco fala a mensagem do servidor e nada se perde.

import { linhaEleitor } from "./eleitor.js";
import { pausar } from "../../core/pausa.js";
import { esc } from "../../core/util.js";
import { espera } from "../../engine/rng.js";
import { som } from "../../engine/som.js";
import { fotoHtml } from "./card.js";
import { botaoLimpar } from "./meus-votos.js";
import { LACRAR } from "../cerimonia/falas.js";

// Carimbo por cima da lista e os envelopes subindo, um atrás do outro.
async function lacrar(sec, neco) {
  const lista = sec.querySelector(".rev-lista");
  const carimbo = document.createElement("div");
  carimbo.className = "lacre";
  carimbo.innerHTML = `<span class="carimbo">${LACRAR}</span>`;
  lista.append(carimbo);
  neco.tocar("hit");
  som("clique");
  await espera(700);
  const itens = [...lista.querySelectorAll(".rev-item")];
  itens.forEach((it, k) => it.animate(
    [{ transform: "none", opacity: 1 }, { transform: "translateY(-60vh) rotate(-8deg) scale(.6)", opacity: 0 }],
    { duration: 700, delay: k * 45, easing: "cubic-bezier(.5, 0, .8, .4)", fill: "forwards" },
  ));
  await espera(700 + itens.length * 45);
}

export function revisao(el, j) {
  const { etapas, ctx, painel, servico } = j;
  const n = etapas.escolhas.size;
  const puladas = etapas.total - n;
  painel.marcar(-1);

  el.innerHTML = `
    <section class="revisao" aria-labelledby="rev-tit">
      <div class="marquise"><h2 id="rev-tit" class="passo-tit" tabindex="-1">Seus envelopes</h2></div>
      ${j.nomeEleitor?.() ? linhaEleitor(j.nomeEleitor()) : ""}
      <p class="rev-resumo">${n} de ${etapas.total} categorias votadas${puladas ? ` · <b>${puladas} pulada${puladas > 1 ? "s" : ""}</b> (tudo bem, dá pra mandar assim)` : ""}. Toque numa pra trocar.</p>
      <ol class="rev-lista">
        ${etapas.cats.map((cat, i) => {
          const m = etapas.escolha(cat) && etapas.indicado(cat, etapas.escolha(cat));
          return `<li><button type="button" class="rev-item${m ? "" : " vazia"}" data-i="${i}">
            <span class="rev-num">${String(i + 1).padStart(2, "0")}</span>
            <span class="rev-cat-t">${esc(etapas.titulo(cat))}</span>
            <span class="rev-esc">${m ? `${fotoHtml(m, "mv-foto")}<span class="mv-nome">${esc(m.nome)}</span>` : `<span class="mv-nome">— pulada</span>`}</span>
          </button></li>`;
        }).join("")}
      </ol>
      <p class="rev-limpar"><button type="button" class="secundario limpar" ${n ? "" : "disabled"}>Limpar votos</button></p>
      ${j.ensaio ? `<p class="nota-ensaio">Ensaio: o envio é simulado, nada vai pro servidor.</p>` : ""}
      <div class="barra barra-passo">
        <button type="button" class="secundario voltar">Voltar</button>
        <button type="button" class="principal enviar" ${n ? "" : "disabled"}>Lacrar e enviar</button>
      </div>
    </section>`;
  j.aviso?.(el.querySelector(".revisao"));
  ctx.neco.falar(n === 0 ? "Nenhum voto? Escolhe pelo menos 1, nya!" : puladas ? `Pulou ${puladas}. Lacro assim mesmo?` : "Tudo certo? Eu lacro os envelopes, nya!");

  return new Promise((ir) => {
    j.sair = ir;
    el.querySelector(".quem-trocar")?.addEventListener("click", () => ir("quem"));
    el.querySelector(".rev-lista").addEventListener("click", (e) => {
      const b = e.target.closest(".rev-item");
      if (!b) return;
      etapas.i = +b.dataset.i;
      ir("votacao");
    });
    el.querySelector(".voltar").onclick = () => {
      etapas.i = etapas.total - 1;
      ir("votacao");
    };
    botaoLimpar(el.querySelector(".limpar"), () => j.limpar());
    const enviar = el.querySelector(".enviar");
    enviar.onclick = async () => {
      if (!etapas.escolhas.size) return;
      pausar("envio");
      enviar.disabled = true;
      enviar.textContent = "Enviando…";
      try {
        await servico.votar(etapas.payload(), etapas.paraObjeto());
        etapas.apagarRascunho();
        if (j.visual && !j.rapido) await lacrar(el.querySelector(".revisao"), ctx.neco);
        ir("enviado");
      } catch (e) {
        ctx.neco.falarJa(e.message, 4000);
        enviar.disabled = false;
        enviar.textContent = "Lacrar e enviar";
      } finally {
        pausar("envio", false);
      }
    };
  });
}
