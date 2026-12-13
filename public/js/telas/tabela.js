// Tabela completa de lançamentos (só com a senha do admin).

import { CANDIDATAS, categoria, indicadosDe, oficiais } from "../core/config.js";
import { api } from "../core/api.js";
import { esc } from "../core/util.js";

const $ = (s) => document.querySelector(s);
let senha = sessionStorage.getItem("hv-senha") || "";
let rodada = new URLSearchParams(location.search).get("rodada") === "final" ? "final" : "pre";
let dados = null;
let colunas = [];
let confirmando = false;

const hora = (q) => {
  const t = new Date(q.replace(" ", "T") + "Z");
  return t.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " " +
    t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};
const nomeDe = (cat, ind) => indicadosDe(cat).find((m) => m.id === ind)?.nome ?? ind;

async function carregar() {
  $("#info").textContent = "Carregando…";
  document.querySelectorAll("[data-rodada]").forEach((b) => b.classList.toggle("ativa", b.dataset.rodada === rodada));
  try {
    const [lista, estado] = await Promise.all([api.admin(senha, "envios", { rodada }), api.estado()]);
    dados = lista.envios;
    // colunas: na pré, as 30 candidatas; na final, as oficiais (ou as que aparecem nos votos)
    if (rodada === "pre") colunas = CANDIDATAS.map((c) => c.id);
    else {
      const usadas = new Set(dados.flatMap((e) => e.itens.map((i) => i[0])));
      colunas = [...new Set([...oficiais(estado.finalistas), ...usadas])];
    }
    sessionStorage.setItem("hv-senha", senha);
    desenhar();
  } catch (e) {
    if (/senha/i.test(e.message)) { sessionStorage.removeItem("hv-senha"); return pedirSenha(e.message); }
    $("#info").textContent = e.message;
  }
}

function marcarRepetidos() {
  const vistos = new Map();
  const rep = new Map();
  for (const e of [...dados].reverse()) {
    const a = e.itens.map((i) => i.join(":")).sort().join("|");
    rep.set(e.envio, vistos.get(a) ?? null);
    if (!vistos.has(a)) vistos.set(a, e.quando);
  }
  return rep;
}

function desenhar() {
  confirmando = false;
  const rep = marcarRepetidos();
  const soRep = $("#so-rep").checked;
  const linhas = dados.filter((e) => !soRep || rep.get(e.envio));
  const totais = Object.fromEntries(colunas.map((c) => [c, rodada === "pre" ? 0 : {}]));
  for (const e of dados) for (const [c, i] of e.itens) {
    if (!(c in totais)) continue;
    if (rodada === "pre") totais[c]++;
    else totais[c][i] = (totais[c][i] || 0) + 1;
  }
  const nRep = [...rep.values()].filter(Boolean).length;
  $("#info").textContent = `${dados.length} lançamento${dados.length === 1 ? "" : "s"} · ${nRep} idêntico${nRep === 1 ? "" : "s"} a um anterior · mais novos em cima`;

  const topo = (c) => esc(categoria(c)?.titulo ?? c);
  const total = (c) => {
    if (rodada === "pre") return totais[c];
    const [ind, n] = Object.entries(totais[c]).sort((a, b) => b[1] - a[1])[0] ?? [];
    return ind ? `${esc(nomeDe(c, ind))} <b>${n}</b>` : "–";
  };

  // no celular: um cartão por lançamento (a tabela de 30 colunas não cabe) + os totais em lista
  const nomeItem = (c, i) => rodada === "pre" ? topo(c) : `${topo(c)} → <b>${esc(nomeDe(c, i))}</b>`;
  const ordemTotais = [...colunas].sort((a, b) => (rodada === "pre" ? totais[b] - totais[a] : 0));
  const cartoes = `
    <div class="tab-cartoes">
      <ol class="cartoes">
        ${linhas.map((e) => {
          const orig = rep.get(e.envio);
          const n = dados.indexOf(e);
          return `<li class="cartao-envio ${orig ? "rep" : ""}"><label>
            <input type="checkbox" class="sel-envio" value="${e.envio}">
            <span class="ce-topo"><b>#${dados.length - n}</b> ${hora(e.quando)} · ${e.itens.length} ite${e.itens.length === 1 ? "m" : "ns"}</span>
            ${orig ? `<span class="ce-rep">igual ao de ${hora(orig)}</span>` : ""}
          </label>
          <ul class="ce-itens">${e.itens.map(([c, i]) => `<li>${nomeItem(c, i)}</li>`).join("")}</ul></li>`;
        }).join("")}
      </ol>
      <details class="ce-totais" open>
        <summary>${rodada === "pre" ? "Total por categoria" : "Mais votado por categoria"}</summary>
        <ol>${ordemTotais.map((c) => `<li><span>${topo(c)}</span><b>${total(c)}</b></li>`).join("")}</ol>
      </details>
    </div>`;

  $("#corpo").innerHTML = cartoes + `
    <div class="tab-rolagem">
      <table class="tabela ${rodada}">
        <thead><tr>
          <th class="fixa sel"><input type="checkbox" id="todos" aria-label="Marcar todos"></th>
          <th class="fixa num">#</th>
          <th class="fixa quando">Quando</th>
          <th class="qtd">Itens</th>
          ${colunas.map((c) => `<th class="cat"><span>${topo(c)}</span></th>`).join("")}
        </tr></thead>
        <tbody>
          ${linhas.map((e) => {
            const itens = Object.fromEntries(e.itens);
            const orig = rep.get(e.envio);
            const n = dados.indexOf(e);
            return `<tr class="${orig ? "rep" : ""}">
              <td class="fixa sel"><input type="checkbox" class="sel-envio" value="${e.envio}"></td>
              <td class="fixa num">${dados.length - n}</td>
              <td class="fixa quando">${hora(e.quando)}${orig ? `<em>igual ao de ${hora(orig).slice(6)}</em>` : ""}</td>
              <td class="qtd">${e.itens.length}</td>
              ${colunas.map((c) => c in itens
                ? `<td class="sim">${rodada === "pre" ? "✓" : esc(nomeDe(c, itens[c]))}</td>`
                : `<td></td>`).join("")}
            </tr>`;
          }).join("")}
        </tbody>
        <tfoot><tr>
          <td class="fixa sel"></td><td class="fixa num"></td>
          <td class="fixa quando">${rodada === "pre" ? "Total" : "Mais votado"}</td><td class="qtd"></td>
          ${colunas.map((c) => `<td class="tot">${total(c)}</td>`).join("")}
        </tr></tfoot>
      </table>
    </div>`;

  // a mesma marcação nas duas vistas (tabela e cartões)
  const caixas = [...document.querySelectorAll(".sel-envio")];
  $("#todos").onchange = (ev) => { caixas.forEach((c) => (c.checked = ev.target.checked)); botao(); };
  caixas.forEach((c) => (c.onchange = () => {
    caixas.filter((x) => x.value === c.value).forEach((x) => (x.checked = c.checked));
    confirmando = false;
    botao();
  }));
  botao();
}

