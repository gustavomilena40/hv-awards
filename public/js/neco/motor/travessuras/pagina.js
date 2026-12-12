// Travessuras que bagunçam a página: botão roubado, embaralhar, virar, pichar, terremoto, pisca.

import { som } from "../../../engine/som.js";
import { espera, sorteio, entre, embaralhar } from "../../../engine/rng.js";
import { naTela } from "../../../engine/palco.js";
import { fala } from "./neco.js";

const NOMES_FALSOS = [
  "Membro mais Neco-Arc (de novo)", "Quem comeu meu peixe", "Neco-Arc ganha tudo",
  "Maior gato do ano", "Burakkyua", "Categoria roubada pela Neco", "Summer Jumbo 2026",
];

export async function roubaBotao(n) {
  const b = document.querySelector(".barra .principal");
  if (!b) return fala(n);
  n.falarJa("Esse botão agora é meu, nya!", 2500);
  for (let i = 0; i < 4; i++) {
    b.style.transform = `translate(${entre(-60, 10)}px, ${entre(-22, -4)}px) rotate(${entre(-14, 14)}deg)`;
    await espera(450);
  }
  b.style.visibility = "hidden";
  await espera(900);
  b.style.transform = "";
  b.style.visibility = "";
}

export async function terremoto(n) {
  document.body.classList.add("terremoto");
  n.tocar("cats");
  n.falarJa("TERREMOTO, NYA!", 2000);
  som("clique");
  await espera(900);
  document.body.classList.remove("terremoto");
}

export async function embaralha(n) {
  const g = sorteio(naTela(".grade, .opcoes"));
  if (!g) return fala(n);
  const filhos = [...g.children];
  filhos.forEach((f) => (f.style.order = Math.floor(Math.random() * 100)));
  n.falarJa("Embaralhei, nya!", 3000);
  await espera(4000);
  filhos.forEach((f) => (f.style.order = ""));
}

// Vira de cabeça pra baixo `alvo` ou até 4 cards na tela.
export async function vira(n, alvo) {
  const alvos = alvo ? [alvo] : embaralhar(naTela(".card, .opcao")).slice(0, 4);
  if (!alvos.length) return fala(n);
  alvos.forEach((a) => a.classList.add("virado"));
  n.falarJa("De cabeça pra baixo é melhor!", 2500);
  await espera(3000);
  alvos.forEach((a) => a.classList.remove("virado"));
}

// Picha o nome de `alvo` (card/opção) ou de até 3 na tela.
export async function renomeia(n, alvo) {
  const alvos = alvo ? [alvo.querySelector(".tit, span")].filter(Boolean)
    : embaralhar(naTela(".card .tit, .opcao span")).slice(0, 3);
  if (!alvos.length) return fala(n);
  const originais = alvos.map((a) => a.textContent);
  alvos.forEach((a) => {
    a.textContent = a.closest(".opcao") ? "Neco-Arc" : sorteio(NOMES_FALSOS);
    a.classList.add("pichado");
  });
  n.falarJa("Corrigi pra vocês, nya!", 3000);
  await espera(3500);
  alvos.forEach((a, i) => { a.textContent = originais[i]; a.classList.remove("pichado"); });
}

export async function pisca(n) {
  for (let i = 0; i < 3; i++) {
    document.body.classList.add("pisca");
    await espera(120);
    document.body.classList.remove("pisca");
    await espera(120);
  }
  n.falarJa("Nya! Viu isso?", 2000);
}
