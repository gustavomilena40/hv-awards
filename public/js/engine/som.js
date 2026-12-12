// Som: só depois do primeiro toque, volume baixo, e dá pra mutar (botão "Acalma, Neco").

let liberado = false;
let mudo = false;
const liberar = () => { liberado = true; };
addEventListener("pointerdown", liberar, { once: true });
addEventListener("keydown", liberar, { once: true });

export const setMudo = (v) => { mudo = v; };
export const estaMudo = () => mudo;
export function som(nome, volume = 0.35) {
  if (!liberado || mudo) return;
  const a = new Audio(`assets/neco/sons/${nome}.mp3`);
  a.volume = volume;
  a.play().catch(() => {});
}