function marcados() { return [...new Set([...document.querySelectorAll(".sel-envio:checked")].map((c) => c.value))]; }

function botao() {
  const b = $("#cancelar");
  const n = marcados().length;
  b.disabled = n === 0;
  b.textContent = confirmando ? `Confirma? Apagar ${n} de vez` : `Cancelar marcados${n ? ` (${n})` : ""}`;
  b.classList.toggle("perigoso", confirmando);
}

$("#cancelar").onclick = async () => {
  if (!confirmando) { confirmando = true; return botao(); }
  const b = $("#cancelar");
  b.disabled = true;
  try {
    const r = await api.admin(senha, "cancelar_envios", { rodada, envios: marcados() });
    dados = r.envios;
    desenhar();
  } catch (e) {
    $("#info").textContent = e.message;
    b.disabled = false;
  }
};

$("#so-rep").onchange = () => dados && desenhar();

document.querySelectorAll("[data-rodada]").forEach((b) => (b.onclick = () => {
  rodada = b.dataset.rodada;
  history.replaceState(null, "", `?rodada=${rodada}`);
  carregar();
}));

$("#csv").onclick = () => {
  if (!dados) return;
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const cab = ["#", "quando", "envio", "itens", ...colunas.map((c) => categoria(c)?.titulo ?? c)];
  const linhas = dados.map((e, n) => {
    const itens = Object.fromEntries(e.itens);
    return [dados.length - n, hora(e.quando), e.envio, e.itens.length,
      ...colunas.map((c) => (c in itens ? (rodada === "pre" ? "1" : nomeDe(c, itens[c])) : ""))];
  });
  const csv = "﻿" + [cab, ...linhas].map((l) => l.map(q).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `hv-awards-${rodada}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

function pedirSenha(msg = "") {
  const f = $("#login");
  $("#corpo").replaceChildren(f);
  f.hidden = false;
  f.querySelector(".erro").textContent = msg;
  f.querySelector("input").focus();
  f.onsubmit = (e) => { e.preventDefault(); senha = f.querySelector("input").value; f.hidden = true; carregar(); };
  $("#info").textContent = "";
}

if (senha) carregar(); else pedirSenha();
