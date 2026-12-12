// Vingança da Neco: quem cutuca demais leva um exército de Necos.
// A fúria acumula a cada vingança (até 5), fica salva no navegador e baixa 1 nível a cada 20 min.
//   1ª vez: 5 cliques · chefe gigante atirando laser + exército
//   2ª: 4 cliques · mais rápido, desculpa 3× e o botão foge
//   3ª+: 3 cliques · tudo no máximo, tela tremendo, desculpa 6–9×

import { aplicar, som, disparaFeixe } from "./neco.js";
import { pausar } from "./travessuras.js";

const JANELA = 5000;
const DURACAO_MAX = 90000;
const DECAI_MS = 20 * 60 * 1000;
const MAX_FURIA = 5;

const NOMES = ["A CHEFE CHEGOU", "ELA TÁ MUITO BRAVA", "MODO NECO CAOS", "FIM DO MUNDO, NYA", "NECOPOCALIPSE"];
const AVISOS = [
  ["Ei! Para de me cutucar!", "Mais UMA e eu chamo a chefe, nya…"],
  ["De novo?! Você não aprende, nya?", "Já tô discando."],
  ["Você escolheu isso."],
  ["NYA."],
];

let cliques = [];
let ativa = false;

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const entre = (a, b) => a + Math.random() * (b - a);
const sorteio = (l) => l[Math.floor(Math.random() * l.length)];
const celular = () => innerWidth < 700;

// Fúria salva no navegador, baixando com o tempo.
export function furia() {
  const n = +localStorage.getItem("hv-furia") || 0;
  const t = +localStorage.getItem("hv-furia-t") || 0;
  const baixou = Math.floor((Date.now() - t) / DECAI_MS);
  return Math.max(0, n - baixou);
}
function subirFuria() {
  const n = Math.min(MAX_FURIA, furia() + 1);
  localStorage.setItem("hv-furia", n);
  localStorage.setItem("hv-furia-t", Date.now());
  mostrarFuria();
}
function baixarFuria() {
  localStorage.setItem("hv-furia", Math.max(0, furia() - 1));
  localStorage.setItem("hv-furia-t", Date.now());
  mostrarFuria();
}
let ctxGlobal = null;
export function mostrarFuria() {
  const n = furia();
  for (let i = 1; i <= MAX_FURIA; i++) document.body.classList.toggle(`furia-${i}`, n === i);
  document.body.classList.toggle("brava", n > 0);
  const neco = ctxGlobal?.neco;
  if (neco) {
    const pose = n > 0 ? "brava" : "idle";
    if (neco.repouso !== pose) { neco.repouso = pose; neco.parada(); }
  }
}

// Liga a fúria na página: pose, e caranguejos no tapete enquanto ela estiver brava.
export function ligar(ctx) {
  ctxGlobal = ctx;
  mostrarFuria();
  setInterval(mostrarFuria, 60000);
  const laco = () => {
    if (furia() > 0 && !ativa && !apazig && !document.hidden && document.getElementById("modal").hidden) oferenda();
    setTimeout(laco, entre(25000, 45000));
  };
  setTimeout(laco, entre(8000, 15000));
}

// ---------- depois do ataque: a Neco quer comida ----------
// Caranguejos, ração e Necos ladras aparecem pela página. Cada comida entregue baixa a raiva.
// Ladra que escapa com o caranguejo deixa ela mais brava. Raiva zerada = fúria baixa 1 nível.
let apazig = null;
function pararApaziguar() { apazig?.(); apazig = null; }

