import { erro, json, lerEstado, placarFinal, rankingPre, senhaOk } from "../../lib/servidor.js";
import { oficiais } from "../../public/js/core/config.js";

// pre: só com senha (o ranking fica no admin). final: com fase "revelada" ou com senha.
export async function onRequestGet({ request, env }) {
  const rodada = new URL(request.url).searchParams.get("rodada");
  const admin = senhaOk(env, request.headers.get("x-senha"));
  const { fase, finalistas } = await lerEstado(env.DB);

  if (rodada === "pre") {
    if (!admin) return erro("Só o Holandês vê isso.", 403);
    return json({ rodada, ranking: await rankingPre(env.DB) });
  }
  if (rodada === "final") {
    if (fase !== "revelada" && !admin) return erro("O resultado ainda não foi revelado.", 403);
    return json({ rodada, finalistas: oficiais(finalistas), placar: await placarFinal(env.DB) });
  }
  return erro("Rodada inválida.");
}
