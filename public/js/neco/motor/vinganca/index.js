// Vingança da Neco: quem cutuca demais leva um cerco. Depois dele, ela quer comida (apaziguar).
//   fúria 0: 5 cliques · 1: 4 · 2+: 3. Os últimos cliques antes do limite trazem avisos.
// Com fúria, de vez em quando um caranguejo cruza o tapete: dar pra ela baixa 1 nível.

import { aplicar } from "../../../engine/sprite.js";
import { som } from "../../../engine/som.js";
import { entre, sorteio } from "../../../engine/rng.js";
import { celular } from "../../../engine/palco.js";
import { estado } from "./estado.js";
import { furia, baixarFuria, mostrarFuria } from "./furia.js";
import { apaziguar, apaziguando, pararApaziguar } from "./apaziguar.js";
import { cerco } from "./cerco.js";

export { furia, mostrarFuria };

const JANELA = 5000;
const AVISOS = [
  ["Ei! Para de me cutucar!", "Mais UMA e eu chamo a chefe, nya…"],
  ["De novo?! Você não aprende, nya?", "Já tô discando."],
  ["Você escolheu isso."],
  ["NYA."],
];
let cliques = [];

export async function vinganca() {
  const n = estado.neco;
  pararApaziguar();
  estado.ativa = true;
  const fim = await cerco(n);
  estado.ativa = false;
  if (fim !== "alimentada") setTimeout(() => !estado.ativa && apaziguar(n), 2500);
}

// Chamado a cada clique na Neco. Devolve true se a vingança assumiu.
export function cutucada() {
  if (estado.ativa) return true;
  const f = furia();
  const limite = Math.max(3, 5 - f);
  const agora = Date.now();
  cliques = cliques.filter((t) => agora - t < JANELA);
  cliques.push(agora);
  const k = cliques.length;
  if (k >= limite) {
    cliques = [];
    vinganca();
    return true;
  }
  const avisos = AVISOS[Math.min(f, AVISOS.length - 1)];
  // os avisos ocupam os últimos cliques antes do limite
  const i = k - (limite - avisos.length);
  if (i >= 0 && i < avisos.length) estado.neco.falarJa(avisos[i], 2400);
  return false;
}

// Um caranguejo atravessa o tapete. Quem pega dá pra Neco e ela acalma 1 nível.
function oferenda() {
  const tapete = document.querySelector(".tapete");
  const neco = estado.neco;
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

// Liga a fúria na página: pose, e caranguejos no tapete enquanto ela estiver brava.
export function ligar(neco) {
  estado.neco = neco;
  mostrarFuria();
  setInterval(mostrarFuria, 60000);
  const laco = () => {
    if (furia() > 0 && !estado.ativa && !apaziguando() && !document.hidden && document.getElementById("modal").hidden) oferenda();
    setTimeout(laco, entre(25000, 45000));
  };
  setTimeout(laco, entre(8000, 15000));
  if (location.hash === "#vinganca") window.vinganca = vinganca;
}
