// Pausa central por motivo. Travessuras e reações da Neco só rodam com nada pausado.
// Motivos em uso: calma (botão "Acalma, Neco"), modal, envio, revelacao, vinganca, apaziguar, jogo.

const motivos = new Set();
const ouvintes = new Set();

export function pausar(motivo, sim = true) {
  const antes = motivos.size > 0;
  if (sim) motivos.add(motivo); else motivos.delete(motivo);
  if (antes !== motivos.size > 0) ouvintes.forEach((fn) => fn(motivos.size > 0));
}
export const pausadoPor = (motivo) => motivos.has(motivo);
// Pausado por algum motivo ou com a aba escondida.
export const pausado = () => motivos.size > 0 || document.hidden;
// Avisa quando muda entre "algum motivo" e "nenhum". Devolve a função que desliga.
export function aoMudar(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
