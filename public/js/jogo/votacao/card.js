// Card de uma opção de voto: foto quadrada, nome, selo "meme". Estado selecionado em aria-pressed.
// O nome é o 1º <span> do card (.tit): as travessuras que picham nomes (renomeia) procuram por ele.

import { fotoDe, ehMeme } from "../../core/config.js";
import { esc } from "../../core/util.js";

const iniciais = (nome) => nome.split(/\s+/).slice(0, 2).map((p) => p[0] ?? "").join("").toUpperCase();

// Foto (ou iniciais, pra indicado de texto sem foto).
export function fotoHtml(m, cls = "cv-foto") {
  const f = fotoDe(m);
  return f
    ? `<div class="${cls}"><img src="${esc(f)}" alt="" loading="lazy" decoding="async" width="256" height="256"></div>`
    : `<div class="${cls} sem-foto"><b>${esc(iniciais(m.nome))}</b></div>`;
}

// Com m.zoom (foto grande), o card vem num .cv-wrap com a lupa ao lado (botão irmão, não dentro do card).
export function cardHtml(m, selecionado = false) {
  const meme = ehMeme(m.id);
  const card = `<button type="button" class="opcao cv${meme ? " cv-meme" : ""}" aria-pressed="${selecionado}"
    data-ind="${esc(m.id)}" data-nome="${esc(m.nome)}">${fotoHtml(m)}<span class="tit">${esc(m.nome)}</span>${m.desc ? `<span class="cv-desc">${esc(m.desc)}</span>` : ""}${meme ? `<span class="selo" aria-label="opção meme">meme</span>` : ""}<span class="cv-check" aria-hidden="true">✓</span></button>`;
  return m.zoom
    ? `<div class="cv-wrap">${card}<button type="button" class="cv-lupa" data-zoom="${esc(m.zoom)}" data-nome="${esc(m.nome)}" aria-label="Ampliar a foto de ${esc(m.nome)}">🔍</button></div>`
    : card;
}
