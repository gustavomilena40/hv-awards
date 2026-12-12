// Filtro dos cards pelo nome, ignorando acento e caixa. Esc limpa.

export const normalizar = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// input: o campo; cards: os botões (com data-nome); vazio: o aviso "Ninguém com esse nome".
export function ligarBusca(input, cards, vazio, limpar) {
  const filtrar = () => {
    const q = normalizar(input.value);
    let achou = 0;
    for (const c of cards) {
      const ok = !q || normalizar(c.dataset.nome).includes(q);
      c.hidden = !ok;
      if (c.parentElement?.classList.contains("cv-wrap")) c.parentElement.hidden = !ok;
      if (ok) achou++;
    }
    vazio.hidden = achou > 0;
    limpar.hidden = !input.value;
  };
  const zerar = () => { input.value = ""; filtrar(); };
  input.addEventListener("input", filtrar);
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); zerar(); } });
  limpar.addEventListener("click", () => { zerar(); input.focus(); });
  filtrar();
  return { zerar, filtrar };
}
