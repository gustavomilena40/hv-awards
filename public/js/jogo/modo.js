// Liga ou não a camada visual da votação final (cortina, Necos passando, reações).
// A lógica e as telas são as mesmas nos dois modos; sem o visual, a abertura vira só texto + "Começar".
//
// Tokens no hash (separados por +): #ensaio, #jogo (força o visual), #simples (força sem visual).
// Ex.: https://hv-awards.pages.dev/#ensaio+simples

import { carregar } from "../engine/sprite.js";

export const tokens = () => new Set(location.hash.slice(1).split(/[+&,]/).filter(Boolean));
export const ehEnsaio = () => tokens().has("ensaio");
// Teste automático: o Edge headless sempre reporta reduced-motion, então o teste força o visual.
export const forcado = () => tokens().has("jogo") || localStorage.getItem("hv-forcar-jogo") === "1";

// A cerimônia é pra todo mundo: o visual fica ligado mesmo com "reduzir movimento" no aparelho
// (o Windows com "efeitos de animação" desligados reporta isso, e muita gente nem sabe; o Gustavo pediu).
// Quem não quiser animação tem o "Pular" na abertura e o "Modo rápido". Sem visual: só #simples ou sem sprites.
export async function visualLigado() {
  if (tokens().has("simples")) return false;
  try {
    await carregar();
    return true;
  } catch {
    return false;
  }
}
