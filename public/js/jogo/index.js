// Votação final como experiência: abertura → votação em etapas → revisão → enviado → final.
//   montar(main, ctx, finalistas, { ensaio })   finalistas = oficiais(...) (já com as extras)
//   desmontar()                                  app.js chama antes de trocar de tela
//
// Quem já viu a abertura começa na votação (de onde parou, pelo rascunho); quem já enviou deste aparelho
// começa em "enviado". O voto é o mesmo de sempre: api.votar([{categoria, indicado}], meusEnvios("final")).
// #ensaio: amostra das CANDIDATAS, envio simulado, sem nenhuma chamada à API e sem gravar hv-envios-final.
//
// Storage: hv-abertura-vista (abertura vista), hv-rascunho-final (rascunho), hv-votos-final (o último envio,
// pro resumo "Meus votos" depois de recarregar). No ensaio o rascunho fica no sessionStorage.

import { api } from "../core/api.js";
import { CANDIDATAS, oficiais, indicadosDe } from "../core/config.js";
import { esc, meusEnvios, guardarEnvios } from "../core/util.js";
import { pausar } from "../core/pausa.js";
import { espera } from "../engine/rng.js";
import { rodarRoteiro } from "../engine/roteiro.js";
import { setModo } from "../neco/travessuras/catalogo.js";
import { desfazer, avisoEnvioAnterior } from "../telas/envios.js";
import { visualLigado } from "./modo.js";
import { criarEtapas } from "./votacao/etapas.js";
import { criarMeusVotos } from "./votacao/meus-votos.js";
import { passo } from "./votacao/passo.js";
import { revisao } from "./votacao/revisao.js";
import { enviado, final } from "./enviado.js";
import { ligarFigurantes } from "./figurantes.js";
import { cortina } from "./abertura/cortina.js";
import { intro } from "./abertura/intro.js";
import { homenagem, temFoto, homenagemHtml } from "./abertura/homenagem.js";
import { TITULO, INTRO, COMECAR } from "./abertura/falas.js";

const VISTA = "hv-abertura-vista";
const VOTOS = "hv-votos-final";

// Amostra do ensaio: 1 a cada 5 candidatas + as extras.
export const amostraEnsaio = () => oficiais(CANDIDATAS.filter((_, i) => i % 5 === 0).map((c) => c.id));
// No ensaio, toda categoria ganha opções meme de exemplo (pra ver o visual), sem mexer no MEMES de verdade.
const EXEMPLOS_MEME = [
  { id: "meme-neco", nome: "A própria Neco (exemplo)" },
  { id: "meme-menos-chagas", nome: "Qualquer um menos o Chagas (exemplo)" },
];

let atual = null;

export function desmontar() {
  if (!atual) return;
  const a = atual;
  atual = null;
  a.controle?.cancelar();
  a.j.sair?.(null);
  a.figurantes?.parar();
  a.overlay?.remove();
  a.painel?.fechar();
  setModo("normal");
  pausar("jogo", false);
  pausar("envio", false);
  document.body.classList.remove("no-jogo", "abrindo");
}

function servicoReal(ctx) {
  const ler = () => { try { return JSON.parse(localStorage.getItem(VOTOS)); } catch { return null; } };
  return {
    async votar(votos, obj) {
      const r = await api.votar(votos, meusEnvios("final"));
      guardarEnvios("final", [r.envio]);
      localStorage.setItem(VOTOS, JSON.stringify(obj));
    },
    jaEnviou: () => meusEnvios("final").length > 0,
    votosEnviados: ler,
    desfazer: (depois) => desfazer(ctx, "final", () => { localStorage.removeItem(VOTOS); depois(); }),
    aviso: (el, refazer) => avisoEnvioAnterior(el, ctx, "final", () => { localStorage.removeItem(VOTOS); refazer(); }),
  };
}

function servicoEnsaio(ctx) {
  let enviados = null;
  return {
    async votar(votos, obj) {
      await espera(500);
      enviados = obj;
      ctx.neco.falarJa("Ensaio: nada foi enviado, nya.", 3000);
    },
    jaEnviou: () => !!enviados,
    votosEnviados: () => enviados,
    desfazer(depois) {
      enviados = null;
      ctx.neco.falarJa("Ensaio: desfeito (nada tinha ido, nya).", 3000);
      depois();
    },
  };
}

