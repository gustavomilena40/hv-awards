export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Envios feitos neste aparelho, por rodada ("pre" | "final"), pra desfazer ou substituir.
export function meusEnvios(rodada) {
  try { return JSON.parse(localStorage.getItem(`hv-envios-${rodada}`)) || []; } catch { return []; }
}
export function guardarEnvios(rodada, lista) {
  if (lista.length) localStorage.setItem(`hv-envios-${rodada}`, JSON.stringify(lista));
  else localStorage.removeItem(`hv-envios-${rodada}`);
}
