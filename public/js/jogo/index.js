// Votação final como cerimônia: abertura → chegada da apresentadora → desfile das categorias →
// votação em etapas → revisão (envelopes) → enviado (urna) → final.
//   montar(main, ctx, finalistas, { ensaio })   finalistas = oficiais(...) (já com as extras)
//   desmontar()                                  app.js chama antes de trocar de tela
//
// Quem já viu a abertura começa na votação (de onde parou, pelo rascunho); quem já enviou deste aparelho
// começa em "enviado". O voto é o mesmo de sempre: api.votar([{categoria, indicado}], meusEnvios("final")).
// #ensaio: amostra das CANDIDATAS, envio simulado, sem nenhuma chamada à API e sem gravar hv-envios-final.
//
// Storage: hv-abertura-vista (abertura vista), hv-rascunho-final (rascunho), hv-votos-final (o último envio,
// pro resumo "Meus votos" depois de recarregar), hv-modo-rapido (pula desfile, anúncios e entradas).
// No ensaio o rascunho fica no sessionStorage.
// Quem vota: logo depois do "Entrar" a pessoa escolhe o próprio nome (votacao/eleitor.js, hv-eleitor); vai no envio.
//
// Uma Neco só: durante o jogo a Neco do header some e a apresentadora de cartola (neco/motor/apresentadora)
// fica no palco preso no topo; ctx.neco, as travessuras e as reações passam a ser ela.

import { pararReacoes } from "./votacao/reacoes.js";
import { api } from "../core/api.js";
import { CANDIDATAS, MEMBROS, REVOTAR, oficiais, indicadosDe } from "../core/config.js";
import { esc, meusEnvios, guardarEnvios } from "../core/util.js";
import { pausar } from "../core/pausa.js";
import { espera } from "../engine/rng.js";
import { rodarRoteiro } from "../engine/roteiro.js";
import { setModo, usarNeco, Apresentadora, plugarVinganca, reagirAoClique } from "../neco/motor/index.js";
import { som } from "../engine/som.js";
import { desfazer, avisoEnvioAnterior } from "../telas/envios.js";
import { visualLigado, tokens } from "./modo.js";
import { criarEtapas } from "./votacao/etapas.js";
import { criarMeusVotos } from "./votacao/meus-votos.js";
import { passo } from "./votacao/passo.js";
import { revisao } from "./votacao/revisao.js";
import { enviado, final } from "./enviado.js";
import { ligarFigurantes } from "./figurantes.js";
import { galeriaPadrao } from "../neco/motor/galeria/index.js";
import { cortina } from "./abertura/cortina.js";
import { TITULO, INTRO, COMECAR } from "./abertura/falas.js";
import { chegada } from "./cerimonia/chegada.js";
import { desfile } from "./cerimonia/desfile.js";
import { criarComentarios } from "./cerimonia/comentarios.js";
import { fecharZoom } from "./votacao/zoom.js";
import { guardaEleitor, escolherEleitor } from "./votacao/eleitor.js";

const VISTA = "hv-abertura-vista";
const VOTOS = "hv-votos-final";
const RAPIDO = "hv-modo-rapido";
// já viu as categorias de REVOTAR (enviou depois da mudança ou já foi levado a revotar): não força de novo
const REVOTO = "hv-revoto-2"; // sobe o número quando REVOTAR ganha categoria nova

// Amostra do ensaio: 15 candidatas (1 a cada 2) + as 3 extras = 18, como na votação de verdade.
export const amostraEnsaio = () => oficiais(CANDIDATAS.filter((_, i) => i % 2 === 0).map((c) => c.id));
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
  a.vinganca?.desligar();
  pararReacoes();
  a.overlay?.remove();
  a.painel?.fechar();
  fecharZoom();
  usarNeco(null);
  setModo("caos");
  pausar("jogo", false);
  pausar("envio", false);
  document.body.classList.remove("no-jogo", "abrindo");
}

