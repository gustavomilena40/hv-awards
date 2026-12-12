// A Neco do header: pose de repouso (idle, ou brava com fúria), animações e balão de fala.

import { aplicar, escala } from "../engine/sprite.js";

export class Neco {
  constructor(caixa, spr, balao) {
    this.caixa = caixa;
    this.spr = spr;
    this.balao = balao;
    this.base = "";
    this.repouso = "idle";
    this.timer = null;
    this.timerFala = null;
    this.parada();
    let r;
    addEventListener("resize", () => { clearTimeout(r); r = setTimeout(() => this.parada(), 200); });
  }
  get escala() { return escala(); }
  parada() { clearTimeout(this.timer); aplicar(this.spr, this.repouso, escala()); }
  tocarPor(anim, ms) {
    clearTimeout(this.timer);
    aplicar(this.spr, anim, escala());
    this.timer = setTimeout(() => this.parada(), ms);
  }
  tocar(anim, { desde = 0 } = {}) {
    clearTimeout(this.timer);
    const t = aplicar(this.spr, anim, escala(), { vezes: 1, desde });
    this.timer = setTimeout(() => this.parada(), t - desde);
    return t;
  }
  // Fala fixa (volta pra ela depois de cada falarJa).
  falar(texto) {
    this.base = texto;
    if (!this.timerFala) this.balao.textContent = texto;
  }
  // Fala passageira por `ms`.
  falarJa(texto, ms = 2500) {
    clearTimeout(this.timerFala);
    this.balao.textContent = texto;
    this.timerFala = setTimeout(() => { this.timerFala = null; this.balao.textContent = this.base; }, ms);
  }
  // Some atrás do palco (teleporte) / volta.
  get sumida() { return this.caixa.classList.contains("sumida"); }
  set sumida(v) { this.caixa.classList.toggle("sumida", v); }
  get visivel() { return !!this.spr.getBoundingClientRect().width && !this.sumida; }
}

