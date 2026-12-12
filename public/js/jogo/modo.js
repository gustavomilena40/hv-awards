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

// O #ensaio é pra revisar a cerimônia: liga o visual mesmo com "reduzir movimento" no aparelho.
export async function visualLigado() {
  if (tokens().has("simples")) return false;
  if (!forcado() && !ehEnsaio() && matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    await carregar();
    return true;
  } catch {
    return false;
  }
}
