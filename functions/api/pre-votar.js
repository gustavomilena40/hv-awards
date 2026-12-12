import { CANDIDATAS, ID, MAX_PRE, apagarEnvios, corpo, erro, json, lerEstado, listaEnvios } from "../../lib/servidor.js";

const VALIDAS = new Set(CANDIDATAS.map((c) => c.id));

export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  const ids = b?.categorias;
  const substitui = listaEnvios(b?.substitui);
  if (!substitui) return erro("Envio anterior inválido.");
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_PRE) return erro(`Escolha de 1 a ${MAX_PRE} categorias.`);
  if (ids.some((id) => typeof id !== "string" || !ID.test(id) || !VALIDAS.has(id))) return erro("Categoria inválida.");
  if (new Set(ids).size !== ids.length) return erro("Categoria repetida.");

  const { fase } = await lerEstado(env.DB);
  if (fase !== "pre") return erro("A pré-votação já acabou.", 409);

  const envio = crypto.randomUUID();
  const st = env.DB.prepare("INSERT INTO votos (rodada, categoria, indicado, envio) VALUES ('pre', ?, NULL, ?)");
  await env.DB.batch([...apagarEnvios(env.DB, "pre", substitui), ...ids.map((id) => st.bind(id, envio))]);
  return json({ ok: true, envio });
}
