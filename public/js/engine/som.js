// Som: só depois do primeiro toque, volume baixo, e dá pra mutar (botão "Acalma, Neco").

let liberado = false;
let mudo = false;
const liberar = () => { liberado = true; };
addEventListener("pointerdown", liberar, { once: true });
addEventListener("keydown", liberar, { once: true });
// Pra quem segura o pointerdown (stopPropagation) e mesmo assim é um toque do usuário (galeria).
export const liberarSom = liberar;

export const setMudo = (v) => { mudo = v; };
export const estaMudo = () => mudo;
export function som(nome, volume = 0.35) {
  if (!liberado || mudo) return;
  const a = new Audio(`assets/neco/sons/${nome}.mp3`);
  a.volume = volume;
  a.play().catch(() => {});
}

// Rufar de tambor sintetizado (WebAudio, sem arquivo): batidas de ruído cada vez mais rápidas e um prato no fim.
// Mesmas regras: só depois do 1º toque e sem mudo. Devolve a duração (ms).
let audio = null;
export function rufar(ms = 1600, volume = 0.3) {
  if (!liberado || mudo) return ms;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audio;
    const ruido = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const batida = (t, dur, vol, freq) => {
      const s = ctx.createBufferSource();
      s.buffer = ruido;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f).connect(g).connect(ctx.destination);
      s.start(t);
      s.stop(t + dur + 0.02);
    };
    const t0 = ctx.currentTime + 0.02, fim = ms / 1000;
    for (let t = 0, k = 0; t < fim; k++) {
      const p = t / fim;
      batida(t0 + t, 0.08, volume * (0.35 + 0.65 * p), 900 + 300 * (k % 2));
      t += 0.11 - 0.07 * p; // acelera
    }
    batida(t0 + fim, 1.2, volume * 1.1, 6000); // prato
  } catch { /* sem WebAudio: silêncio */ }
  return ms;
}
