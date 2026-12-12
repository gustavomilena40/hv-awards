// A Neco do header: pose, balão de fala. Sprite, som e feixe moraram aqui; agora estão em engine/
// e são reexportados abaixo até a migração para neco/personagem.js (etapa 2 da arquitetura v3).

import { aplicar, escala as escalaHero } from "./engine/sprite.js";

export { INFO, carregar as carregarSprites, duracao, aplicar, escala as escalaHero } from "./engine/sprite.js";
export { som, setMudo } from "./engine/som.js";
export { feixe as disparaFeixe } from "./engine/fx.js";

export class Neco {
  constructor(caixa, spr, balao) {
    this.caixa = caixa;
    this.spr = spr;
    this.balao = balao;
    this.base = "";
    this.timer = null;
    this.timerFala = null;
    this.parada();
    let r;
    addEventListener("resize", () => { clearTimeout(r); r = setTimeout(() => this.parada(), 200); });
  }
  parada() { clearTimeout(this.timer); aplicar(this.spr, this.repouso || "idle", escalaHero()); }
  tocarPor(anim, ms) {
    clearTimeout(this.timer);
    aplicar(this.spr, anim, escalaHero());
    this.timer = setTimeout(() => this.parada(), ms);
  }
  tocar(anim, { desde = 0 } = {}) {
    clearTimeout(this.timer);
    const t = aplicar(this.spr, anim, escalaHero(), { vezes: 1, desde });
    this.timer = setTimeout(() => this.parada(), t - desde);
    return t;
  }
  falar(texto) {
    this.base = texto;
    if (!this.timerFala) this.balao.textContent = texto;
  }
  falarJa(texto, ms = 2500) {
    clearTimeout(this.timerFala);
    this.balao.textContent = texto;
    this.timerFala = setTimeout(() => { this.timerFala = null; this.balao.textContent = this.base; }, ms);
  }
}
