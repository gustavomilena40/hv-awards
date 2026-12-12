// Roteiro: uma sequência de cenas assíncronas. Cada cena é async (ctx) => próxima,
// onde próxima é o nome de outra cena, uma função-cena ou null/undefined pra terminar.
//   await rodarRoteiro({ cortina, intro, votacao }, "cortina", ctx)
// ctx.cancelado() permite abortar no meio (ex.: a fase do servidor mudou).

export async function rodarRoteiro(cenas, inicio, ctx = {}) {
  let cancelado = false;
  const c = { ...ctx, cancelado: () => cancelado };
  const controle = { cancelar: () => { cancelado = true; } };
  ctx.controle?.(controle);
  let atual = inicio;
  const visitadas = [];
  while (atual && !cancelado) {
    const cena = typeof atual === "function" ? atual : cenas[atual];
    if (!cena) throw new Error(`Cena desconhecida: ${atual}`);
    visitadas.push(typeof atual === "string" ? atual : cena.name);
    atual = await cena(c);
  }
  return visitadas;
}
