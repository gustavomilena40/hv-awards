// Depois de votar: agradecer, desfazer o envio ou mudar o voto (o novo substitui o anterior).
// Os ids dos envios deste aparelho ficam em hv-envios-pre / hv-envios-final (core/util).

import { api } from "../core/api.js";
import { esc, meusEnvios, guardarEnvios } from "../core/util.js";

// opts.html: conteúdo extra (já escapado) antes dos botões, ex.: o resumo "Meus votos" da votação final.
// opts.aoDesfazer: troca o desfazer padrão (ex.: o ensaio, que não chama a API).
export function obrigado(main, ctx, titulo, texto, deNovo, rodada, { html = "", aoDesfazer } = {}) {
  main.innerHTML = `<div class="aviso"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>${html}
    <div class="acoes-voto">
      <button class="secundario mudar">Mudar meu voto</button>
      <button class="secundario desfazer">Desfazer esse envio</button>
    </div>
    <p class="nota">Se mandar de novo deste aparelho, o envio anterior é substituído.</p></div>`;
  main.querySelector(".mudar").onclick = deNovo;
  main.querySelector(".desfazer").onclick = aoDesfazer ?? (() => desfazer(ctx, rodada, deNovo));
  ctx.neco.falar("Valeu, nya!");
  ctx.neco.tocar("cats");
  scrollTo({ top: 0, behavior: "smooth" });
}

export async function desfazer(ctx, rodada, depois) {
  const lista = meusEnvios(rodada);
  if (!lista.length) return depois();
  try {
    await api.desfazer(rodada, lista);
    guardarEnvios(rodada, []);
    ctx.neco.falarJa("Desfeito! Apaguei com a borracha, nya.", 3000);
    depois();
  } catch (e) {
    ctx.neco.falarJa(e.message, 4000);
  }
}

// Aviso no topo da tela de voto quando este aparelho já mandou algo.
export function avisoEnvioAnterior(main, ctx, rodada, refazer) {
  if (!meusEnvios(rodada).length) return;
  const div = document.createElement("div");
  div.className = "ja-votou";
  div.innerHTML = `<span>Você já mandou um envio deste aparelho. Se mandar de novo, ele é <b>substituído</b>.</span>
    <button class="secundario">Desfazer meu envio</button>`;
  div.querySelector("button").onclick = () => desfazer(ctx, rodada, refazer);
  main.prepend(div);
}
