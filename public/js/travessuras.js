// Travessuras da Neco: modo caos. Uma a cada 6–14 s, às vezes duas juntas.

import { aplicar, duracao, escalaHero, som, setMudo, disparaFeixe } from "./neco.js";

const pausas = new Set();
let calma = false;
let rodando = false;
let ctx;

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];
const entre = (a, b) => a + Math.random() * (b - a);
const celular = () => innerWidth < 700;
const naTela = (sel) => [...document.querySelectorAll(sel)].filter((c) => {
  const b = c.getBoundingClientRect();
  return b.top < innerHeight - 70 && b.bottom > 0;
});

export function pausar(motivo, sim = true) {
  if (sim) pausas.add(motivo); else pausas.delete(motivo);
}
const livre = () => !calma && pausas.size === 0 && !document.hidden;

const FALAS = [
  ["Hmm, inútil, inútil!", "inutil"],
  ["Não quero jornal!", "jornal"],
  ["Você também vai ganhar orelhas de gato!", "orelhas"],
  ["Summer Jumbo!?", "summer"],
];
const LIGACOES = [
  "A Neco ligou pro Holandês. Ele não atendeu.",
  "A Neco pediu uma pizza no seu nome.",
  "A Neco tá na linha com o Summer Jumbo.",
  "A Neco mandou áudio de 7 minutos no grupo.",
  "A Neco ligou pra sua mãe. Ela atendeu.",
  "A Neco votou 400 vezes. Ninguém impediu.",
];
const NOMES_FALSOS = [
  "Membro mais Neco-Arc (de novo)", "Quem comeu meu peixe", "Neco-Arc ganha tudo",
  "Maior gato do ano", "Burakkyua", "Categoria roubada pela Neco", "Summer Jumbo 2026",
];
const COMENTARIOS = [
  "Boa escolha, nya!", "Sério isso?", "Essa é minha!", "Hmm, inútil!", "Nyaaa~",
  "Anotado no caderninho.", "Vou contar pro Holandês!", "Polêmico, nya…",
];

// Camada fixa por cima de tudo, que nunca bloqueia clique.
function camada() {
  let c = document.querySelector(".camada");
  if (!c) { c = document.createElement("div"); c.className = "camada"; document.body.append(c); }
  return c;
}
function mini(anim, esc, opts) {
  const s = document.createElement("div");
  s.className = "spr";
  aplicar(s, anim, esc, opts);
  return s;
}

// ---------- travessuras ----------

async function roubaBotao() {
  const b = document.querySelector(".barra .principal");
  if (!b) return fala();
  ctx.neco.falarJa("Esse botão agora é meu, nya!", 2500);
  for (let i = 0; i < 4; i++) {
    b.style.transform = `translate(${entre(-60, 10)}px, ${entre(-22, -4)}px) rotate(${entre(-14, 14)}deg)`;
    await espera(450);
  }
  b.style.visibility = "hidden";
  await espera(900);
  b.style.transform = "";
  b.style.visibility = "";
}

async function laser() {
  const n = ctx.neco;
  if (!n.spr.getBoundingClientRect().width || n.caixa.classList.contains("sumida")) return chuva();
  som("laser");
  n.falarJa("Bíííim!", 2500);
  for (let tiro = 0; tiro < 2; tiro++) {
    n.tocar("laser");
    await espera(320);
    disparaFeixe(n.spr, escalaHero(), { virado: true });
    const alvo = sorteio(naTela(".card, .opcao, .cat-voto"));
    if (alvo) {
      setTimeout(() => {
        alvo.classList.add("tremendo", "queimado");
        setTimeout(() => alvo.classList.remove("tremendo"), 600);
        setTimeout(() => alvo.classList.remove("queimado"), 2500);
      }, 150);
    }
    await espera(900);
  }
}

async function telefone() {
  const t = document.getElementById("toast");
  t.querySelector("span").textContent = sorteio(LIGACOES);
  aplicar(t.querySelector(".spr"), "phone", 1.5);
  t.classList.add("visivel");
  await espera(5000);
  t.classList.remove("visivel");
}

