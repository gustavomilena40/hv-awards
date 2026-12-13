// Boot: carrega os sprites, cria a Neco do header, liga travessuras/fúria/admin e monta a tela da fase.

import { tapeteVivo } from "./neco/motor/galeria/index.js";
import { api } from "./core/api.js";
import { oficiais } from "./core/config.js";
import { esc } from "./core/util.js";
import { pausar } from "./core/pausa.js";
import { carregar, aplicar } from "./engine/sprite.js";
import { som } from "./engine/som.js";
import { Neco, iniciarTravessuras, plugarVinganca, reagirAoClique } from "./neco/motor/index.js";
import { abrirAdmin } from "./telas/admin.js";
import * as pre from "./telas/pre.js";
import * as voto from "./telas/voto.js";
import * as revelacao from "./telas/revelacao.js";
import * as jogo from "./jogo/index.js";
import { ehEnsaio, forcado, tokens } from "./jogo/modo.js";

// Na fase "aberta", a votação final nova (jogo/) no lugar da lista antiga (telas/voto.js).
// TODO Gustavo: confirmar a troca. Com false, a nova só aparece com #jogo ou hv-forcar-jogo=1.
const JOGO_NA_FINAL = true;
// Em construção: o site de verdade mostra só um aviso enquanto o Gustavo termina a votação final.
// O #ensaio, o admin (estatueta) e o servidor local continuam normais. Pra liberar: false e publicar.
const EM_CONSTRUCAO = true;
const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
// Passagem secreta pro Gustavo testar o site de verdade: o link #real, ou 5 toques no título "Palco em construção".
// Fica lembrado neste aparelho (hv-ver-real); #fechar apaga.
if (tokens().has("real")) localStorage.setItem("hv-ver-real", "1");
if (tokens().has("fechar")) localStorage.removeItem("hv-ver-real");
const verReal = () => localStorage.getItem("hv-ver-real") === "1";

const $ = (s) => document.querySelector(s);
const main = $("#tela");

await carregar();

const neco = new Neco($(".palco-neco"), $("#neco"), $("#balao"));
aplicar($("#neco-tapete"), "walk", 2);
// Necos clicáveis no tapete do header (tiro ao alvo, motor/galeria)
tapeteVivo($(".tapete"));
aplicar($(".estatueta .spr"), "idle", 2);

// A vingança plugada na Neco do header (cutucar demais → cerco).
plugarVinganca(neco, {
  gatilho: $(".neco-btn"),
  aoCutucar: () => {
    if (reagirAoClique(neco)) return; // ~70%: um golpe nela mesma (motor/acoes.js CLIQUE)
    neco.tocar("hit");
    if (!neco.timerFala) neco.falarJa("Burakkyua!");
    som("clique");
  },
});

// 5 cliques na estatueta abrem o admin
let cliques = 0, janela;
$(".estatueta").addEventListener("click", () => {
  cliques++;
  clearTimeout(janela);
  janela = setTimeout(() => (cliques = 0), 3000);
  if (cliques >= 5) { cliques = 0; abrirAdmin(ctx); }
});

const ctx = {
  neco,
  header(sub, explica) {
    $("#subtitulo").textContent = sub;
    $("#explica").textContent = explica;
  },
  aviso(titulo, texto, fala) {
    main.innerHTML = `<div class="aviso"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p></div>`;
    if (fala) neco.falar(fala);
  },
  apresentar(senha) {
    pausar("revelacao");
    document.body.classList.add("revelando");
    revelacao.montar(main, ctx, senha);
  },
  recarregar,
};

async function recarregar() {
  pausar("revelacao", false);
  document.body.classList.remove("revelando");
  jogo.desmontar();
  // Ensaio pro Gustavo revisar: monta a votação final com uma amostra, em qualquer fase, sem chamar a API.
  if (ehEnsaio()) return jogo.montar(main, ctx, jogo.amostraEnsaio(), { ensaio: true });
  if (EM_CONSTRUCAO && !LOCAL && !verReal()) {
    ctx.header("Em construção", "O palco da votação final ainda está sendo montado.");
    ctx.aviso("Palco em construção 🔨",
      "A Neco ainda está pendurando as cortinas e afinando os tambores. Volta daqui a pouco que a votação abre aqui mesmo.",
      "Martelando, nya!");
    let toques = 0, janela;
    main.querySelector(".aviso h2").addEventListener("click", () => {
      toques++;
      clearTimeout(janela);
      janela = setTimeout(() => (toques = 0), 3000);
      if (toques >= 5) { localStorage.setItem("hv-ver-real", "1"); recarregar(); }
    });
    return;
  }
  let e;
  try {
    e = await api.estado();
  } catch {
    ctx.header("Fora do ar", "");
    ctx.aviso("A Neco tropeçou no cabo", "Não deu pra falar com o servidor. Tenta recarregar a página.", "Hmm, inútil, inútil!");
    return;
  }
  switch (e.fase) {
    case "pre": return pre.montar(main, ctx);
    case "pre_encerrada":
      ctx.header("Pré-votação encerrada", "As categorias oficiais estão sendo definidas.");
      return ctx.aviso("Contando os votos", "A Neco está contando nos dedos. Assim que as categorias oficiais saírem, a votação abre aqui mesmo.", "1, 2, 3… nya?");
    case "aberta":
      return JOGO_NA_FINAL || forcado()
        ? jogo.montar(main, ctx, oficiais(e.finalistas))
        : voto.montar(main, ctx, oficiais(e.finalistas));
    case "encerrada":
      ctx.header("Votação encerrada", "Os envelopes estão lacrados.");
      return ctx.aviso("Urnas fechadas", "A cerimônia vem aí. Fica de olho no grupo.", "Segredo, nya!");
    case "revelada": return ctx.apresentar();
    default: return ctx.aviso("Fase desconhecida", e.fase);
  }
}


// Quando o header sai da tela, a Neco desce junto (fixa no canto) pra gente ver o que ela fala e faz.
{
  const palco = $(".palco");
  let flutuando = false;
  const checar = () => {
    const flutua = palco.getBoundingClientRect().bottom < 40;
    if (flutua === flutuando) return;
    flutuando = flutua;
    if (flutua) palco.style.minHeight = `${palco.offsetHeight}px`;
    document.body.classList.toggle("neco-flutua", flutua);
    if (!flutua) palco.style.minHeight = "";
  };
  addEventListener("scroll", checar, { passive: true });
  addEventListener("resize", checar);
  checar();
}
iniciarTravessuras(neco);
// Entrar ou sair do #ensaio sem recarregar a página.
{
  let ensaio = ehEnsaio();
  addEventListener("hashchange", () => {
    if (ehEnsaio() === ensaio) return;
    ensaio = ehEnsaio();
    recarregar();
  });
}
recarregar();
