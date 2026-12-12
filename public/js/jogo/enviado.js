// Depois do envio: "Votos entregues!", o resumo dos meus votos, "Mudar meu voto" e "Desfazer esse envio".
// Reusa telas/envios.js (obrigado + desfazer). Devolve a próxima cena.

import { esc } from "../core/util.js";
import { obrigado } from "../telas/envios.js";
import { fotoHtml } from "./votacao/card.js";
import { confete } from "../engine/fx.js";
import { URNA } from "./cerimonia/falas.js";

function resumo(etapas, votos) {
  const linhas = etapas.cats.filter((c) => votos[c]).map((cat) => {
    const m = etapas.indicado(cat, votos[cat]) ?? { id: votos[cat], nome: votos[cat] };
    return `<li><span class="mv-cat">${esc(etapas.titulo(cat))}</span><span class="mv-esc">${fotoHtml(m, "mv-foto")}<span class="mv-nome">${esc(m.nome)}</span></span></li>`;
  }).join("");
  return linhas ? `<ol class="resumo-votos" aria-label="Meus votos">${linhas}</ol>` : "";
}

export function enviado(el, j) {
  const { etapas, ctx, painel, servico } = j;
  const votos = servico.votosEnviados() ?? {};
  etapas.preencher(votos);
  etapas.apagarRascunho();
  painel.travar(true);
  const texto = j.ensaio
    ? "Ensaio: nada foi enviado. Na votação de verdade, é aqui que a pessoa cai depois de mandar."
    : "Agora é esperar a cerimônia. A Neco jura que não vai abrir os envelopes antes.";

  return new Promise((ir) => {
    j.sair = ir;
    const mudar = () => {
      painel.travar(false);
      etapas.preencher(votos);
      etapas.i = 0;
      ir("votacao");
    };
    obrigado(el, ctx, "Votos entregues!", texto, mudar, "final", {
      html: `${resumo(etapas, votos)}<p class="mais"><button type="button" class="secundario fim">E agora?</button></p>`,
      // desfazer: os votos voltam como rascunho, pra mandar de novo sem refazer tudo
      aoDesfazer: () => servico.desfazer(() => {
        painel.travar(false);
        etapas.preencher(votos);
        etapas.i = 0;
        ir("votacao");
      }),
    });
    el.querySelector(".fim").onclick = () => ir("final");
    // a urna com os envelopes
    const urna = document.createElement("div");
    urna.className = "urna";
    urna.setAttribute("aria-hidden", "true");
    urna.innerHTML = `<div class="urna-fenda"></div><span>HV 2026</span>`;
    el.querySelector(".aviso").prepend(urna);
    if (j.visual) {
      urna.classList.add("chega");
      setTimeout(() => urna.isConnected && confete(urna, { qtd: j.rapido ? 14 : 40 }), 350);
      ctx.neco.falarJa(URNA, 3000);
    }
  });
}

// Finalização: TODO Gustavo (ele pensa depois). Por enquanto, só o agradecimento.
export function final(el, j) {
  j.painel.travar(true);
  el.innerHTML = `<div class="aviso final">
    <h2>Obrigado por votar!</h2>
    <p>O HV Awards 2026 agradece sua participação neste grupo muito seleto. Fica de olho no grupo: a cerimônia vem aí.</p>
    <button type="button" class="secundario voltar">Ver meus votos</button></div>`;
  j.ctx.neco.falar("Até a cerimônia, nya!");
  j.ctx.neco.tocar("entrance");
  return new Promise((ir) => {
    j.sair = ir;
    el.querySelector(".voltar").onclick = () => ir("enviado");
  });
}
