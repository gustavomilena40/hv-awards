// Zoom de uma foto (Pulchaverso): visualizador por cima de tudo com a versão grande.
// Fecha com toque fora, Esc ou ×. Pausa as travessuras (motivo "modal") e devolve o foco a quem abriu.

import { pausar } from "../../core/pausa.js";
import { esc } from "../../core/util.js";

export function abrirZoom(src, nome, voltar = document.activeElement) {
  fecharZoom();
  const z = document.createElement("div");
  z.className = "zoom";
  z.setAttribute("role", "dialog");
  z.setAttribute("aria-modal", "true");
  z.setAttribute("aria-label", `Foto de ${nome}`);
  z.innerHTML = `<figure><img src="${esc(src)}" alt="${esc(nome)}"><figcaption>${esc(nome)}</figcaption></figure>
    <button type="button" class="zoom-fechar" aria-label="Fechar foto">×</button>`;
  document.body.append(z);
  pausar("modal");
  const fechar = () => {
    z.remove();
    pausar("modal", false);
    removeEventListener("keydown", tecla, true);
    voltar?.focus?.({ preventScroll: true });
  };
  const tecla = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); fechar(); }
    if (e.key === "Tab") { e.preventDefault(); z.querySelector(".zoom-fechar").focus(); }
  };
  z._fechar = fechar;
  z.addEventListener("click", (e) => { if (e.target === z || e.target.closest(".zoom-fechar")) fechar(); });
  addEventListener("keydown", tecla, true);
  z.querySelector(".zoom-fechar").focus({ preventScroll: true });
  return fechar;
}

export function fecharZoom() { document.querySelector(".zoom")?._fechar?.(); }
