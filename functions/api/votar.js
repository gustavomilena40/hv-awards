import { ID, apagarEleitores, apagarEnvios, corpo, criarEleitores, erro, json, lerEstado, listaEnvios } from "../../lib/servidor.js";
import { MEMBROS, ehMultipla, indicadosDe, oficiais } from "../../public/js/core/config.js";

export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  const votos = b?.votos;
  const substitui = listaEnvios(b?.substitui);
  if (!substitui) return erro("Envio anterior inválido.");
  // quem está votando: um dos participantes (o Gustavo pediu; nome repetido pode votar)
  const eleitor = b?.eleitor;
  if (typeof eleitor !== "string" || !MEMBROS.some((m) => m.id === eleitor)) return erro("Escolhe quem você é na lista, nya.");
  const estado = await lerEstado(env.DB);
  if (estado.fase !== "aberta") return erro("A votação não está aberta.", 409);
  const finalistas = oficiais(estado.finalistas);

  if (!Array.isArray(votos) || votos.length < 1 || votos.length > finalistas.reduce((n, c) => n + (ehMultipla(c) ? indicadosDe(c).length : 1), 0)) return erro("Votos inválidos.");
  const vistas = new Set();
  for (const v of votos) {
    const { categoria, indicado } = v ?? {};
    if (typeof categoria !== "string" || !ID.test(categoria) || !finalistas.includes(categoria)) return erro("Categoria inválida.");
    if (typeof indicado !== "string" || !ID.test(indicado) || !indicadosDe(categoria).some((m) => m.id === indicado)) return erro("Indicado inválido.");
    // categoria múltipla: vários indicados, cada um uma vez; as outras: um voto só
    const chave = ehMultipla(categoria) ? `${categoria}/${indicado}` : categoria;
    if (vistas.has(chave)) return erro("Categoria repetida.");
    vistas.add(chave);
  }

  const envio = crypto.randomUUID();
  const st = env.DB.prepare("INSERT INTO votos (rodada, categoria, indicado, envio) VALUES ('final', ?, ?, ?)");
  await env.DB.batch([
    ...apagarEnvios(env.DB, "final", substitui), ...apagarEleitores(env.DB, substitui),
    ...votos.map((v) => st.bind(v.categoria, v.indicado, envio)),
    env.DB.prepare("INSERT INTO eleitores (envio, membro) VALUES (?, ?)").bind(envio, eleitor),
  ]);
  return json({ ok: true, envio });
}
