import {
  CANDIDATAS, ID, MAX_PRE, apagarEleitores, apagarEnvios, quemVotou, corpo, envios, erro, gravar, json, lerEstado, listaEnvios, listarEnvios, rankingPre, senhaOk,
} from "../../lib/servidor.js";

const VALIDAS = new Set(CANDIDATAS.map((c) => c.id));

async function ver(db) {
  const { fase, finalistas } = await lerEstado(db);
  return {
    fase,
    finalistas,
    pre: await rankingPre(db),
    envios_pre: await envios(db, "pre"),
    envios_final: await envios(db, "final"),
    eleitores: await quemVotou(db), // quem votou na final (só os nomes)
  };
}

export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  if (!senhaOk(env, b?.senha)) return erro("Senha errada, nya.", 401);
  const db = env.DB;
  const { fase, finalistas } = await lerEstado(db);
  const exige = (f) => (fase === f ? null : erro(`Essa ação não vale na fase "${fase}".`, 409));

  switch (b.acao) {
    case "ver":
      break;
    case "envios": {
      const rodada = b.rodada === "final" ? "final" : "pre";
      return json({ rodada, envios: await listarEnvios(db, rodada) });
    }
    case "cancelar_envios": {
      const rodada = b.rodada === "final" ? "final" : "pre";
      const lista = listaEnvios(b.envios);
      if (!lista || !lista.length) return erro("Nenhum envio válido.");
      if (fase === "revelada") return erro("O resultado já foi revelado.", 409);
      await db.batch([...apagarEnvios(db, rodada, lista), ...(rodada === "final" ? apagarEleitores(db, lista) : [])]);
      return json({ rodada, envios: await listarEnvios(db, rodada) });
    }
    case "encerrar_pre": {
      const e = exige("pre"); if (e) return e;
      await gravar(db, "fase", "pre_encerrada").run();
      break;
    }
    case "definir_finalistas": {
      const e = exige("pre_encerrada"); if (e) return e;
      const ids = b.finalistas;
      if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_PRE) return erro(`Escolha de 1 a ${MAX_PRE} categorias.`);
      if (ids.some((id) => typeof id !== "string" || !ID.test(id) || !VALIDAS.has(id)) || new Set(ids).size !== ids.length) return erro("Categoria inválida.");
      await gravar(db, "finalistas", JSON.stringify(ids)).run();
      break;
    }
    case "abrir": {
      const e = exige("pre_encerrada"); if (e) return e;
      if (!finalistas.length) return erro("Defina as finalistas antes.");
      await gravar(db, "fase", "aberta").run();
      break;
    }
    case "encerrar": {
      const e = exige("aberta"); if (e) return e;
      await gravar(db, "fase", "encerrada").run();
      break;
    }
    case "revelar": {
      const e = exige("encerrada"); if (e) return e;
      await gravar(db, "fase", "revelada").run();
      break;
    }
    case "zerar":
      if (b.confirmar !== "ZERAR") return erro("Confirmação faltando.");
      await db.batch([db.prepare("DELETE FROM votos"), ...apagarEleitores(db, []), db.prepare("DELETE FROM eleitores"), gravar(db, "fase", "pre"), gravar(db, "finalistas", "[]")]);
      break;
    default:
      return erro("Ação desconhecida.");
  }
  return json(await ver(db));
}
