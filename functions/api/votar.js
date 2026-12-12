import { ID, apagarEnvios, corpo, erro, json, lerEstado, listaEnvios } from "../../lib/servidor.js";
import { indicadosDe, oficiais } from "../../public/js/core/config.js";

export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  const votos = b?.votos;
  const substitui = listaEnvios(b?.substitui);
  if (!substitui) return erro("Envio anterior inválido.");
  const estado = await lerEstado(env.DB);
  if (estado.fase !== "aberta") return erro("A votação não está aberta.", 409);
  const finalistas = oficiais(estado.finalistas);

  if (!Array.isArray(votos) || votos.length < 1 || votos.length > finalistas.length) return erro("Votos inválidos.");
  const vistas = new Set();
  for (const v of votos) {
    const { categoria, indicado } = v ?? {};
    if (typeof categoria !== "string" || !ID.test(categoria) || !finalistas.includes(categoria)) return erro("Categoria inválida.");
    if (typeof indicado !== "string" || !ID.test(indicado) || !indicadosDe(categoria).some((m) => m.id === indicado)) return erro("Indicado inválido.");
    if (vistas.has(categoria)) return erro("Categoria repetida.");
    vistas.add(categoria);
  }

  const envio = crypto.randomUUID();
  const st = env.DB.prepare("INSERT INTO votos (rodada, categoria, indicado, envio) VALUES ('final', ?, ?, ?)");
  await env.DB.batch([...apagarEnvios(env.DB, "final", substitui), ...votos.map((v) => st.bind(v.categoria, v.indicado, envio))]);
  return json({ ok: true, envio });
}
