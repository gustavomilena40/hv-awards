// Diálogo de narrador: escreve o texto letra por letra num elemento e espera avançar.
//   await falar(balao, ["Bem-vindo ao HV Awards!", { texto: "Nya.", anim: "cats", som: "inutil" }], opts)
// Cada fala pode ser string ou { texto, anim?, som?, ms? }. Antes de cada fala chama opts.aoFalar(fala)
// (ex.: trocar a pose da Neco). Clique/toque/tecla no `avancar` completa a fala; outro clique passa pra próxima.
// Sem clicarPraAvancar, passa sozinho depois de `ms` (padrão: 1200 + 40 por letra).

import { espera } from "./rng.js";

export async function falar(el, falas, {
  digitando = true, cps = 40, clicarPraAvancar = true, avancar = document, aoFalar = null,
} = {}) {
  for (const f of [].concat(falas)) {
    const fala = typeof f === "string" ? { texto: f } : f;
    aoFalar?.(fala);
    await escrever(el, fala.texto, { digitando, cps, avancar });
    if (clicarPraAvancar) await toque(avancar);
    else await espera(fala.ms ?? 1200 + 40 * fala.texto.length);
  }
}

function toque(alvo) {
  return new Promise((r) => {
    const ok = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "ArrowRight"].includes(e.key)) return;
      alvo.removeEventListener("pointerdown", ok);
      alvo.removeEventListener("keydown", ok);
      r();
    };
    alvo.addEventListener("pointerdown", ok);
    alvo.addEventListener("keydown", ok);
  });
}

async function escrever(el, texto, { digitando, cps, avancar }) {
  if (!digitando) { el.textContent = texto; return; }
  let pular = false;
  const pula = () => { pular = true; };
  avancar.addEventListener("pointerdown", pula, { once: true });
  for (let i = 1; i <= texto.length && !pular; i++) {
    el.textContent = texto.slice(0, i);
    await espera(1000 / cps);
  }
  avancar.removeEventListener("pointerdown", pula);
  el.textContent = texto;
  // deixa o mesmo toque que completou a fala não contar como "avançar"
  if (pular) await espera(50);
}
