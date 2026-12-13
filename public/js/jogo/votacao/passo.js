// Uma categoria por tela, rápida: letreiro + fala da apresentadora → escolhe → "Esse é meu voto!" → próxima.
// Confirmar (ou pular) vai sempre pra próxima categoria ainda sem voto; sem nenhuma, pra revisão.
// Tocar no card seleciona (de novo desmarca); só o botão grava e avança (o Gustavo pediu assim).
// O show (cortina, categorias correndo) é só uma vez, na abertura; aqui a entrada é curta e nunca bloqueia.
// Teclado: setas trocam de card, Enter confirma o card em foco, Esc limpa a busca.
//
// Devolve uma promessa com a próxima cena: "votacao" (outra categoria) ou "revisao".

import { esc } from "../../core/util.js";
import { cardHtml } from "./card.js";
import { partes } from "./etapas.js";
import { ligarBusca } from "./busca.js";
import { reagirAoVoto, reagirASelecao } from "./reacoes.js";
import { abrirZoom } from "./zoom.js";
import { momento } from "../cerimonia/momento.js";

export function passo(el, j) {
  const { etapas, ctx, painel, coment } = j;
  const { i, cat, total } = etapas;
  const opcoes = etapas.opcoes(cat);
  // Categoria múltipla (Pulchaverso): cada toque liga/desliga um card; sel = "id1,id2" (ou null).
  const multi = etapas.multipla(cat);
  let sel = etapas.escolha(cat) ?? null;
  const marcados = () => new Set(sel ? partes(sel) : []);
  const pct = Math.round((i / total) * 100);
  const show = j.visual && !j.rapido;
  const titulo = etapas.titulo(cat);

  el.innerHTML = `
    <section class="passo${show ? " anuncia" : ""}" aria-labelledby="passo-tit">
      <div class="passo-topo">
        <div class="passo-linha">
          <p class="passo-n">Categoria <b>${i + 1}</b> / ${total}${etapas.grupo(cat) ? ` · ${esc(etapas.grupo(cat))}` : ""}</p>
          ${etapas.escolhas.size ? `<button type="button" class="link-rev">Revisão →</button>` : ""}
        </div>
        <div class="progresso" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${i}"><span style="--p:${pct}%"></span></div>
        <div class="marquise"><h2 id="passo-tit" class="passo-tit" tabindex="-1">${esc(titulo)}</h2></div>
        ${multi ? `<p class="passo-multi">Vale votar em quantos quiser, nya! Os mais votados fazem o ranking.</p>` : ""}
      </div>
      <div class="busca">
        <input type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar pelo nome" aria-label="Buscar indicado pelo nome">
        <button type="button" class="busca-limpa" aria-label="Limpar busca" hidden>×</button>
      </div>
      <div class="cv-grade${sel ? " tem-sel" : ""}" role="group" aria-label="Indicados de ${esc(titulo)}">
        ${opcoes.map((m) => cardHtml(m, marcados().has(m.id))).join("")}
      </div>
      <p class="vazio" hidden>Ninguém com esse nome, nya</p>
      <div class="barra barra-passo">
        <button type="button" class="secundario voltar" ${i === 0 ? "disabled" : ""}>Voltar</button>
        <button type="button" class="secundario pular">Pular</button>
        <button type="button" class="principal confirmar" disabled>Esse é meu voto!</button>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const grade = $(".cv-grade");
  const cards = [...el.querySelectorAll(".cv")];
  const confirmar = $(".confirmar");
  [...grade.children].forEach((c, k) => c.style.setProperty("--i", k));
  ligarBusca($(".busca input"), cards, $(".vazio"), $(".busca-limpa"));
  j.aviso?.(el.querySelector(".passo"));
  painel.marcar(i);

  const restam = total - etapas.escolhas.size;
  ctx.neco.falar(restam <= 0 ? "Tudo votado! Revisa e manda, nya!" : restam === 1 ? "Falta 1, nya!" : `Faltam ${restam}, nya!`);
  coment.anuncio(cat, titulo, i, total);
  if (show) ctx.neco.tocar(i % 2 ? "cats" : "hit");
  const gatilhos = coment.etapa();

  // um toque (ou tecla) na grade durante a entrada mostra tudo de uma vez
  const mostrarTudo = () => el.querySelector(".passo")?.classList.remove("anuncia");
  if (show) setTimeout(mostrarTudo, 700);
  grade.addEventListener("pointerdown", mostrarTudo, { once: true });

  function marcar(ind) {
    sel = ind || null;
    const ids = marcados();
    for (const c of cards) c.setAttribute("aria-pressed", ids.has(c.dataset.ind));
    if (multi) confirmar.textContent = ids.size > 1 ? `Votar nos ${ids.size}!` : "Esse é meu voto!";
    grade.classList.toggle("tem-sel", !!sel);
    confirmar.disabled = !sel;
  }
  marcar(sel);
  // liga/desliga um card (na múltipla) ou troca a escolha (nas outras); devolve se ficou marcado
  function alternar(id) {
    if (!multi) { marcar(sel === id ? null : id); return !!sel; }
    const ids = marcados();
    const ligou = !ids.delete(id);
    if (ligou) ids.add(id);
    // na ordem dos cards
    marcar(opcoes.map((m) => m.id).filter((x) => ids.has(x)).join(","));
    return ligou;
  }
  let ultimo = null;

  return new Promise((resolver) => {
    const ir = (prox) => { gatilhos.parar(); resolver(prox); };
    j.sair = ir;
    // próxima categoria sem voto depois desta (as puladas antes dela ficam pra revisão)
    const depois = () => {
      const k = etapas.cats.findIndex((c, x) => x > i && !etapas.escolha(c));
      if (k < 0) return "revisao";
      etapas.i = k;
      return "votacao";
    };

    cards.forEach((c) => {
      c.addEventListener("click", () => {
        if (alternar(c.dataset.ind)) {
          ultimo = c;
          gatilhos.selecionou();
          if (j.visual) reagirASelecao(c, { rapido: j.rapido });
        }
      });
      // toque duplo na foto do Pulchaverso: zoom (e o card fica selecionado)
      const lupa = c.parentElement?.querySelector(".cv-lupa");
      if (lupa) c.addEventListener("dblclick", () => { if (!marcados().has(c.dataset.ind)) alternar(c.dataset.ind); abrirZoom(lupa.dataset.zoom, lupa.dataset.nome, lupa); });
    });
    grade.addEventListener("click", (e) => {
      const lupa = e.target.closest(".cv-lupa");
      if (lupa) abrirZoom(lupa.dataset.zoom, lupa.dataset.nome, lupa);
    });
    $(".busca input").addEventListener("input", () => gatilhos.buscou());

    confirmar.onclick = () => {
      if (!sel) return;
      const card = (multi && ultimo?.getAttribute("aria-pressed") === "true" && ultimo) || cards.find((c) => marcados().has(c.dataset.ind));
      etapas.escolher(cat, sel);
      if (j.visual) momento(card, { leve: j.rapido });
      // a piada (mesmo indicado de novo) tem prioridade sobre o comentário e a reação
      const piada = painel.confirmou(cat, sel);
      if (!piada) {
        coment.voto(sel, etapas.indicado(cat, sel)?.nome ?? sel, titulo);
        if (j.visual) reagirAoVoto(ctx.neco, card, { rapido: j.rapido });
      }
      ir(depois());
    };
    $(".pular").onclick = () => {
      etapas.escolher(cat, null);
      painel.confirmou(cat, null);
      coment.pulou();
      ir(depois());
    };
    $(".voltar").onclick = () => { etapas.i = i - 1; ir("votacao"); };
    $(".link-rev")?.addEventListener("click", () => ir("revisao"));

    // teclado: setas entre os cards visíveis, Enter confirma o card em foco
    grade.addEventListener("keydown", (e) => {
      const visiveis = cards.filter((c) => !c.hidden);
      const k = visiveis.indexOf(document.activeElement);
      if (k < 0) return;
      if (e.key === "Enter") {
        e.preventDefault();
        // na múltipla o Enter só liga/desliga; o botão grava
        if (multi) { alternar(visiveis[k].dataset.ind); return; }
        marcar(visiveis[k].dataset.ind);
        confirmar.click();
        return;
      }
      const topo = Math.round(visiveis[0].getBoundingClientRect().top);
      const cols = Math.max(1, visiveis.filter((c) => Math.round(c.getBoundingClientRect().top) === topo).length);
      const passoK = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
      if (!passoK) return;
      e.preventDefault();
      mostrarTudo();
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
