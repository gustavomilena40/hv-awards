// Estado da votação em etapas: categoria atual, escolhas, ir/voltar/pular e o rascunho no storage.
// O rascunho ({categoria: indicado}) é gravado a cada confirmação, pra recarregar a página sem perder nada.
// Escolhas de categorias que não estão mais nas finalistas (ou indicados que sumiram) são descartadas.

import { categoria } from "../../core/config.js";

export function criarEtapas(cats, { opcoesDe, armazem = localStorage, chave = "hv-rascunho-final" }) {
  const escolhas = new Map();
  const valido = (cat, ind) => cats.includes(cat) && opcoesDe(cat).some((m) => m.id === ind);

  function gravar() {
    if (escolhas.size) armazem.setItem(chave, JSON.stringify(Object.fromEntries(escolhas)));
    else armazem.removeItem(chave);
  }
  function preencher(obj) {
    escolhas.clear();
    // na ordem das categorias, pra o painel e o payload ficarem na ordem da votação
    for (const cat of cats) if (obj?.[cat] && valido(cat, obj[cat])) escolhas.set(cat, obj[cat]);
  }
  try { preencher(JSON.parse(armazem.getItem(chave))); } catch { /* rascunho quebrado: começa do zero */ }
  gravar();

  return {
    cats,
    escolhas,
    i: 0,
    get total() { return cats.length; },
    get cat() { return cats[this.i]; },
    titulo: (cat) => categoria(cat)?.titulo ?? cat,
    grupo: (cat) => categoria(cat)?.grupo ?? "",
    opcoes: opcoesDe,
    indicado: (cat, ind) => opcoesDe(cat).find((m) => m.id === ind),
    escolha: (cat) => escolhas.get(cat),
    // Confirma (ind) ou pula (null) a categoria e grava o rascunho.
    escolher(cat, ind) {
      if (ind && valido(cat, ind)) escolhas.set(cat, ind); else escolhas.delete(cat);
      // reordena pela ordem das categorias
      const ordem = cats.filter((c) => escolhas.has(c)).map((c) => [c, escolhas.get(c)]);
      escolhas.clear();
      ordem.forEach(([c, v]) => escolhas.set(c, v));
      gravar();
    },
    preencher(obj) { preencher(obj); gravar(); },
    // Limpa todas as escolhas (e o rascunho) e volta pra 1ª categoria.
    limpar() { escolhas.clear(); this.i = 0; gravar(); },
    // Onde continuar depois de recarregar: logo depois da última categoria escolhida.
    retomar() {
      const ultima = Math.max(-1, ...cats.map((c, i) => (escolhas.has(c) ? i : -1)));
      this.i = Math.min(ultima + 1, cats.length - 1);
      return ultima + 1 >= cats.length;
    },
    payload: () => [...escolhas].map(([categoria, indicado]) => ({ categoria, indicado })),
    paraObjeto: () => Object.fromEntries(escolhas),
    apagarRascunho() { armazem.removeItem(chave); },
    gravar,
  };
}