function servicoReal(ctx, quem) {
  const ler = () => { try { return JSON.parse(localStorage.getItem(VOTOS)); } catch { return null; } };
  return {
    async votar(votos, obj) {
      const r = await api.votar(votos, meusEnvios("final"), quem.ler());
      guardarEnvios("final", [r.envio]);
      localStorage.setItem(REVOTO, "1");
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
      <div class="palco-cer" hidden>
        <button type="button" class="pc-neco" aria-label="A apresentadora, Neco-Arc de cartola"><div class="spr"></div></button>
        <div class="balao pc-balao" aria-live="polite"></div>
        <button type="button" class="pc-rapido" aria-pressed="false" title="Pula as animações da cerimônia">⏩ Modo rápido</button>
      </div>
      <div class="jogo-cena"></div>
      <div class="mv-raiz" hidden></div>
    </div>`;
  document.body.classList.add("no-jogo");
  const cenaEl = main.querySelector(".jogo-cena");
  const mvRaiz = main.querySelector(".mv-raiz");
  const palco = main.querySelector(".palco-cer");

  // a apresentadora: a mesma class Neco, de cartola, no palco preso no topo
  const neco = new Apresentadora(palco, palco.querySelector(".spr"), palco.querySelector(".pc-balao"), { escala: () => 2 });
  // a vingança também é dela enquanto estiver no palco (cutucar demais → cerco); desligada no desmontar
  eu.vinganca = plugarVinganca(neco, {
    gatilho: palco.querySelector(".pc-neco"),
    aoCutucar: () => {
      if (reagirAoClique(neco)) return; // ~70%: um golpe nela mesma
      neco.tocar("hit");
      if (!neco.timerFala) neco.falarJa("Burakkyua! Sem encostar na apresentadora!", 2200);
      som("clique");
    },
  });
  usarNeco(neco);
  const jctx = { ...ctx, neco };
  const quem = guardaEleitor(ensaio);
  const servico = ensaio ? servicoEnsaio(jctx) : servicoReal(jctx, quem);
  main.querySelector(".faixa-ensaio a")?.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", location.pathname + location.search);
    ctx.recarregar();
  });

  const j = {
    ctx: jctx, etapas, servico, visual, ensaio, cena: null, sair: null,
    coment: criarComentarios(neco),
    get rapido() { return localStorage.getItem(RAPIDO) === "1"; },
    quem,
    nomeEleitor: () => MEMBROS.find((m) => m.id === quem.ler())?.nome ?? null,
  };
  const botaoRapido = palco.querySelector(".pc-rapido");
  const mostrarRapido = () => botaoRapido.setAttribute("aria-pressed", j.rapido);
  botaoRapido.onclick = () => {
    if (j.rapido) localStorage.removeItem(RAPIDO); else localStorage.setItem(RAPIDO, "1");
    mostrarRapido();
    if (eu.figurantes) galeriaPadrao().ligar(!j.rapido);
    neco.falarJa(j.rapido ? "Modo rápido: sem firula, nya." : "Show completo! Assim que eu gosto.", 2500);
  };
  mostrarRapido();
  j.painel = criarMeusVotos(mvRaiz, etapas, {
    neco,
    aoIr: (i) => { etapas.i = i; j.sair?.("votacao"); },
    aoLimpar: () => j.limpar(),
  });
  j.limpar = () => {
    etapas.limpar();
    j.painel.desenhar();
    neco.tocar("hit");
    neco.falarJa("Borracha! Tudo limpo, nya. Do começo!", 3000);
    j.sair?.("votacao");
  };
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
    palco.hidden = false;
    setModo(nome === "votacao" || nome === "revisao" ? "leve" : "normal");
    if (visual && !eu.figurantes) {
      eu.figurantes = ligarFigurantes({ modo: localStorage.getItem("hv-forcar-jogo") === "1" ? "intervalo" : "raf" });
      galeriaPadrao().ligar(!j.rapido); // modo rápido: as Necos passam, mas sem tiro ao alvo
    }
    const p = fn(cenaEl, j);
    // depois da 1ª tela, cada troca leva o topo da cena pra vista e o foco pro título
    if (!primeira) {
      // o palco da apresentadora fica preso no topo: a cena começa logo abaixo dele
      const folga = (palco.hidden ? 0 : palco.offsetHeight) + 8;
      const topo = cenaEl.getBoundingClientRect().top - folga;
      if (topo < 0 || topo > innerHeight * 0.5) scrollTo({ top: scrollY + topo, behavior: "auto" });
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
      if (!quem.ler()) return "quem"; // pulou a abertura antes de escolher o nome
      return etapas.retomar() ? "revisao" : "votacao";
    },
    // "Quem é você?" fora da abertura (pulou, voltou depois ou "trocar" na revisão)
    quem: () => entrar("quem", async (el) => {
      quem.gravar(await escolherEleitor(el, { membros: MEMBROS, atual: quem.ler() }));
      if (revoto >= 0) { etapas.i = revoto; revoto = -1; return "votacao"; }
      return etapas.retomar() ? "revisao" : "votacao";
    }),
    votacao: () => entrar("votacao", passo),
    revisao: () => entrar("revisao", revisao),
    enviado: () => entrar("enviado", enviado),
    final: () => entrar("final", final),
  };

  // Já enviou, mas uma categoria mudou depois (REVOTAR) e o voto dela não vale/não existe: volta direto nela,
  // com os outros votos preenchidos; o novo envio substitui o antigo.
  const enviados = !ensaio && servico.jaEnviou() && !localStorage.getItem(REVOTO) ? servico.votosEnviados?.() : null;
  let revoto = enviados
    ? etapas.cats.findIndex((c) => REVOTAR.includes(c) && !(enviados[c] && etapas.indicado(c, enviados[c])))
    : -1;
  let inicio;
  if (revoto >= 0) {
    localStorage.setItem(REVOTO, "1");
    etapas.preencher(enviados);
    etapas.i = revoto;
    neco.falarJa("Mudou categoria depois que você votou! Vota nela e manda de novo, nya.", 5000);
    inicio = quem.ler() ? "votacao" : "quem";
    if (inicio === "votacao") revoto = -1;
  } else if (servico.jaEnviou()) inicio = "enviado";
  // #abertura na URL: mostra a abertura de novo (pra rever a cerimônia)
  else if (ensaio || tokens().has("abertura") || !localStorage.getItem(VISTA)) inicio = "abertura";
  else if (!quem.ler()) inicio = "quem";
  else inicio = etapas.retomar() ? "revisao" : "votacao";

  try {
    await rodarRoteiro(cenas, inicio, { controle: (c) => { eu.controle = c; } });
  } catch (e) {
    console.warn(e);
  }
}

// Abertura (uma vez só): cortina fechada com "Entrar" → rufar de tambores → cortinas abrem → a Neco de cartola
// chega → as categorias correndo → direto na 1ª categoria.
// (A homenagem, jogo/abertura/homenagem.js, ficou pra cerimônia de premiação; o Gustavo pediu.)
// "Pular" sempre visível. Travessuras pausadas. Sem o visual, só o texto + "Começar".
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
      // logo depois do Entrar: quem é você? (só se ainda não escolheu neste aparelho)
      if (!j.quem.ler()) {
        const caixa = document.createElement("div");
        caixa.className = "ab-quem";
        raiz.append(caixa);
        j.quem.gravar(await escolherEleitor(caixa, { membros: MEMBROS }));
        caixa.remove();
      }
      const show = document.createElement("div");
      show.className = "ab-show";
      raiz.append(show);
      await chegada(show);
      await desfile(show, j);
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
  cenaEl.innerHTML = `
    <section class="ab-simples" aria-labelledby="ab-tit">
      <p class="ab-antes">${esc(TITULO.antes)}</p>
      <h2 id="ab-tit" tabindex="-1">${esc(TITULO.nome)}</h2>
      ${INTRO.map((f) => `<p>${esc(typeof f === "string" ? f : f.texto)}</p>`).join("")}
      <button type="button" class="principal comecar">${esc(COMECAR)}</button>
    </section>`;
  await new Promise((r) => { cenaEl.querySelector(".comecar").onclick = r; });
}
