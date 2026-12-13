// Travessuras: modo caos. A cada poucos segundos uma ação (laser, horda…) ou uma cena "fundo" do motor
// (fogaréu, boom, gato gigante…) num elemento visível. Às vezes uma ação leve junto.
// Só roda com nada pausado (core/pausa). O botão "Acalma, Neco" pausa pelo motivo "calma" e muta.

import { pausar, pausado } from "../../../core/pausa.js";
import { setMudo } from "../../../engine/som.js";
import { entre, pesado, chance, sorteio } from "../../../engine/rng.js";
import { celular, naTela } from "../../../engine/palco.js";
import { ACOES, comentarJa, definirNeco, acaoLigada, motorDoSite } from "../acoes.js";

let n = null;
let padrao = null;
let calma = false;
let rodando = false;

// Os modos (dá pra mexer nos números daqui de fora: CAOS.caos.cenas = 1).
//   intervalo / celular: segundos entre um sorteio e o próximo · extra: chance de uma ação leve junto
//   cenas: chance de o sorteio ser uma cena "fundo" do motor em vez de uma ação · maxMs: cenas mais longas ficam de fora
//   soLeves: só as ações leves (não atrapalham escolher um card)
export const CAOS = {
  // o padrão do site: bem agitado
  caos: { intervalo: [3, 7], celular: [5, 9], extra: 0.5, cenas: 0.5, maxMs: Infinity, soLeves: false },
  // o de antes
  normal: { intervalo: [6, 14], celular: [8, 16], extra: 0.3, cenas: 0.25, maxMs: Infinity, soLeves: false },
  // durante a votação final: só o que não atrapalha, e cenas curtas
  leve: { intervalo: [5, 10], celular: [5, 10], extra: 0, cenas: 0.5, maxMs: 3000, soLeves: true },
  // onde a Neco apronta nas cenas de fundo
  alvos: ".opcao, .card, h2, header",
  // espera antes do 1º sorteio (ms)
  inicio: 4000,
};
let modo = "caos";

// "caos" (padrão), "normal" ou "leve". Qualquer outro nome volta pro caos.
export function setModo(m) { modo = m in CAOS && CAOS[m].intervalo ? m : "caos"; }
const cfg = () => CAOS[modo];
const sorteaveis = () => ACOES.filter((a) => a.travessura !== false && (!cfg().soLeves || a.leve) && acaoLigada(a.id));

// Liga/desliga o modo caos inteiro (sem argumento, só diz se está ligado).
let ligado = true;
export function travessurasLigadas(v) { if (v !== undefined) ligado = !!v; return ligado; }

// Comentário de vez em quando quando a pessoa marca algo.
export function comentar() {
  if (!n || pausado() || !chance(0.3)) return;
  comentarJa(n);
}

// Uma cena "fundo" do motor num elemento visível (ou num lugar qualquer). Não começa se já tem cena rodando.
async function cenaDeFundo() {
  const m = await motorDoSite();
  if (m.ocupado() || pausado()) return false;
  const alvo = sorteio(naTela(CAOS.alvos)) ?? null;
  const r = m.sortear(alvo, { tags: ["fundo"], maxMs: cfg().maxMs });
  if (!r) return false;
  await r.fim;
  return true;
}

async function rodar() {
  if (ligado && !pausado() && !rodando) {
    rodando = true;
    try {
      const c = cfg();
      if ((await motorDoSite()).ocupado()) throw null; // já tem cena (uma reação a voto, por ex.): fica pra próxima
      const fez = chance(c.cenas) && await cenaDeFundo();
      if (!fez && sorteaveis().length && !pausado()) {
        const principal = pesado(sorteaveis()).rodar(n);
        const leves = sorteaveis().filter((a) => a.leve);
        if (!c.soLeves && leves.length && chance(c.extra)) pesado(leves).rodar(n).catch(() => {});
        await principal;
      }
    } catch (e) { if (e) console.warn(e); }
    rodando = false;
  }
  proxima();
}
function proxima() {
  const [a, b] = celular() ? cfg().celular : cfg().intervalo;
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
  setTimeout(rodar, CAOS.inicio);
  // Teste manual: abra a página com #travessuras e chame travessuras.chuva() etc. no console.
  if (location.hash === "#travessuras") {
    window.travessuras = Object.fromEntries(ACOES.map((a) => [a.id, (alvo) => a.rodar(n, alvo)]));
  }
}
