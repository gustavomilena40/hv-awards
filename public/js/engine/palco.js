// A tela como palco: camada de efeitos por cima de tudo e medidas.

export const celular = () => innerWidth < 700;

// Camada fixa por cima de tudo, que nunca bloqueia clique (.camada no CSS).
export function camada() {
  let c = document.querySelector(".camada");
  if (!c) { c = document.createElement("div"); c.className = "camada"; document.body.append(c); }
  return c;
}

// Elementos visíveis na tela (fora da barra fixa de baixo).
export const naTela = (sel) => [...document.querySelectorAll(sel)].filter((c) => {
  const b = c.getBoundingClientRect();
  return b.top < innerHeight - 70 && b.bottom > 0;
});
