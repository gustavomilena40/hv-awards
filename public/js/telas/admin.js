// Painel do admin: abre com 5 cliques na estatueta do rodapé.

import { MAX_PRE, MEMBROS, categoria, indicadosDe } from "../core/config.js";
import { api } from "../core/api.js";
import { pausar } from "../core/pausa.js";
import { esc } from "../core/util.js";

const FASES = {
  pre: "Pré-votação aberta",
  pre_encerrada: "Pré-votação encerrada",
  aberta: "Votação final aberta",
  encerrada: "Votação final encerrada",
  revelada: "Resultado revelado pra todo mundo",
};

export function abrirAdmin(ctx) {
  const fundo = document.getElementById("modal");
  fundo.hidden = false;
  pausar("modal");
  const corpo = fundo.querySelector(".modal-corpo");
  const fechar = () => { fundo.hidden = true; pausar("modal", false); };
  fundo.querySelector(".fechar").onclick = fechar;
  fundo.onclick = (e) => { if (e.target === fundo) fechar(); };
  let senha = sessionStorage.getItem("hv-senha") || "";

  async function acao(nome, extra) {
    corpo.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      const d = await api.admin(senha, nome, extra);
      painel(d);
      if (nome !== "ver") ctx.recarregar();
    } catch (e) {
      corpo.querySelector(".erro").textContent = e.message;
      corpo.querySelectorAll("button").forEach((b) => (b.disabled = false));
    }
  }

  function login() {
    corpo.innerHTML = `
      <h2>Bastidores</h2>
      <form class="login">
        <label>Senha do Holandês <input type="password" autocomplete="current-password" required></label>
        <button class="principal">Entrar</button>
      </form>
      <p class="erro" role="alert"></p>`;
    const input = corpo.querySelector("input");
    input.focus();
    corpo.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      senha = input.value;
      try {
        const d = await api.admin(senha, "ver");
        sessionStorage.setItem("hv-senha", senha);
        painel(d);
      } catch (err) {
        corpo.querySelector(".erro").textContent = err.message;
      }
    };
  }

  function painel(d) {
    const ranking = d.pre;
    const escolhidas = new Set(d.finalistas.length ? d.finalistas : ranking.slice(0, MAX_PRE).map((r) => r.categoria));
    const podeEscolher = d.fase === "pre_encerrada";
    corpo.innerHTML = `
      <h2>Bastidores</h2>
      <p class="fase">Fase: <strong>${FASES[d.fase] ?? d.fase}</strong></p>
      <p class="stats"><a class="link-tabela-mini" href="tabela.html" target="_blank">📋 Tabela de lançamentos</a></p>
      <p class="stats">${d.envios_pre} envio${d.envios_pre === 1 ? "" : "s"} na pré-votação · ${d.envios_final} na final</p>
      ${quemVotouHtml(d)}
      <div class="acoes">
        ${d.fase === "pre" ? `<button class="principal" data-a="encerrar_pre">Encerrar pré-votação</button>` : ""}
        ${podeEscolher ? `<button class="principal" data-a="abrir" ${d.finalistas.length ? "" : "disabled"}>Abrir votação final</button>` : ""}
        ${d.fase === "aberta" ? `<button class="principal" data-a="encerrar">Encerrar votação final</button>` : ""}
        ${d.fase === "encerrada" ? `<button class="principal" data-a="revelar">Revelar pra todo mundo</button>` : ""}
        ${["encerrada", "revelada", "aberta"].includes(d.fase) ? `<button class="secundario" data-apresentar>Apresentar revelação (só nesta tela)</button>` : ""}
      </div>
      <p class="erro" role="alert"></p>
      <h3>Ranking da pré-votação</h3>
      ${podeEscolher ? `<p class="dica">As ${MAX_PRE} primeiras já vêm marcadas. Troque alguma se quiser (empate) e confirme.</p>` : ""}
      <ol class="ranking">
        ${ranking.map((r) => `
          <li><label>
            <input type="checkbox" value="${r.categoria}" ${escolhidas.has(r.categoria) ? "checked" : ""} ${podeEscolher ? "" : "disabled"}>
            <span>${esc(categoria(r.categoria)?.titulo ?? r.categoria)}</span>
            <b>${r.votos}</b>
          </label></li>`).join("")}
      </ol>
      ${podeEscolher ? `<div class="acoes"><span class="marcadas"></span><button class="principal" data-finalistas>Confirmar finalistas</button></div>` : ""}
      ${d.finalistas.length && !podeEscolher ? `<p class="dica">Finalistas: ${d.finalistas.length} categorias + "Membro mais forte do Pulchaverso" (extra).</p>` : ""}
      <details class="envios-box">
        <summary>Envios (cancelar lançamentos repetidos)</summary>
        <p><a class="secundario link-tabela" href="tabela.html" target="_blank">📋 Abrir a tabela completa de lançamentos</a></p>
        <div class="abas">
          <button class="secundario" data-rodada="pre">Pré-votação</button>
          <button class="secundario" data-rodada="final">Votação final</button>
        </div>
        <div class="lista-envios"><p class="dica">Escolha a rodada.</p></div>
      </details>
      <details class="perigo">
        <summary>Zerar tudo</summary>
        <p>Apaga todos os votos e volta pra pré-votação. Digite ZERAR pra confirmar.</p>
        <input class="conf" autocomplete="off">
        <button class="secundario" data-zerar>Zerar de verdade</button>
      </details>`;

    corpo.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => acao(b.dataset.a)));
    const ap = corpo.querySelector("[data-apresentar]");
    if (ap) ap.onclick = () => { fechar(); ctx.apresentar(senha); };
    corpo.querySelectorAll("[data-rodada]").forEach((b) => (b.onclick = () => carregarEnvios(b.dataset.rodada)));
    const box = corpo.querySelector(".envios-box");
    box.ontoggle = () => { if (box.open && !box.dataset.carregou) carregarEnvios(["aberta", "encerrada", "revelada"].includes(d.fase) ? "final" : "pre"); };

    corpo.querySelector("[data-zerar]").onclick = () => {
      if (corpo.querySelector(".conf").value.trim() !== "ZERAR") {
        corpo.querySelector(".erro").textContent = "Digite ZERAR no campo pra confirmar.";
        return;
      }
      acao("zerar", { confirmar: "ZERAR" });
    };
    const conf = corpo.querySelector("[data-finalistas]");
    if (conf) {
      const marcadas = corpo.querySelector(".marcadas");
      const caixas = [...corpo.querySelectorAll(".ranking input")];
      const contar = () => {
        const k = caixas.filter((c) => c.checked).length;
        marcadas.textContent = `${k} de ${MAX_PRE} marcadas`;
        conf.disabled = k === 0 || k > MAX_PRE;
      };
      caixas.forEach((c) => (c.onchange = contar));
      contar();
      conf.onclick = () => acao("definir_finalistas", {
        finalistas: ranking.map((r) => r.categoria).filter((id) => caixas.find((c) => c.value === id).checked),
      });
    }
  }

  // ---- envios: ver e cancelar lançamentos (repetidos já vêm marcados)
  const hora = (q) => {
    const t = new Date(q.replace(" ", "T") + "Z");
    const hoje = new Date().toDateString() === t.toDateString();
    return (hoje ? "" : t.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " ") +
      t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };
  const nomeItem = (rodada, [cat, ind]) => {
    const t = categoria(cat)?.titulo ?? cat;
    return rodada === "pre" ? t : `${t} → ${indicadosDe(cat).find((m) => m.id === ind)?.nome ?? ind}`;
  };

  async function carregarEnvios(rodada, dados) {
    const box = corpo.querySelector(".envios-box");
    const lista = corpo.querySelector(".lista-envios");
    box.dataset.carregou = "1";
    corpo.querySelectorAll("[data-rodada]").forEach((b) => b.classList.toggle("ativa", b.dataset.rodada === rodada));
    if (!dados) {
      lista.innerHTML = `<p class="dica">Carregando…</p>`;
      try { dados = await api.admin(senha, "envios", { rodada }); }
      catch (e) { lista.innerHTML = `<p class="erro">${esc(e.message)}</p>`; return; }
    }
    const envios = dados.envios;
    // repetido = exatamente igual a um envio mais antigo
    const vistos = new Map();
    const repetido = new Map();
    for (const e of [...envios].reverse()) {
      const assinatura = e.itens.map((i) => i.join(":")).sort().join("|");
      repetido.set(e.envio, vistos.has(assinatura) ? vistos.get(assinatura) : null);
      if (!vistos.has(assinatura)) vistos.set(assinatura, e.quando);
    }
    const nRep = [...repetido.values()].filter(Boolean).length;
    lista.innerHTML = envios.length === 0 ? `<p class="dica">Nenhum envio.</p>` : `
      <p class="dica">${envios.length} envio${envios.length === 1 ? "" : "s"} · ${nRep} repetido${nRep === 1 ? "" : "s"} (já marcados). Marque os que quer cancelar.</p>
      <ul class="envios">
        ${envios.map((e) => {
          const orig = repetido.get(e.envio);
          return `<li class="${orig ? "rep" : ""}"><label>
            <input type="checkbox" value="${e.envio}" ${orig ? "checked" : ""}>
            <span><b>${hora(e.quando)}</b> · ${e.itens.length} ite${e.itens.length === 1 ? "m" : "ns"}
              ${orig ? `<em>igual ao das ${hora(orig)}</em>` : ""}
              <small>${esc(e.itens.map((i) => nomeItem(rodada, i)).join(" · "))}</small></span>
          </label></li>`;
        }).join("")}
      </ul>
      <div class="acoes"><button class="secundario cancelar-envios"></button></div>`;
    const botao = lista.querySelector(".cancelar-envios");
    if (!botao) return;
    const marcados = () => [...lista.querySelectorAll("input:checked")].map((c) => c.value);
    let confirmando = false;
    const rotulo = () => {
      const n = marcados().length;
      botao.disabled = n === 0;
      botao.textContent = confirmando ? `Confirma? Cancelar ${n} envio${n === 1 ? "" : "s"} de vez` : `Cancelar ${n} marcado${n === 1 ? "" : "s"}`;
      botao.classList.toggle("perigoso", confirmando);
    };
    lista.querySelectorAll("input").forEach((c) => (c.onchange = () => { confirmando = false; rotulo(); }));
    botao.onclick = async () => {
      if (!confirmando) { confirmando = true; return rotulo(); }
      botao.disabled = true;
      try {
        const novos = await api.admin(senha, "cancelar_envios", { rodada, envios: marcados() });
        carregarEnvios(rodada, novos);
        ctx.recarregar();
      } catch (e) {
        corpo.querySelector(".erro").textContent = e.message;
        botao.disabled = false;
      }
    };
    rotulo();
  }

  if (!senha) return login();
  corpo.innerHTML = `<p>Abrindo os bastidores…</p>`;
  api.admin(senha, "ver").then(painel).catch(() => {
    sessionStorage.removeItem("hv-senha");
    senha = "";
    login();
  });
}

// Quem já votou na final (só os nomes, nunca em quem) e quem falta.
function quemVotouHtml(d) {
  if (!["aberta", "encerrada", "revelada"].includes(d.fase)) return "";
  const n = new Map((d.eleitores ?? []).map((e) => [e.membro, e.envios]));
  const votaram = MEMBROS.filter((m) => n.has(m.id));
  const faltam = MEMBROS.filter((m) => !n.has(m.id));
  const nome = (m) => esc(m.nome) + (n.get(m.id) > 1 ? ` <small>×${n.get(m.id)}</small>` : "");
  return `<div class="quem-votou">
      <p><strong>Já votaram (${votaram.length} de ${MEMBROS.length}):</strong> ${votaram.map(nome).join(", ") || "ninguém ainda"}</p>
      <p><strong>Faltam (${faltam.length}):</strong> ${faltam.map(nome).join(", ") || "ninguém, nya!"}</p>
    </div>`;
}
