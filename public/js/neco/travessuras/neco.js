// Travessuras em que a própria Neco do header age: laser, teleporte, fala, gigante.
// Cada uma é async (n, alvo?) com n = a Neco do header.

import { aplicar, duracao, escala, criar } from "../../engine/sprite.js";
import { som } from "../../engine/som.js";
import { feixe } from "../../engine/fx.js";
import { espera, sorteio } from "../../engine/rng.js";
import { celular, camada, naTela } from "../../engine/palco.js";
import { chuva } from "./invasao.js";

const FALAS = [
  ["Hmm, inútil, inútil!", "inutil"],
  ["Não quero jornal!", "jornal"],
  ["Você também vai ganhar orelhas de gato!", "orelhas"],
  ["Summer Jumbo!?", "summer"],
];

// Queima um elemento (card, opção): treme e fica chamuscado.
export function queimar(alvo) {
  alvo.classList.add("tremendo", "queimado");
  setTimeout(() => alvo.classList.remove("tremendo"), 600);
  setTimeout(() => alvo.classList.remove("queimado"), 2500);
}

// Dois tiros de laser pelo olho; queima `alvo` ou um card na tela.
export async function laser(n, alvo) {
  if (!n.visivel) return chuva(n);
  som("laser");
  n.falarJa("Bíííim!", 2500);
  for (let tiro = 0; tiro < 2; tiro++) {
    n.tocar("laser");
    await espera(320);
    feixe(n.spr, n.escala ?? escala(), { virado: n.virado ?? true });
    const a = alvo ?? sorteio(naTela(".card, .opcao, .cat-voto"));
    if (a) setTimeout(() => queimar(a), 150);
    await espera(900);
  }
}

export async function teleporte(n) {
  const tp = document.getElementById("neco-tp");
  const tpSpr = tp.querySelector(".spr");
  const total = duracao("dive");
  const meio = total * 0.45;
  const esc = escala();
  som("teleporte");
  n.tocar("dive");
  await espera(meio);
  n.sumida = true;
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
  n.sumida = false;
  n.tocar("dive", { desde: meio });
  await espera(total - meio);
}

export async function fala(n) {
  const [texto, nome] = sorteio(FALAS);
  n.falarJa(texto, 3000);
  n.tocar(sorteio(["hit", "cats", "phone"]));
  som(nome);
  await espera(3000);
}

export async function gigante(n) {
  const g = document.createElement("div");
  g.className = "gigante";
  const esc = celular() ? 6 : 10;
  g.append(criar("idle", esc));
  camada().append(g);
  som("summer");
  await espera(50);
  g.classList.add("sobe");
  n.falarJa("NYA.", 2500);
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
