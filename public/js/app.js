// Escolhe a tela pela fase e liga a Neco, o rodapé e o admin.

import { api } from "./api.js";
import { carregarSprites, aplicar, Neco, som } from "./neco.js";
import { iniciar as iniciarTravessuras, pausar } from "./travessuras.js";
import { abrirAdmin } from "./admin.js";
import { esc, meusEnvios, guardarEnvios } from "./util.js";
import { oficiais } from "./config.js";
import { cutucada, vinganca, ligar as ligarFuria } from "./vinganca.js";
import * as pre from "./tela-pre.js";
import * as voto from "./tela-voto.js";
import * as revelacao from "./tela-revelacao.js";

const $ = (s) => document.querySelector(s);
const main = $("#tela");

await carregarSprites();

const neco = new Neco($(".palco-neco"), $("#neco"), $("#balao"));
aplicar($("#neco-tapete"), "walk", 2);
aplicar($(".estatueta .spr"), "idle", 2);

$(".neco-btn").addEventListener("click", () => {
  if (cutucada(ctx)) return;
  neco.tocar("hit");
  if (!neco.timerFala) neco.falarJa("Burakkyua!");
  som("clique");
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
  obrigado(titulo, texto, deNovo, rodada) {
    main.innerHTML = `<div class="aviso"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>
      <div class="acoes-voto">
        <button class="secundario mudar">Mudar meu voto</button>
        <button class="secundario desfazer">Desfazer esse envio</button>
      </div>
      <p class="nota">Se mandar de novo deste aparelho, o envio anterior é substituído.</p></div>`;
    main.querySelector(".mudar").onclick = deNovo;
    main.querySelector(".desfazer").onclick = () => ctx.desfazer(rodada, deNovo);
    neco.falar("Valeu, nya!");
    neco.tocar("cats");
    scrollTo({ top: 0, behavior: "smooth" });
  },
  async desfazer(rodada, depois) {
    const lista = meusEnvios(rodada);
    if (!lista.length) return depois();
    try {
      await api.desfazer(rodada, lista);
      guardarEnvios(rodada, []);
      neco.falarJa("Desfeito! Apaguei com a borracha, nya.", 3000);
      depois();
    } catch (e) {
      neco.falarJa(e.message, 4000);
    }
  },
  // Aviso no topo da tela de voto quando este aparelho já mandou algo.
  avisoEnvioAnterior(rodada, refazer) {
    const n = meusEnvios(rodada).length;
    if (!n) return;
    const div = document.createElement("div");
    div.className = "ja-votou";
    div.innerHTML = `<span>Você já mandou um envio deste aparelho. Se mandar de novo, ele é <b>substituído</b>.</span>
      <button class="secundario">Desfazer meu envio</button>`;
    div.querySelector("button").onclick = () => ctx.desfazer(rodada, refazer);
    main.prepend(div);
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
    case "aberta": return voto.montar(main, ctx, oficiais(e.finalistas));
    case "encerrada":
      ctx.header("Votação encerrada", "Os envelopes estão lacrados.");
      return ctx.aviso("Urnas fechadas", "A cerimônia vem aí. Fica de olho no grupo.", "Segredo, nya!");
    case "revelada": return ctx.apresentar();
    default: return ctx.aviso("Fase desconhecida", e.fase);
  }
}

ligarFuria(ctx);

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
iniciarTravessuras(ctx);
if (location.hash === "#vinganca") window.vinganca = () => vinganca(ctx);
recarregar();
