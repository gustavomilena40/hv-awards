// A apresentadora comentando a votação: anúncio de cada categoria, voto, pulo e gatilhos da etapa
// (demorou 15 s sem escolher, trocou a seleção 3 vezes, usou a busca). Nunca repete a última fala.

import { sorteio } from "../../engine/rng.js";
import * as F from "./falas.js";

const DEMORA_MS = 15000;
const preencher = (t, { nome = "", categoria = "" } = {}) => t.replaceAll("${nome}", nome).replaceAll("${categoria}", categoria);

export function criarComentarios(neco) {
  let ultima = null;
  function dizer(lista, vars, ms = 3500) {
    const opcoes = lista.filter((t) => t !== ultima);
    const t = sorteio(opcoes.length ? opcoes : lista);
    ultima = t;
    const texto = preencher(t, vars);
    neco.falarJa(texto, ms);
    return texto;
  }
  return {
    dizer,
    anuncio(cat, titulo, i, total) {
      if (total > 1 && i === total - 1) return dizer(F.ULTIMA);
      if (total >= 6 && i === Math.floor(total / 2)) return dizer(F.MEIO);
      return dizer(F.ANUNCIO[cat] ?? F.ANUNCIO_GENERICO, { categoria: titulo }, 4200);
    },
    voto: (ind, nome, categoria) => dizer(F.VOTO[ind] ?? F.VOTO_GENERICO, { nome, categoria }),
    pulou: () => dizer(F.PULOU),
    // Gatilhos de uma etapa. Devolve { selecionou, buscou, parar }.
    etapa() {
      let trocas = 0, buscou = false, demorou = false, timer;
      const relogio = () => {
        clearTimeout(timer);
        if (!demorou) timer = setTimeout(() => { demorou = true; dizer(F.DEMOROU); }, DEMORA_MS);
      };
      relogio();
      return {
        selecionou() { if (++trocas === 3) dizer(F.TROCAS); relogio(); },
        buscou() { if (!buscou) { buscou = true; dizer(F.BUSCA); } relogio(); },
        parar() { clearTimeout(timer); },
      };
    },
  };
}
