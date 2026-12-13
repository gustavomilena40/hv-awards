import { apagarEleitores, apagarEnvios, corpo, erro, json, lerEstado, listaEnvios } from "../../lib/servidor.js";

// Desfaz envios feitos neste aparelho. Só enquanto a rodada está aberta.
export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  const rodada = b?.rodada;
  const envios = listaEnvios(b?.envios);
  if (rodada !== "pre" && rodada !== "final") return erro("Rodada inválida.");
  if (!envios || !envios.length) return erro("Nada pra desfazer.");
  const { fase } = await lerEstado(env.DB);
  if ((rodada === "pre" && fase !== "pre") || (rodada === "final" && fase !== "aberta")) return erro("Essa votação já fechou, não dá mais pra desfazer.", 409);
  const votos = apagarEnvios(env.DB, rodada, envios);
  const res = await env.DB.batch([...votos, ...(rodada === "final" ? apagarEleitores(env.DB, envios) : [])]);
  return json({ ok: true, apagados: res.slice(0, votos.length).reduce((n, r) => n + (r.meta?.changes ?? 0), 0) });
}
