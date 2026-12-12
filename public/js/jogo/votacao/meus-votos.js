// Painel "Meus votos": só as escolhas da própria pessoa (nunca placar).
// Desktop (≥ 900 px): coluna lateral fixa. Celular: aba "Meus votos (N)" presa embaixo que abre uma gaveta.
// Tocar numa linha volta pra aquela categoria (menos depois do envio, quando o painel fica travado).
// "Limpar votos": apaga todas as escolhas (pede um 2º toque pra confirmar).

import { esc } from "../../core/util.js";
import { fotoHtml } from "./card.js";
import { piadaPara } from "./piadas.js";

// Botão de limpar com confirmação no 2º toque (sem janela do navegador). Devolve o botão.
export function botaoLimpar(botao, aoLimpar) {
  const texto = botao.textContent;
  let armado = null;
  botao.addEventListener("click", () => {
    if (!armado) {
      botao.textContent = "Toque de novo pra limpar";
      botao.classList.add("armado");
      armado = setTimeout(() => { armado = null; botao.textContent = texto; botao.classList.remove("armado"); }, 3000);
      return;
    }
    clearTimeout(armado);
    armado = null;
    botao.textContent = texto;
    botao.classList.remove("armado");
    aoLimpar();
  });
  return botao;
}

export function criarMeusVotos(raiz, etapas, { neco, aoIr, aoLimpar }) {
  raiz.innerHTML = `
    <button type="button" class="mv-aba" aria-expanded="false" aria-controls="mv-gaveta"></button>
    <div class="mv-fundo" hidden></div>
    <aside class="mv" id="mv-gaveta" aria-label="Meus votos">
      <div class="mv-topo">
        <h3>Meus votos</h3>
        <button type="button" class="mv-fechar" aria-label="Fechar Meus votos">×</button>
      </div>
      <p class="mv-nota">Só você vê isso. Placar, só na cerimônia.</p>
      <ol class="mv-lista"></ol>
      <button type="button" class="secundario mv-limpar">Limpar votos</button>
    </aside>`;
  const aba = raiz.querySelector(".mv-aba");
  const fundo = raiz.querySelector(".mv-fundo");
  const lista = raiz.querySelector(".mv-lista");
  const ditas = new Set();
  const limpar = raiz.querySelector(".mv-limpar");
  botaoLimpar(limpar, () => { ditas.clear(); abrir(false); aoLimpar(); });
  let travado = false;
  let atual = -1;

  function abrir(sim) {
    raiz.classList.toggle("aberto", sim);
    fundo.hidden = !sim;
    aba.setAttribute("aria-expanded", sim);
    if (sim) raiz.querySelector(".mv-fechar").focus({ preventScroll: true });
  }
  aba.onclick = () => abrir(!raiz.classList.contains("aberto"));
  fundo.onclick = () => abrir(false);
  raiz.querySelector(".mv-fechar").onclick = () => { abrir(false); aba.focus({ preventScroll: true }); };
  raiz.addEventListener("keydown", (e) => { if (e.key === "Escape" && raiz.classList.contains("aberto")) abrir(false); });

  lista.addEventListener("click", (e) => {
    const b = e.target.closest(".mv-linha");
    if (!b || travado) return;
    abrir(false);
    aoIr(+b.dataset.i);
  });

  function desenhar() {
    const n = etapas.escolhas.size;
    aba.innerHTML = `Meus votos <b>(${n})</b>`;
    limpar.hidden = travado;
    limpar.disabled = n === 0;
    lista.innerHTML = etapas.cats.map((cat, i) => {
      const ind = etapas.escolha(cat);
      const m = ind && etapas.indicado(cat, ind);
      const tag = travado ? "div" : "button type=\"button\"";
      const fecha = travado ? "div" : "button";
      return `<li><${tag} class="mv-linha${i === atual ? " atual" : ""}${m ? "" : " vazia"}" data-i="${i}" data-cat="${esc(cat)}">
        <span class="mv-cat">${esc(etapas.titulo(cat))}</span>
        <span class="mv-esc">${m ? `${fotoHtml(m, "mv-foto")}<span class="mv-nome">${esc(m.nome)}</span>` : `<span class="mv-nome">—</span>`}</span>
      </${fecha}></li>`;
    }).join("");
  }

  return {
    desenhar,
    // Depois de confirmar `ind` em `cat`: redesenha, pisca a linha e, se cruzou um limite, a Neco solta a piada.
    confirmou(cat, ind) {
      desenhar();
      const linha = lista.querySelector(`[data-cat="${CSS.escape(cat)}"]`);
      linha?.classList.add("pisca-linha");
      if (!ind) return null;
      const m = etapas.indicado(cat, ind);
      const piada = m && piadaPara(etapas.escolhas, ind, m.nome, etapas.total, ditas);
      if (piada) neco.falarJa(piada, 4500);
      return piada;
    },
    marcar(i) { atual = i; desenhar(); },
    travar(sim) { travado = sim; atual = -1; desenhar(); },
    fechar: () => abrir(false),
  };
}
