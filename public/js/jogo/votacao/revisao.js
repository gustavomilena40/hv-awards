// Revisão: todas as categorias com a escolha, pra trocar qualquer uma, e o envio.
// Envio: pausar("envio") → servico.votar → enviado. Em erro, a Neco fala a mensagem do servidor e nada se perde.

import { pausar } from "../../core/pausa.js";
import { esc } from "../../core/util.js";
import { fotoHtml } from "./card.js";

export function revisao(el, j) {
  const { etapas, ctx, painel, servico } = j;
  const n = etapas.escolhas.size;
  const puladas = etapas.total - n;
  j.revisando = true;
  painel.marcar(-1);

  el.innerHTML = `
    <section class="revisao" aria-labelledby="rev-tit">
      <h2 id="rev-tit" class="passo-tit" tabindex="-1">Revisão</h2>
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
      ${j.ensaio ? `<p class="nota-ensaio">Ensaio: o envio é simulado, nada vai pro servidor.</p>` : ""}
      <div class="barra barra-passo">
        <button type="button" class="secundario voltar">Voltar</button>
        <button type="button" class="principal enviar" ${n ? "" : "disabled"}>Enviar meus votos</button>
      </div>
    </section>`;
  j.aviso?.(el.querySelector(".revisao"));
  ctx.neco.falar(n === 0 ? "Nenhum voto? Escolhe pelo menos 1, nya!" : puladas ? `Pulou ${puladas}. Manda assim mesmo?` : "Tudo certo? Manda pro palco, nya!");

  return new Promise((ir) => {
    j.sair = ir;
    el.querySelector(".rev-lista").addEventListener("click", (e) => {
      const b = e.target.closest(".rev-item");
      if (!b) return;
      etapas.i = +b.dataset.i;
      ir("votacao");
    });
    el.querySelector(".voltar").onclick = () => {
      j.revisando = false;
      etapas.i = etapas.total - 1;
      ir("votacao");
    };
    const enviar = el.querySelector(".enviar");
    enviar.onclick = async () => {
      if (!etapas.escolhas.size) return;
      pausar("envio");
      enviar.disabled = true;
      enviar.textContent = "Enviando…";
      try {
        await servico.votar(etapas.payload(), etapas.paraObjeto());
        etapas.apagarRascunho();
        j.revisando = false;
        ir("enviado");
      } catch (e) {
        ctx.neco.falarJa(e.message, 4000);
        enviar.disabled = false;
        enviar.textContent = "Enviar meus votos";
      } finally {
        pausar("envio", false);
      }
    };
  });
}
