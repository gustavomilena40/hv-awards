// Necos passando pela votação: de vez em quando uma Neco pequena atravessa a tela (andando, correndo,
// saltitando, engatinhando, de gato, voando de cobra) e às vezes para pra uma pose. Cada uma é alvo da galeria
// de tiro ao alvo (motor/galeria): tocar nela pontua e NUNCA seleciona o card que está embaixo.
// Camada fixa (z 5) sem clique; só os passantes recebem toque. Para e some com a pausa (calma, envio…).

import { celular } from "../engine/palco.js";
import { entre, sorteio } from "../engine/rng.js";
import { ligarDesfile, galeriaPadrao } from "../neco/motor/galeria/index.js";

const MAX = 6;

// Liga as Necos passando. modo: "raf" no navegador, "intervalo" no teste headless.
// galeria: true (a galeria do site), false (só enfeite, sem clique) ou uma galeria (criarGaleria).
// Devolve { raiz, parar }.
export function ligarFigurantes({ modo = "raf", galeria = true } = {}) {
  const raiz = document.createElement("div");
  raiz.className = "figurantes";
  raiz.setAttribute("aria-hidden", "true");
  document.body.append(raiz);
  const g = galeria === true ? galeriaPadrao() : galeria || null;
  const d = ligarDesfile(raiz, {
    galeria: g, max: MAX, modo, primeira: 1.5,
    intervalo: () => (celular() ? [3, 6] : [1.5, 4]),
    y: (h) => entre(0.18, 0.9) * h,
    esc: () => (celular() ? sorteio([1, 1.5]) : sorteio([1.5, 2, 2.5])),
    opacidade: 0.85,
  });
  return {
    raiz,
    parar() { d.parar(); raiz.remove(); },
  };
}
