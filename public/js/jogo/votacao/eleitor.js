// "Quem é você?": a pessoa escolhe o próprio nome na lista de participantes antes de votar (o Gustavo pediu).
// Vai junto no envio (api.votar(..., eleitor)); o admin vê só quem votou, nunca em quem. Nome repetido pode votar.
//   escolherEleitor(el, { membros, atual }) → Promise<id>   (desenha dentro de `el`)
// Storage: hv-eleitor (no ensaio: sessionStorage hv-eleitor-ensaio).

import { esc } from "../../core/util.js";
import { cardHtml } from "./card.js";
import { ligarBusca } from "./busca.js";

export function guardaEleitor(ensaio) {
  const armazem = ensaio ? sessionStorage : localStorage;
  const chave = ensaio ? "hv-eleitor-ensaio" : "hv-eleitor";
  return {
    ler: () => armazem.getItem(chave),
    gravar: (id) => armazem.setItem(chave, id),
  };
}

export function escolherEleitor(el, { membros, atual = null }) {
  el.innerHTML = `
    <section class="quem" aria-labelledby="quem-tit">
      <p class="quem-antes">Antes de tudo</p>
      <h2 id="quem-tit" tabindex="-1">Quem é você?</h2>
      <p class="quem-sub">Escolhe o seu nome na lista de participantes, nya.</p>
      <div class="busca">
        <input type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar pelo nome" aria-label="Buscar seu nome">
        <button type="button" class="busca-limpa" aria-label="Limpar busca" hidden>×</button>
      </div>
      <div class="cv-grade" role="group" aria-label="Participantes">
        ${membros.map((m) => cardHtml(m, m.id === atual)).join("")}
      </div>
      <p class="vazio" hidden>Ninguém com esse nome, nya</p>
      <div class="barra barra-quem">
        <button type="button" class="principal quem-ok" ${atual ? "" : "disabled"}>${atual ? "Sou eu!" : "Escolhe o seu nome"}</button>
      </div>
    </section>`;
  const cards = [...el.querySelectorAll(".cv")];
  const ok = el.querySelector(".quem-ok");
  ligarBusca(el.querySelector(".busca input"), cards, el.querySelector(".vazio"), el.querySelector(".busca-limpa"));
  let sel = atual;
  const marcar = (id) => {
    sel = id;
    for (const c of cards) c.setAttribute("aria-pressed", c.dataset.ind === id);
    ok.disabled = !id;
    const m = membros.find((x) => x.id === id);
    ok.textContent = m ? `Sou ${m.nome}!` : "Escolhe o seu nome";
  };
  marcar(sel);
  el.querySelector("h2").focus({ preventScroll: true });
  return new Promise((resolver) => {
    for (const c of cards) c.addEventListener("click", () => marcar(c.dataset.ind));
    ok.onclick = () => { if (sel) resolver(sel); };
  });
}

// Linha "Votando como Fulano · trocar" (revisão).
export function linhaEleitor(nome) {
  return `<p class="quem-linha">Votando como <b>${esc(nome)}</b> · <button type="button" class="link quem-trocar">trocar</button></p>`;
}
