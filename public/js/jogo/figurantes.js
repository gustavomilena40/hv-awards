// Necos passando ao fundo da votação: de vez em quando uma Neco pequena atravessa a tela atrás dos cards.
// Camada fixa com z-index -1 (atrás do conteúdo), sem clique. Para com a pausa (calma, envio…).

import { criarCena } from "../engine/cena.js";
import { Entidade } from "../engine/entidade.js";
import { criarLoop } from "../engine/loop.js";
import { criar } from "../engine/sprite.js";
import { celular } from "../engine/palco.js";
import { entre, sorteio, chance } from "../engine/rng.js";

const MAX = 3;

class Passante extends Entidade {
  constructor() {
    const esc = celular() ? sorteio([1, 1.5]) : sorteio([1.5, 2, 2.5]);
    const el = document.createElement("div");
    el.className = "passante";
    const anim = chance(0.8) ? "walk" : "cats";
    const spr = criar(anim, esc, { rapido: anim === "walk" ? entre(1, 1.6) : 1 });
    el.append(spr);
    const praDireita = chance(0.5);
    super({ el, spr, x: praDireita ? -80 : innerWidth + 20, y: entre(0.15, 0.85) * innerHeight });
    this.v = (praDireita ? 1 : -1) * entre(45, 95) * (anim === "walk" ? 1 : 1.4);
    // o sprite olha pra direita; espelha indo pra esquerda
    if (!praDireita) spr.style.transform = "scaleX(-1)";
    el.style.opacity = entre(0.35, 0.6).toFixed(2);
  }
  update(dt) {
    this.x += this.v * dt;
    if (this.x < -120 || this.x > innerWidth + 60) {
      this.morrer();
      this.el.remove();
    }
  }
}

// Liga as Necos passando. modo: "raf" no navegador, "intervalo" no teste headless. Devolve { parar }.
export function ligarFigurantes({ modo = "raf" } = {}) {
  const raiz = document.createElement("div");
  raiz.className = "figurantes";
  raiz.setAttribute("aria-hidden", "true");
  document.body.append(raiz);
  const cena = criarCena(raiz);
  const proxima = () => (celular() ? entre(7, 14) : entre(4, 10));
  let falta = 1.5;
  const loop = criarLoop((dt, agora) => {
    falta -= dt;
    if (falta <= 0) {
      falta = proxima();
      if (cena.tamanho < MAX) cena.add(new Passante());
    }
    cena.tick(dt, agora);
  }, { modo, respeitaPausa: true });
  return {
    raiz,
    parar() { loop.parar(); raiz.remove(); },
  };
}