async function horda() {
  const area = document.querySelector(".filhotes");
  const tapete = document.querySelector(".tapete");
  const n = Math.round(entre(5, 9));
  for (let i = 0; i < n; i++) {
    for (const lugar of [area, tapete]) {
      const f = document.createElement("div");
      f.className = "filhote";
      f.style.animationDelay = `${i * 0.3 + entre(0, .2)}s`;
      f.style.animationDuration = `${entre(3, 5)}s`;
      f.style.bottom = `${entre(0, 30)}px`;
      f.append(mini(sorteio(["walk", "walk", "cats"]), celular() ? 1 : 1.5, { rapido: 2 }));
      lugar.append(f);
      setTimeout(() => f.remove(), 9000);
    }
  }
  ctx.neco.falarJa("Minhas filhas, nya!", 2500);
  await espera(4000);
}

async function teleporte() {
  const n = ctx.neco;
  const tp = document.getElementById("neco-tp");
  const tpSpr = tp.querySelector(".spr");
  const total = duracao("dive");
  const meio = total * 0.45;
  const esc = escalaHero();
  som("teleporte");
  n.tocar("dive");
  await espera(meio);
  n.caixa.classList.add("sumida");
  const cantos = [
    { left: "12px", top: "12px" }, { right: "12px", top: "12px" },
    { left: "12px", bottom: "160px" }, { right: "12px", bottom: "160px" },
    { left: "40%", top: "35%" },
  ];
  for (let pulo = 0; pulo < 3; pulo++) {
    tp.style.cssText = "";
    Object.assign(tp.style, sorteio(cantos));
    tp.querySelector(".balao").textContent = sorteio(["Boa noiteee!", "Achou?", "Aqui, nya!", "Buuu!"]);
    tp.hidden = false;
    aplicar(tpSpr, "dive", esc, { vezes: 1, desde: meio });
    await espera(total - meio);
    aplicar(tpSpr, "idle", esc);
    await espera(1400);
    aplicar(tpSpr, "dive", esc, { vezes: 1 });
    await espera(meio);
    tp.hidden = true;
  }
  n.caixa.classList.remove("sumida");
  n.tocar("dive", { desde: meio });
  await espera(total - meio);
}

async function fala() {
  const [texto, nome] = sorteio(FALAS);
  ctx.neco.falarJa(texto, 3000);
  ctx.neco.tocar(sorteio(["hit", "cats", "phone"]));
  som(nome);
  await espera(3000);
}

async function chuva() {
  const c = camada();
  ctx.neco.falarJa("Chuva de Neco, nya!", 3000);
  som("orelhas");
  for (let i = 0; i < (celular() ? 12 : 22); i++) {
    const w = document.createElement("div");
    w.className = "cai";
    w.style.left = `${entre(-5, 95)}%`;
    w.style.setProperty("--d", `${entre(1.8, 3.6)}s`);
    w.style.setProperty("--r", `${entre(-720, 720)}deg`);
    w.style.animationDelay = `${entre(0, 1.5)}s`;
    w.append(mini(sorteio(["hit", "idle", "dive", "cats"]), entre(1, 2.5)));
    c.append(w);
    setTimeout(() => w.remove(), 6000);
  }
  await espera(5000);
}

async function gigante() {
  const g = document.createElement("div");
  g.className = "gigante";
  const esc = celular() ? 6 : 10;
  g.append(mini("idle", esc));
  camada().append(g);
  som("summer");
  await espera(50);
  g.classList.add("sobe");
  ctx.neco.falarJa("NYA.", 2500);
  await espera(2200);
  aplicar(g.firstChild, "laser", esc, { vezes: 1 });
  document.body.classList.add("pisca");
  await espera(300);
  document.body.classList.remove("pisca");
  await espera(700);
  g.classList.remove("sobe");
  await espera(900);
  g.remove();
}

async function terremoto() {
  document.body.classList.add("terremoto");
  ctx.neco.tocar("cats");
  ctx.neco.falarJa("TERREMOTO, NYA!", 2000);
  som("clique");
  await espera(900);
  document.body.classList.remove("terremoto");
}

