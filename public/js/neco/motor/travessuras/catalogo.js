// Travessuras: modo caos. Uma ação a cada 6–14 s (8–16 no celular), às vezes uma leve junto.
// Só roda com nada pausado (core/pausa). O botão "Acalma, Neco" pausa pelo motivo "calma" e muta.

import { pausar, pausado } from "../../../core/pausa.js";
import { setMudo } from "../../../engine/som.js";
import { entre, pesado, chance } from "../../../engine/rng.js";
import { celular } from "../../../engine/palco.js";
import { ACOES, comentarJa, definirNeco, acaoLigada } from "../acoes.js";

let n = null;
let padrao = null;
let calma = false;
let rodando = false;
let modo = "normal";

// "leve": só travessuras leves (não atrapalham escolher um card, ex.: durante a votação final). "normal": todas.
export function setModo(m) { modo = m === "leve" ? "leve" : "normal"; }
const sorteaveis = () => ACOES.filter((a) => a.travessura !== false && (modo === "normal" || a.leve) && acaoLigada(a.id));

// Liga/desliga o modo caos inteiro (sem argumento, só diz se está ligado).
let ligado = true;
export function travessurasLigadas(v) { if (v !== undefined) ligado = !!v; return ligado; }

// Comentário de vez em quando quando a pessoa marca algo.
export function comentar() {
  if (!n || pausado() || !chance(0.3)) return;
  comentarJa(n);
}

async function rodar() {
  if (ligado && !pausado() && !rodando && sorteaveis().length) {
    rodando = true;
    try {
      const principal = pesado(sorteaveis()).rodar(n);
      const leves = sorteaveis().filter((a) => a.leve);
      if (modo === "normal" && leves.length && chance(0.3)) pesado(leves).rodar(n).catch(() => {});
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

// Troca a Neco que apronta (ex.: a apresentadora de cartola durante a votação final). null volta pra do header.
export function usarNeco(outra) { n = outra ?? padrao; definirNeco(n); }

export function iniciar(neco) {
  n = padrao = neco;
  definirNeco(n);
  const botao = document.getElementById("acalma");
  botao.addEventListener("click", () => {
    calma = !calma;
    pausar("calma", calma);
    setMudo(calma);
    botao.textContent = calma ? "Solta a Neco" : "Acalma, Neco";
    botao.setAttribute("aria-pressed", calma);
    document.body.classList.toggle("calma", calma);
  });
  setTimeout(rodar, 4000);
  // Teste manual: abra a página com #travessuras e chame travessuras.chuva() etc. no console.
  if (location.hash === "#travessuras") {
    window.travessuras = Object.fromEntries(ACOES.map((a) => [a.id, (alvo) => a.rodar(n, alvo)]));
  }
}
