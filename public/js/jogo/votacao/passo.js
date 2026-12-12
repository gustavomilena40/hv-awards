// Uma categoria por tela: título, progresso, busca, grade de cards e a barra Voltar · Pular · Confirmar.
// Tocar no card seleciona (de novo desmarca); só "Confirmar" grava e avança (o Gustavo pediu assim).
// Teclado: setas trocam de card, Enter confirma o card em foco, Esc limpa a busca.
//
// Devolve uma promessa com a próxima cena: "votacao" (outra categoria) ou "revisao".

import { esc } from "../../core/util.js";
import { cardHtml } from "./card.js";
import { ligarBusca } from "./busca.js";
import { reagirAoVoto } from "./reacoes.js";

export function passo(el, j) {
  const { etapas, ctx, painel } = j;
  const { i, cat, total } = etapas;
  const opcoes = etapas.opcoes(cat);
  let sel = etapas.escolha(cat) ?? null;
  const pct = Math.round((i / total) * 100);

  el.innerHTML = `
    <section class="passo" aria-labelledby="passo-tit">
      <div class="passo-topo">
        <div class="passo-linha">
          <p class="passo-n"><b>${i + 1}</b> / ${total}${etapas.grupo(cat) ? ` · ${esc(etapas.grupo(cat))}` : ""}</p>
          ${etapas.escolhas.size ? `<button type="button" class="link-rev">Revisão →</button>` : ""}
        </div>
        <div class="progresso" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${i}"><span style="--p:${pct}%"></span></div>
        <h2 id="passo-tit" class="passo-tit" tabindex="-1">${esc(etapas.titulo(cat))}</h2>
      </div>
      <div class="busca">
        <input type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar pelo nome" aria-label="Buscar indicado pelo nome">
        <button type="button" class="busca-limpa" aria-label="Limpar busca" hidden>×</button>
      </div>
      <div class="cv-grade" role="group" aria-label="Indicados de ${esc(etapas.titulo(cat))}">
        ${opcoes.map((m) => cardHtml(m, m.id === sel)).join("")}
      </div>
      <p class="vazio" hidden>Ninguém com esse nome, nya</p>
      <div class="barra barra-passo">
        <button type="button" class="secundario voltar" ${i === 0 ? "disabled" : ""}>Voltar</button>
        <button type="button" class="secundario pular">Pular</button>
        <button type="button" class="principal confirmar" disabled>Confirmar</button>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const cards = [...el.querySelectorAll(".cv")];
  const confirmar = $(".confirmar");
  ligarBusca($(".busca input"), cards, $(".vazio"), $(".busca-limpa"));
  j.aviso?.(el.querySelector(".passo"));
  painel.marcar(i);

  const restam = total - etapas.escolhas.size;
  ctx.neco.falar(restam <= 0 ? "Tudo votado! Revisa e manda, nya!" : restam === 1 ? "Falta 1, nya!" : `Faltam ${restam}, nya!`);

  function marcar(ind) {
    sel = ind;
    for (const c of cards) c.setAttribute("aria-pressed", c.dataset.ind === sel);
    confirmar.disabled = !sel;
  }
  marcar(sel);

  return new Promise((ir) => {
    j.sair = ir;
    const depois = () => (j.revisando || i + 1 >= total ? "revisao" : ((etapas.i = i + 1), "votacao"));

    cards.forEach((c) => c.addEventListener("click", () => marcar(sel === c.dataset.ind ? null : c.dataset.ind)));

    confirmar.onclick = () => {
      if (!sel) return;
      const card = cards.find((c) => c.dataset.ind === sel);
      etapas.escolher(cat, sel);
      const piada = painel.confirmou(cat, sel);
      // a piada tem prioridade: com ela, a Neco não reage ao card
      if (j.visual && !piada) reagirAoVoto(ctx.neco, card);
      ir(depois());
    };
    $(".pular").onclick = () => {
      etapas.escolher(cat, null);
      painel.confirmou(cat, null);
      ir(depois());
    };
    $(".voltar").onclick = () => { etapas.i = i - 1; ir("votacao"); };
    $(".link-rev")?.addEventListener("click", () => ir("revisao"));

    // teclado: setas entre os cards visíveis, Enter confirma o card em foco
    $(".cv-grade").addEventListener("keydown", (e) => {
      const visiveis = cards.filter((c) => !c.hidden);
      const k = visiveis.indexOf(document.activeElement);
      if (k < 0) return;
      if (e.key === "Enter") {
        e.preventDefault();
        marcar(visiveis[k].dataset.ind);
        confirmar.click();
        return;
      }
      const topo = visiveis[0].offsetTop;
      const cols = Math.max(1, visiveis.filter((c) => c.offsetTop === topo).length);
      const passoK = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
      if (!passoK) return;
      e.preventDefault();
      visiveis[Math.max(0, Math.min(visiveis.length - 1, k + passoK))].focus();
    });

    // Esc em qualquer lugar da etapa limpa a busca
    el.querySelector(".passo").addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const q = $(".busca input");
      if (q.value) { q.value = ""; q.dispatchEvent(new Event("input")); }
    });
  });
}
