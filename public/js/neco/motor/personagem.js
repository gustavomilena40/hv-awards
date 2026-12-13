// A Neco do header: pose de repouso (idle, ou brava com fúria), animações e balão de fala.

import { INFO, aplicar, escala } from "../../engine/sprite.js";
import { som } from "../../engine/som.js";
import { GOLPES, golpeLigado, duracaoGolpe, soltarEfeito } from "./golpes.js";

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
  // Nome da tira (a Apresentadora troca pela "-cartola" quando existe).
  anim(a) { return a; }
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
  // Golpe do índice (motor/golpes.js) nela mesma, sem sair do lugar: toca a tira no próprio .spr, fala no
  // balão dela, grita e solta o efeito numa âncora fixa nos pés (espelhada se o .spr estiver virado).
  // Devolve a duração (ms); 0 se o golpe não existe, está desligado ou falta a tira.
  golpe(id, { falar = true, som: comSom = true } = {}) {
    const g = GOLPES[id];
    const nome = g && this.anim(g.anim);
    if (!g || !golpeLigado(id) || !INFO?.[nome]) return 0;
    const total = duracaoGolpe(id);
    const esc = this.escala;
    clearTimeout(this.timer);
    aplicar(this.spr, nome, esc, { vezes: g.vezes ?? 1 });
    this.timer = setTimeout(() => this.parada(), total);
    if (falar && g.fala) this.falarJa(g.fala, Math.max(1200, total));
    if (comSom && g.som) som(g.som);
    if (g.fx && INFO[g.fx.anim]) setTimeout(() => this.efeito(nome, g.fx, esc), g.fx.aos ?? 0);
    return total;
  }
  // Âncora nos pés do .spr (coordenadas da tela) com o efeito dentro; some sozinha.
  efeito(nome, fx, esc) {
    const r = this.spr.getBoundingClientRect();
    const s = INFO[nome];
    if (!r.width || this.sumida) return;
    const cs = getComputedStyle(this.spr);
    const m = cs.transform.match(/^matrix\(([-\d.e]+)/);
    const virado = !!(m && +m[1] < 0) !== cs.scale.trim().startsWith("-");
    const pesX = (s.pesX ?? s.w / 2) * esc;
    const pes = document.createElement("div");
    pes.className = "motor-golpe-pes";
    pes.style.translate = `${virado ? r.right - pesX : r.left + pesX}px ${r.top + (s.pesY ?? s.h) * esc}px`;
    pes.style.scale = `${virado ? -1 : 1} 1`;
    document.body.append(pes);
    const t = soltarEfeito(pes, fx.anim, esc, fx);
    setTimeout(() => pes.remove(), t + 60);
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