async function embaralha() {
  const grades = naTela(".grade, .opcoes");
  const g = sorteio(grades);
  if (!g) return fala();
  const filhos = [...g.children];
  filhos.forEach((f) => (f.style.order = Math.floor(Math.random() * 100)));
  ctx.neco.falarJa("Embaralhei, nya!", 3000);
  await espera(4000);
  filhos.forEach((f) => (f.style.order = ""));
}

async function vira() {
  const alvos = naTela(".card, .opcao").sort(() => Math.random() - .5).slice(0, 4);
  if (!alvos.length) return fala();
  alvos.forEach((a) => a.classList.add("virado"));
  ctx.neco.falarJa("De cabeça pra baixo é melhor!", 2500);
  await espera(3000);
  alvos.forEach((a) => a.classList.remove("virado"));
}

async function renomeia() {
  const alvos = naTela(".card .tit, .opcao span").sort(() => Math.random() - .5).slice(0, 3);
  if (!alvos.length) return fala();
  const originais = alvos.map((a) => a.textContent);
  alvos.forEach((a) => {
    a.textContent = a.closest(".opcao") ? "Neco-Arc" : sorteio(NOMES_FALSOS);
    a.classList.add("pichado");
  });
  ctx.neco.falarJa("Corrigi pra vocês, nya!", 3000);
  await espera(3500);
  alvos.forEach((a, i) => { a.textContent = originais[i]; a.classList.remove("pichado"); });
}

async function persegue() {
  if (matchMedia("(hover: none)").matches) return chuva();
  const p = document.createElement("div");
  p.className = "perseguidora";
  const spr = mini("walk", 2, { rapido: 1.5 });
  p.append(spr);
  camada().append(p);
  let x = innerWidth / 2, y = innerHeight / 2;
  const mover = (e) => { x = e.clientX; y = e.clientY; };
  addEventListener("pointermove", mover);
  ctx.neco.falarJa("Vou te pegar, nya!", 3000);
  const fim = Date.now() + 6000;
  let px = -60, py = innerHeight - 100;
  while (Date.now() < fim) {
    px += (x - 30 - px) * 0.25;
    py += (y - 40 - py) * 0.25;
    spr.style.transform = x - 30 < px ? "scaleX(-1)" : "";
    p.style.transform = `translate(${px}px, ${py}px)`;
    await espera(60);
  }
  removeEventListener("pointermove", mover);
  p.remove();
}

async function pisca() {
  for (let i = 0; i < 3; i++) {
    document.body.classList.add("pisca");
    await espera(120);
    document.body.classList.remove("pisca");
    await espera(120);
  }
  ctx.neco.falarJa("Nya! Viu isso?", 2000);
}

const TODAS = [roubaBotao, laser, telefone, horda, teleporte, fala, chuva, gigante,
  terremoto, embaralha, vira, renomeia, persegue, pisca];
const LEVES = [fala, terremoto, pisca, vira, telefone, renomeia];

// Comentário de vez em quando quando a pessoa marca algo.
export function comentar() {
  if (!livre() || Math.random() > 0.3) return;
  ctx.neco.falarJa(sorteio(COMENTARIOS), 1800);
  if (Math.random() < 0.3) ctx.neco.tocar(sorteio(["hit", "cats"]));
}

async function rodar() {
  if (livre() && !rodando) {
    rodando = true;
    try {
      const principal = sorteio(TODAS)();
      if (Math.random() < 0.3) sorteio(LEVES)().catch(() => {});
      await principal;
    } catch (e) { console.warn(e); }
    rodando = false;
  }
  proxima();
}
function proxima() {
  const [a, b] = celular() ? [8, 16] : [6, 14];
  setTimeout(rodar, entre(a, b) * 1000);
}

export function iniciar(c) {
  ctx = c;
  const botao = document.getElementById("acalma");
  botao.addEventListener("click", () => {
    calma = !calma;
    setMudo(calma);
    botao.textContent = calma ? "Solta a Neco" : "Acalma, Neco";
    botao.setAttribute("aria-pressed", calma);
    document.body.classList.toggle("calma", calma);
  });
  setTimeout(rodar, 4000);
}

// Teste manual: abra a página com #travessuras e chame travessuras.chuva() etc. no console.
if (location.hash === "#travessuras") {
  window.travessuras = Object.fromEntries(TODAS.map((f) => [f.name, f]));
}