function apaziguar(ctx) {
  pararApaziguar();
  const neco = ctx.neco;
  const MAX = 60 + 20 * furia();
  let raiva = MAX;
  pausar("apaziguar");
  const camada = document.createElement("div");
  camada.className = "camada-comida";
  const hud = document.createElement("div");
  hud.className = "raiva-hud";
  hud.innerHTML = `<strong>😾 Raiva da Neco</strong><div class="raiva"><span></span></div><small>Pega caranguejo e ração pra ela!</small>`;
  document.body.append(camada, hud);
  const barra = hud.querySelector(".raiva span");
  const atualiza = () => { barra.style.width = `${(raiva / MAX) * 100}%`; };
  neco.falarJa(sorteio(["Agora eu quero COMIDA. Muita comida.", "Hmpf. Me traz caranguejo e a gente conversa.", "Tô com fome E brava. Resolve."]), 4000);
  const esc = celular() ? 1.5 : 2;

  function entregar(el, tipo) {
    const r = el.getBoundingClientRect();
    el.remove();
    const n = neco.spr.getBoundingClientRect();
    const voa = document.createElement("div");
    voa.className = "voa-comida";
    voa.style.left = `${r.left}px`;
    voa.style.top = `${r.top}px`;
    const s = document.createElement("div");
    s.className = "spr";
    aplicar(s, tipo, tipo === "lata" ? 3 : esc);
    voa.append(s);
    document.body.append(voa);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      voa.style.translate = `${n.left + n.width / 2 - r.left}px ${n.top + n.height / 2 - r.top}px`;
      voa.style.scale = ".4";
    }));
    setTimeout(() => {
      voa.remove();
      raiva = Math.max(0, raiva - (tipo === "lata" ? 10 : 25));
      atualiza();
      neco.tocarPor("comer", 1500);
      som("orelhas");
      neco.falarJa(raiva === 0 ? "Nyaaa~" : tipo === "lata" ? sorteio(["Ração? …nyam.", "Só isso?", "Mais!"]) : sorteio(["CARANGUEJO! Nyam!", "Isso, nya!", "Mais um!"]), 1500);
      if (raiva === 0) terminar(true);
    }, 520);
  }

  function item(tipo, cls, x, y) {
    const el = document.createElement("div");
    el.className = `comida ${cls}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const s = document.createElement("div");
    s.className = "spr";
    aplicar(s, tipo, tipo === "lata" ? (celular() ? 3 : 4) : esc * 1.1);
    el.append(s);
    el.addEventListener("pointerdown", (e) => { e.stopPropagation(); entregar(el, tipo); });
    camada.append(el);
    setTimeout(() => el.remove(), 9000);
    return el;
  }

  function ladra() {
    const el = document.createElement("div");
    el.className = "ladra";
    el.style.top = `${entre(innerHeight * 0.3, innerHeight * 0.75)}px`;
    if (Math.random() < 0.5) el.classList.add("pra-esquerda");
    el.innerHTML = `<div class="spr carga"></div><div class="spr corpo"></div>`;
    aplicar(el.querySelector(".carga"), "caranguejo", esc * 0.9);
    aplicar(el.querySelector(".corpo"), "ladra", esc);
    let hp = 3;
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (hp <= 0) return;
      hp--;
      el.classList.remove("apanhou");
      void el.offsetWidth;
      el.classList.add("apanhou");
      som("clique");
      if (hp > 0) return;
      const r = el.getBoundingClientRect();
      el.remove();
      item("caranguejo", "parado", r.left, r.top + r.height / 3);
    });
    camada.append(el);
    setTimeout(() => {
      if (hp > 0 && el.isConnected) {
        raiva = Math.min(MAX, raiva + 8);
        atualiza();
        neco.falarJa("A LADRA LEVOU MEU CARANGUEJO! Grrr…", 2200);
      }
      el.remove();
    }, 7000);
  }

  function nasce() {
    if (document.hidden || !document.getElementById("modal").hidden) return;
    const t = Math.random();
    if (t < 0.35) item("lata", "caindo", entre(20, innerWidth - 60), -40);
    else if (t < 0.65) {
      const c = item("caranguejo", "de-lado", 0, entre(innerHeight * 0.35, innerHeight * 0.85));
      if (Math.random() < 0.5) c.classList.add("pra-esquerda");
    } else ladra();
  }
  const ritmo = setInterval(nasce, celular() ? 2600 : 2200);
  setTimeout(nasce, 600);
  const limite = setTimeout(() => terminar(false), 180000);

  function limpar() {
    clearInterval(ritmo);
    clearTimeout(limite);
    camada.remove();
    hud.remove();
    pausar("apaziguar", false);
  }
  function terminar(ok) {
    limpar();
    apazig = null;
    if (ok) {
      baixarFuria();
      neco.tocarPor("comer", 2200);
      neco.falarJa(furia() > 0 ? "Barriga cheia… tô menos brava. Só um pouco." : "Nyaaa~ Barriga cheia. Tá perdoado, nya!", 4000);
    } else {
      neco.falarJa("Cansei de esperar comida. Continuo brava, hmpf.", 3500);
    }
  }
  apazig = limpar;
}

// Um caranguejo atravessa o tapete. Quem pega dá pra Neco e ela acalma 1 nível.
function oferenda() {
  const tapete = document.querySelector(".tapete");
  const neco = ctxGlobal.neco;
  const el = document.createElement("button");
  el.className = "oferta";
  el.setAttribute("aria-label", "Pegar o caranguejo e dar pra Neco");
  const spr = document.createElement("div");
  spr.className = "spr";
  aplicar(spr, "caranguejo", celular() ? 1.5 : 2);
  el.append(spr);
  tapete.append(el);
  neco.falarJa(sorteio(["Ei… aquilo é um caranguejo?", "CARANGUEJO! Pega pra mim!", "Hmpf… se alguém me desse um caranguejo…"]), 3000);
  const sai = setTimeout(() => el.remove(), 9000);
  el.addEventListener("click", () => {
    clearTimeout(sai);
    el.remove();
    som("orelhas");
    baixarFuria();
    neco.tocarPor("comer", 2200);
    neco.falarJa(furia() > 0 ? "Nyam… tô um pouco menos brava." : "Nyaaa~ Tá perdoado, nya!", 3000);
  });
}

// Chamado a cada clique na Neco. Devolve true se a vingança assumiu.
export function cutucada(ctx) {
  if (ativa) return true;
  const f = furia();
  const limite = Math.max(3, 5 - f);
  const agora = Date.now();
  cliques = cliques.filter((t) => agora - t < JANELA);
  cliques.push(agora);
  const n = cliques.length;
  if (n >= limite) {
    cliques = [];
    vinganca(ctx);
    return true;
  }
  const avisos = AVISOS[Math.min(f, AVISOS.length - 1)];
  // os avisos ocupam os últimos cliques antes do limite
  const i = n - (limite - avisos.length);
  if (i >= 0 && i < avisos.length) ctx.neco.falarJa(avisos[i], 2400);
  return false;
}

async function vinganca(ctx) {
  pararApaziguar();
  ativa = true;
  const f = furia();           // nível desta vingança
  const extra = Math.min(f + 1, 4);   // a primeira já vem forte
  const META = 30 + 10 * extra;
  const MAX_TELA = 26 + 6 * extra;
  const DANO = 2 + extra * 0.5;
  const VEL = 1 + 0.25 * extra;
  const RITMO = (celular() ? 650 : 480) * Math.pow(0.85, extra);
  const DESCULPAS = Math.min(9, f >= 1 ? 3 * f : 1);

  pausar("vinganca");
  document.body.classList.add("cercado");

  // 1. ela pega o celular
  ctx.neco.tocar("phone");
  ctx.neco.falarJa(sorteio([
    ["Alô, chefe? Tem um engraçadinho aqui."],
    ["Alô, chefe? É aquele de novo."],
    ["Alô? Liberou geral. Sem piedade."],
    ["…"],
    ["NYAAAAAAA!"],
  ][Math.min(f, 4)]), 2600);
  som("jornal");
  await espera(1500);
  ctx.neco.tocar("phone");
  await espera(1100);

  // 2. o cerco
  const cerco = document.createElement("div");
  cerco.className = `cerco furia-cerco-${extra}`;
  cerco.innerHTML = `
    <div class="cerco-hud">
      <strong>⚠ ${NOMES[Math.min(f, NOMES.length - 1)]} ⚠</strong>
      <span class="cerco-dica">${f ? `Fúria nível ${f + 1} · ` : ""}Toca nas Necos e na chefe pra se defender!</span>
      <div class="vida"><span></span></div>
      <span class="placar-cerco">0 / ${META} derrotadas</span>
      <div class="fome"><span></span></div>
      <span class="fome-txt">Fome da Neco · dá comida pra ela se acalmar</span>
      <div class="bolsa"><span class="inv">🦀 0 · 🥫 0</span><button class="dar" disabled>🍽 Dar comida</button></div>
    </div>
    <div class="cerco-grito"></div>
    <button class="desculpa" hidden></button>`;
  document.body.append(cerco);
  const barra = cerco.querySelector(".vida span");
  const placar = cerco.querySelector(".placar-cerco");
  const grito = cerco.querySelector(".cerco-grito");
  const desculpa = cerco.querySelector(".desculpa");

  const gritar = (t, ms = 1400) => {
    grito.textContent = t;
    grito.classList.remove("on");
    void grito.offsetWidth;
    grito.classList.add("on");
    setTimeout(() => grito.classList.remove("on"), ms);
  };

  const alvo = { x: innerWidth / 2, y: innerHeight * 0.6 };
  const mover = (e) => { alvo.x = e.clientX; alvo.y = e.clientY; };
  cerco.addEventListener("pointermove", mover);
  cerco.addEventListener("pointerdown", mover);

  // não deixa sair
  const segura = (e) => { e.preventDefault(); e.returnValue = ""; return ""; };
  addEventListener("beforeunload", segura);
  history.pushState({ cerco: true }, "");
  const voltou = () => {
    history.pushState({ cerco: true }, "");
    gritar("VOLTA AQUI, NYA!");
    for (let i = 0; i < 5 + extra * 2; i++) nasce(true);
  };
  addEventListener("popstate", voltou);

  let vida = 100;
  let mortas = 0;
  let fim = null;
  const soldados = new Set();
  const esc = celular() ? 1.5 : 2;
  let ultimoSom = 0;
  const somCurto = (n) => { if (Date.now() - ultimoSom > 350) { ultimoSom = Date.now(); som(n); } };

  function dano(qtd) {
    if (fim) return;
    vida = Math.max(0, vida - qtd);
    barra.style.width = `${vida}%`;
    cerco.classList.remove("dano");
    void cerco.offsetWidth;
    cerco.classList.add("dano");
    if (vida === 0) acabar("ko");
  }

  function nasce(raivosa = false) {
    if (fim || soldados.size >= MAX_TELA) return;
    const el = document.createElement("div");
    el.className = "soldado";
    const spr = document.createElement("div");
    spr.className = "spr";
    el.append(spr);
    aplicar(spr, "walk", esc, { rapido: 2 + extra * 0.3 });
    const lado = Math.floor(Math.random() * 4);
    const s = {
      el, spr,
      x: lado === 0 ? -60 : lado === 1 ? innerWidth + 20 : entre(0, innerWidth),
      y: lado === 2 ? -80 : lado === 3 ? innerHeight + 20 : entre(0, innerHeight),
      vel: entre(70, 130) * VEL * (raivosa ? 1.6 : 1) * (1 + mortas / 40),
      estado: "anda",
      ultimoGolpe: 0,
    };
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (s.estado === "morta" || fim) return;
      s.estado = "morta";
      soldados.delete(s);
      aplicar(spr, "hit", esc, { vezes: 1 });
      el.classList.add("voando");
      el.style.setProperty("--vx", `${entre(-200, 200)}px`);
      setTimeout(() => el.remove(), 700);
      mortas++;
      placar.textContent = `${mortas} / ${META} derrotadas`;
      somCurto("clique");
      if (mortas % 8 === 0) gritar(sorteio(["Burakkyua!", "Ai, nya!", "Chama reforço!", "Ela é forte!"]));
      if (mortas >= META) acabar("vitoria");
    });
    cerco.append(el);
    soldados.add(s);
  }

  // chefe (fúria 2+): Neco gigante que atira laser no alvo; 6 toques derrubam
  let chefe = null;
  {
    const el = document.createElement("div");
    el.className = "chefe";
    el.innerHTML = `<div class="spr"></div><div class="chefe-vida"><span></span></div>`;
    cerco.append(el);
    const spr = el.firstChild;
    const escChefe = celular() ? 4 : 6;
    aplicar(spr, "idle", escChefe);
    chefe = { el, spr, vida: 6 + extra, max: 6 + extra, escChefe, ultimo: performance.now() + 1500 };
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fim || !chefe || chefe.vida <= 0) return;
      chefe.vida--;
      el.querySelector(".chefe-vida span").style.width = `${(chefe.vida / chefe.max) * 100}%`;
      aplicar(spr, "hit", escChefe, { vezes: 1 });
      setTimeout(() => chefe && aplicar(spr, "idle", escChefe), 250);
      somCurto("clique");
      if (chefe.vida <= 0) {
        gritar("CHEFE CAIU!");
        el.classList.add("chefe-caiu");
        setTimeout(() => el.remove(), 900);
        chefe = null;
      }
    });
  }

  function tiroDoChefe(agora) {
    if (!chefe || agora - chefe.ultimo < Math.max(1600, 3200 - extra * 300)) return;
    chefe.ultimo = agora;
    const c = chefe;
    aplicar(c.spr, "laser", c.escChefe, { vezes: 1 });
    setTimeout(() => {
      if (fim || chefe !== c) return;
      const r = c.spr.getBoundingClientRect();
      const olhoX = r.right - 23 * c.escChefe, olhoY = r.top + 15 * c.escChefe;
      disparaFeixe(c.spr, c.escChefe, { virado: true, angulo: Math.atan2(alvo.y - olhoY, alvo.x - olhoX) });
      somCurto("laser");
      setTimeout(() => dano(5 + extra), 200);
    }, 320);
    setTimeout(() => chefe === c && aplicar(c.spr, "idle", c.escChefe), 1000);
  }

  // comida: latas caem, caranguejos passam de lado, a Neco ladra carrega um caranguejo
  const FOME = 100 + 15 * extra;
  let fome = FOME;
  let crabs = 0, latas = 0;
  const fomeBarra = cerco.querySelector(".fome span");
  const inv = cerco.querySelector(".inv");
  const dar = cerco.querySelector(".dar");
  const bolsa = () => { inv.textContent = `🦀 ${crabs} · 🥫 ${latas}`; dar.disabled = !(crabs || latas); };

  function itemComida(tipo, x, y, cls) {
    const el = document.createElement("div");
    el.className = `comida ${cls}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const spr = document.createElement("div");
    spr.className = "spr";
    aplicar(spr, tipo, tipo === "lata" ? (celular() ? 3 : 4) : esc * 1.1);
    el.append(spr);
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fim || el.classList.contains("coletado")) return;
      el.classList.add("coletado");
      setTimeout(() => el.remove(), 400);
      if (tipo === "lata") latas++; else crabs++;
      bolsa();
      somCurto("clique");
    });
    cerco.append(el);
    setTimeout(() => el.remove(), 9000);
    return el;
  }

  function ladra() {
    const el = document.createElement("div");
    el.className = "ladra";
    const y = entre(innerHeight * 0.35, innerHeight * 0.75);
    el.style.top = `${y}px`;
    const praEsquerda = Math.random() < 0.5;
    if (praEsquerda) el.classList.add("pra-esquerda");
    el.innerHTML = `<div class="spr carga"></div><div class="spr corpo"></div>`;
    aplicar(el.querySelector(".carga"), "caranguejo", esc * 0.9);
    aplicar(el.querySelector(".corpo"), "ladra", esc);
    let hp = 3;
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (fim || hp <= 0) return;
      hp--;
      el.classList.remove("apanhou");
      void el.offsetWidth;
      el.classList.add("apanhou");
      somCurto("clique");
      if (hp > 0) return;
      const r = el.getBoundingClientRect();
      el.remove();
      gritar("LARGOU!", 900);
      itemComida("caranguejo", r.left, r.top + r.height / 3, "parado");
    });
    cerco.append(el);
    setTimeout(() => el.remove(), 8000);
  }

  function nasceComida() {
    if (fim) return;
    const t = Math.random();
    if (t < 0.45) itemComida("lata", entre(20, innerWidth - 60), -40, "caindo");
    else if (t < 0.72) {
      const c = itemComida("caranguejo", 0, entre(innerHeight * 0.45, innerHeight * 0.85), "de-lado");
      if (Math.random() < 0.5) c.classList.add("pra-esquerda");
    } else ladra();
  }

  function comer() {
    if (chefe) {
      aplicar(chefe.spr, "comer", chefe.escChefe);
      chefe.ultimo = performance.now() + 2500;
      setTimeout(() => chefe && aplicar(chefe.spr, "idle", chefe.escChefe), 1800);
    } else {
      const c = document.createElement("div");
      c.className = "comilona";
      const s = document.createElement("div");
      s.className = "spr";
      aplicar(s, "comer", celular() ? 3 : 4);
      c.append(s);
      cerco.append(c);
      setTimeout(() => c.remove(), 1800);
    }
  }

  dar.addEventListener("pointerdown", (e) => e.stopPropagation());
  dar.addEventListener("click", () => {
    if (fim || !(crabs || latas)) return;
    const valor = crabs * 50 + latas * 20;
    const tinhaCaranguejo = crabs > 0;
    crabs = latas = 0;
    bolsa();
    comer();
    som("orelhas");
    fome = Math.max(0, fome - valor);
    vida = Math.min(100, vida + 15);
    barra.style.width = `${vida}%`;
    pausaAte = performance.now() + 1500;   // o exército para pra olhar a comida
    fomeBarra.style.width = `${(fome / FOME) * 100}%`;
    gritar(tinhaCaranguejo ? "NYAM NYAM!" : "nyam.", 1000);
    ctx.neco.falarJa(tinhaCaranguejo ? "CARANGUEJO! Nyaaa~" : "Ração? Sério? …nyam.", 1800);
    if (fome === 0) acabar("alimentada");
  });

  // laço de movimento e ataque
  let pausaAte = 0;
  let antes = performance.now();
  function passo() {
    const agora = performance.now();
    if (fim) return clearInterval(relogio);
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    if (agora < pausaAte) return;
    for (const s of soldados) {
      const w = s.spr.offsetWidth, h = s.spr.offsetHeight;
      const dx = alvo.x - (s.x + w / 2);
      const dy = alvo.y - (s.y + h * 0.6);
      const dist = Math.hypot(dx, dy);
      if (dist > 26) {
        if (s.estado === "ataca") { s.estado = "anda"; aplicar(s.spr, "walk", esc, { rapido: 2 }); }
        s.x += (dx / dist) * s.vel * dt;
        s.y += (dy / dist) * s.vel * dt;
      } else {
        if (s.estado !== "ataca") { s.estado = "ataca"; aplicar(s.spr, "cats", esc); }
        if (agora - s.ultimoGolpe > 1000) {
          s.ultimoGolpe = agora;
          somCurto("laser");
          dano(DANO);
          if (fim) return clearInterval(relogio);
        }
      }
      s.el.style.transform = `translate(${s.x}px, ${s.y}px)`;
      s.spr.style.transform = dx < 0 ? "scaleX(-1)" : "";
    }
    tiroDoChefe(agora);
  }
  const relogio = setInterval(passo, 30);

  gritar(f >= 3 ? "SEM PIEDADE!" : f >= 1 ? "ELA VOLTOU!" : "A CHEFE CHEGOU!");
  som("summer");
  const ritmo = setInterval(() => { nasce(); if (Math.random() < 0.3 + extra * 0.1) nasce(); }, RITMO);
  for (let i = 0; i < 6 + extra * 3; i++) nasce();
  const ritmoComida = setInterval(nasceComida, celular() ? 2200 : 1900);
  setTimeout(nasceComida, 800);
  setTimeout(nasceComida, 1600);

  // desculpa: em fúria 3+ tem que pedir várias vezes, e o botão foge
  let pedidos = 0;
  const textoDesculpa = () => (DESCULPAS > 1 ? `Desculpa, Neco 🙏 (${pedidos}/${DESCULPAS})` : "Desculpa, Neco 🙏");
  desculpa.textContent = textoDesculpa();
  let resolverDesculpa;
  const desculpou = new Promise((r) => (resolverDesculpa = r));
  desculpa.addEventListener("pointerdown", (e) => e.stopPropagation());
  desculpa.addEventListener("click", () => {
    pedidos++;
    if (pedidos < DESCULPAS) {
      desculpa.textContent = textoDesculpa();
      desculpa.style.left = `${entre(20, 80)}%`;
      desculpa.style.bottom = `${entre(4, 55)}%`;
      ctx.neco.falarJa(sorteio(["Não ouvi.", "Mais alto!", "Com sentimento, nya.", "De joelhos.", "Hmm… não."]), 1500);
      gritar(sorteio(["NÃO OUVI!", "DE NOVO!", "MAIS ALTO!"]), 900);
      return;
    }
    resolverDesculpa();
    if (!fim) acabar("desculpa");
  });
  setTimeout(() => { if (!fim) desculpa.hidden = false; }, 9000 + extra * 3000);
  const limite = setTimeout(() => acabar("cansou"), DURACAO_MAX);

  // 3. fim
  let resolver;
  const terminou = new Promise((r) => (resolver = r));
  async function acabar(motivo) {
    if (fim) return;
    fim = motivo;
    clearInterval(ritmo);
    clearInterval(ritmoComida);
    clearTimeout(limite);

    if (motivo === "ko") {
      som("vencedor");
      gritar("K.O.!", 2500);
      cerco.classList.add("nocaute");
      ctx.neco.falarJa("Winning! Agora pede desculpa.", 4000);
      desculpa.hidden = false;
      soldados.forEach((s) => { s.estado = "ataca"; aplicar(s.spr, "cats", esc); });
      await desculpou;
      fim = "desculpa";
    }

    if (fim === "alimentada") baixarFuria(); else subirFuria();
    const frase = {
      alimentada: "Nyaaa~ Barriga cheia. Tá perdoado, nya.",
      vitoria: f >= 1 ? "Isso não acaba aqui, nya." : "Tá bom, tá bom! Você venceu… dessa vez, nya.",
      desculpa: f >= 1 ? "Perdoado. Mas eu não esqueço." : "Hmpf. Tá perdoado… por enquanto.",
      cansou: "Cansei. Mas tô de olho, nya.",
    }[fim] ?? "Hmpf.";
    gritar(fim === "vitoria" ? "VITÓRIA!" : fim === "alimentada" ? "ALIMENTADA!" : "Hmpf…", 2000);
    ctx.neco.falarJa(frase, 4000);
    for (const s of soldados) {
      aplicar(s.spr, "dive", esc, { vezes: 1 });
      s.el.classList.add("sumindo");
    }
    som("teleporte");
    await espera(1200);
    removeEventListener("beforeunload", segura);
    removeEventListener("popstate", voltou);
    if (history.state?.cerco) history.back();
    cerco.remove();
    document.body.classList.remove("cercado");
    pausar("vinganca", false);
    ativa = false;
    if (fim !== "alimentada") setTimeout(() => !ativa && apaziguar(ctx), 2500);
    resolver();
  }
  return terminou;
}

export { vinganca };
