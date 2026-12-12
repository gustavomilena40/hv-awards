// A Neco apresentadora (de cartola) da cerimônia de votação: a mesma class Neco, em outro elemento,
// com escala própria e as tiras "<anim>-cartola" quando existem (tools/build_cartola.py).

import { INFO, aplicar } from "../engine/sprite.js";
import { celular } from "../engine/palco.js";
import { Neco } from "./personagem.js";

export class Apresentadora extends Neco {
  constructor(caixa, spr, balao, { escala } = {}) {
    super(caixa, spr, balao);
    this.esc = escala;
    this.virado = false; // olha pra direita (o laser sai pro lado certo)
    this.parada();
  }
  get escala() { return this.esc?.() ?? (celular() ? 2 : 3); }
  anim(a) { return INFO[`${a}-cartola`] ? `${a}-cartola` : a; }
  parada() { clearTimeout(this.timer); aplicar(this.spr, this.anim(this.repouso), this.escala); }
  tocarPor(a, ms) {
    clearTimeout(this.timer);
    aplicar(this.spr, this.anim(a), this.escala);
    this.timer = setTimeout(() => this.parada(), ms);
  }
  tocar(a, { desde = 0 } = {}) {
    clearTimeout(this.timer);
    const t = aplicar(this.spr, this.anim(a), this.escala, { vezes: 1, desde });
    this.timer = setTimeout(() => this.parada(), t - desde);
    return t;
  }
}
