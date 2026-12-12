// Sprite da Neco: troca de animação, balão de fala e sons.

export let INFO = null;
export async function carregarSprites() {
  INFO ??= await (await fetch("assets/neco/sprites.json")).json();
  return INFO;
}

export const duracao = (anim) => INFO[anim].ms.reduce((a, b) => a + b, 0);

// Põe a tira `anim` num elemento .spr. `desde` (ms) começa a animação no meio.
export function aplicar(el, anim, esc, { vezes = "infinite", desde = 0, rapido = 1 } = {}) {
  const s = INFO[anim];
  const tempo = duracao(anim) / rapido;
  el.style.width = `${s.w * esc}px`;
  el.style.height = `${s.h * esc}px`;
  el.style.backgroundImage = `url(assets/neco/${anim}.png)`;
  el.style.backgroundSize = `${s.w * s.n * esc}px ${s.h * esc}px`;
  el.style.setProperty("--w", `${s.w * s.n * esc}px`);
  el.style.setProperty("--n", s.n);
  el.style.setProperty("--t", `${tempo}ms`);
  el.style.animationIterationCount = vezes;
  el.style.animationDelay = `-${desde}ms`;
  el.style.animationName = "none";
  void el.offsetWidth; // reinicia a animação
  el.style.animationName = "";
  return tempo;
}

// Feixe real do laser (efeito do jogo), saindo do olho do sprite `spr` que está tocando "laser".
// virado: o sprite está espelhado (olhando pra esquerda). angulo: mira (rad); sem ele, o feixe segue o olhar.
const ANG_FEIXE = -0.2; // inclinação natural dos dois feixes
export function disparaFeixe(spr, esc, { virado = false, angulo = null } = {}) {
  const f = INFO.feixe;
  const r = spr.getBoundingClientRect();
  const ex = f.olhoX * esc, ey = f.olhoY * esc;
  const olho = { x: virado ? r.right - ex : r.left + ex, y: r.top + ey };
  const el = document.createElement("div");
  el.className = "feixe spr";
  aplicar(el, "feixe", esc, { vezes: 1 });
  el.style.left = `${olho.x - f.origX * esc}px`;
  el.style.top = `${olho.y - f.origY * esc}px`;
  el.style.transformOrigin = `${f.origX * esc}px ${f.origY * esc}px`;
  el.style.transform = angulo === null ? (virado ? "scaleX(-1)" : "") : `rotate(${angulo - ANG_FEIXE}rad)`;
  document.body.append(el);
  setTimeout(() => el.remove(), duracao("feixe") + 60);
  return olho;
}

export const escalaHero = () => (innerWidth >= 900 ? 4 : innerWidth >= 600 ? 3 : 2);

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

// Som: só depois do primeiro toque, volume baixo, e o "Acalma, Neco" corta.
let liberado = false;
let mudo = false;
const liberar = () => { liberado = true; };
addEventListener("pointerdown", liberar, { once: true });
addEventListener("keydown", liberar, { once: true });
export const setMudo = (v) => { mudo = v; };
export function som(nome) {
  if (!liberado || mudo) return;
  const a = new Audio(`assets/neco/sons/${nome}.mp3`);
  a.volume = 0.35;
  a.play().catch(() => {});
}