export async function montar(main, ctx, finalistas, { ensaio = false } = {}) {
  desmontar();
  const eu = {};
  atual = eu;
  const visual = await visualLigado();
  if (atual !== eu) return; // desmontado enquanto carregava
  const servico = ensaio ? servicoEnsaio(ctx) : servicoReal(ctx);
  const opcoesDe = ensaio
    ? (cat) => [...indicadosDe(cat), ...EXEMPLOS_MEME.filter((x) => !indicadosDe(cat).some((m) => m.id === x.id))]
    : indicadosDe;
  const etapas = criarEtapas(finalistas, ensaio
    ? { opcoesDe, armazem: sessionStorage, chave: "hv-rascunho-ensaio" }
    : { opcoesDe });

  if (ensaio) ctx.header("Ensaio da votação final", "Só pra revisar: nada aqui é enviado de verdade.");
  else ctx.header("Votação oficial", `Uma categoria por vez, ${finalistas.length} no total. Pode pular alguma se não souber.`);

  main.innerHTML = `
    <div class="jogo${visual ? " visual" : ""}">
      ${ensaio ? `<p class="faixa-ensaio">Ensaio · nada é enviado · <a href="#">sair do ensaio</a></p>` : ""}
      <div class="jogo-cena"></div>
      <div class="mv-raiz" hidden></div>
    </div>`;
  document.body.classList.add("no-jogo");
  const cenaEl = main.querySelector(".jogo-cena");
  const mvRaiz = main.querySelector(".mv-raiz");
  main.querySelector(".faixa-ensaio a")?.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", location.pathname + location.search);
    ctx.recarregar();
  });

  const j = { ctx, etapas, servico, visual, ensaio, revisando: false, cena: null, sair: null };
  j.painel = criarMeusVotos(mvRaiz, etapas, {
    neco: ctx.neco,
    aoIr: (i) => { etapas.i = i; j.sair?.("votacao"); },
  });
  j.aviso = (el) => {
    if (!servico.aviso || !servico.jaEnviou()) return;
    servico.aviso(el, () => j.sair?.(j.cena));
  };
  eu.j = j;
  eu.painel = j.painel;
  j.painel.desenhar();

  let primeira = true;
  const entrar = (nome, fn) => {
    j.cena = nome;
    mvRaiz.hidden = false;
    setModo(nome === "votacao" || nome === "revisao" ? "leve" : "normal");
    if (visual && !eu.figurantes) {
      eu.figurantes = ligarFigurantes({ modo: localStorage.getItem("hv-forcar-jogo") === "1" ? "intervalo" : "raf" });
    }
    const p = fn(cenaEl, j);
    // depois da 1ª tela, cada troca leva o topo da cena pra vista e o foco pro título
    if (!primeira) {
      const topo = cenaEl.getBoundingClientRect().top;
      if (topo < 0 || topo > innerHeight * 0.6) scrollTo({ top: scrollY + topo - 12, behavior: visual ? "smooth" : "auto" });
      cenaEl.querySelector("[tabindex='-1'], h2")?.focus({ preventScroll: true });
    }
    primeira = false;
    return p;
  };

  const cenas = {
    abertura: async () => {
      await abertura(cenaEl, j, eu);
      if (!ensaio) localStorage.setItem(VISTA, "1");
      primeira = false;
      return etapas.retomar() ? "revisao" : "votacao";
    },
    votacao: () => entrar("votacao", passo),
    revisao: () => entrar("revisao", revisao),
    enviado: () => entrar("enviado", enviado),
    final: () => entrar("final", final),
  };

  let inicio;
  if (servico.jaEnviou()) inicio = "enviado";
  else if (ensaio || !localStorage.getItem(VISTA)) inicio = "abertura";
  else inicio = etapas.retomar() ? "revisao" : "votacao";

  try {
    await rodarRoteiro(cenas, inicio, { controle: (c) => { eu.controle = c; } });
  } catch (e) {
    console.warn(e);
  }
}

// Abertura: cortina → intro → homenagem, com "Pular" sempre visível. Sem o visual, só o texto + "Começar".
async function abertura(cenaEl, j, eu) {
  pausar("jogo");
  try {
    if (!j.visual) return await aberturaSimples(cenaEl);
    const raiz = document.createElement("div");
    raiz.className = "abertura";
    raiz.setAttribute("role", "dialog");
    raiz.setAttribute("aria-modal", "true");
    raiz.setAttribute("aria-label", "Abertura do HV Awards 2026");
    raiz.innerHTML = `<button type="button" class="ab-pular">Pular</button>`;
    document.body.append(raiz);
    document.body.classList.add("abrindo");
    eu.overlay = raiz;
    const pular = raiz.querySelector(".ab-pular");
    pular.focus({ preventScroll: true });
    const pulou = new Promise((r) => {
      pular.addEventListener("click", r);
      raiz.addEventListener("keydown", (e) => { if (e.key === "Escape") r(); });
    });
    const seq = (async () => {
      await cortina(raiz);
      await intro(raiz);
      await homenagem(raiz);
    })();
    await Promise.race([seq, pulou]);
    raiz.classList.add("sai");
    await espera(450);
    raiz.remove();
    eu.overlay = null;
    document.body.classList.remove("abrindo");
  } finally {
    pausar("jogo", false);
  }
}

async function aberturaSimples(cenaEl) {
  const foto = await temFoto();
  cenaEl.innerHTML = `
    <section class="ab-simples" aria-labelledby="ab-tit">
      <p class="ab-antes">${esc(TITULO.antes)}</p>
      <h2 id="ab-tit" tabindex="-1">${esc(TITULO.nome)}</h2>
      ${INTRO.map((f) => `<p>${esc(typeof f === "string" ? f : f.texto)}</p>`).join("")}
      ${foto ? homenagemHtml() : ""}
      <button type="button" class="principal comecar">${esc(COMECAR)}</button>
    </section>`;
  await new Promise((r) => { cenaEl.querySelector(".comecar").onclick = r; });
}
