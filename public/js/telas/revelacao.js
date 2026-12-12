// Revelação: categoria por categoria, com envelope, entrada da Neco e placar.

import { categoria, indicadosDe, fotoDe } from "../core/config.js";
import { api } from "../core/api.js";
import { aplicar, duracao } from "../engine/sprite.js";
import { som } from "../engine/som.js";
import { esc } from "../core/util.js";

export async function montar(main, ctx, senha) {
  ctx.header("Revelação dos vencedores", "A Neco abriu os envelopes. Segura o coração.");
  ctx.neco.falar("Tcham tcham tcham!");
  main.innerHTML = `<div class="aviso"><p>Abrindo os envelopes…</p></div>`;
  let dados;
  try {
    dados = await api.resultado("final", senha);
  } catch (e) {
    main.innerHTML = `<div class="aviso"><h2>Ainda não</h2><p>${esc(e.message)}</p></div>`;
    return;
  }
  const cats = dados.finalistas;
  let i = 0;

  const membro = (cat, ind) => indicadosDe(cat).find((m) => m.id === ind) ?? { id: ind, nome: ind };
  const nomeDe = (cat, ind) => membro(cat, ind).nome;
  const foto = (cat, ind, cls) => {
    const f = fotoDe(membro(cat, ind));
    return f ? `<img class="${cls}" src="${f}" alt="">` : "";
  };

  function mostrar() {
    const cat = cats[i];
    const placar = dados.placar[cat] ?? [];
    const max = placar[0]?.votos ?? 0;
    const vencedores = placar.filter((p) => p.votos === max && max > 0);
    main.innerHTML = `
      <div class="rev">
        <p class="rev-n">Categoria ${i + 1} de ${cats.length}</p>
        <p class="rev-e">E o prêmio de</p>
        <h2 class="rev-cat">${esc(categoria(cat)?.titulo ?? cat)}</h2>
        <p class="rev-vai">vai para…</p>
        <button class="principal abrir">Abrir envelope</button>
        <div class="rev-palco" hidden>
          <div class="rev-cena">
            <div class="estatueta-rev"><div class="spr ouro"></div><div class="pedestal"></div></div>
            <div class="spr neco-rev"></div>
          </div>
          <div class="vencedor" hidden>
            ${vencedores.length === 0
              ? `<strong>Ninguém votou</strong><span>A Neco leva a estatueta pra casa.</span>`
              : `<div class="fotos-venc">${vencedores.map((v) => foto(cat, v.indicado, "foto-venc")).join("")}</div>
                 <strong>${vencedores.map((v) => esc(nomeDe(cat, v.indicado))).join(" e ")}</strong>
                 <span>${vencedores.length > 1 ? "Empate! · " : "Winning! · "}${max} voto${max === 1 ? "" : "s"}</span>`}
          </div>
          <ol class="placar" hidden>
            ${placar.map((p) => `
              <li>${foto(cat, p.indicado, "foto-mini") || "<span></span>"}<span class="nome">${esc(nomeDe(cat, p.indicado))}</span>
                <span class="barra-voto"><span style="--p:${max ? (p.votos / max) * 100 : 0}%"></span></span>
                <span class="qtd">${p.votos}</span></li>`).join("")}
          </ol>
        </div>
        <nav class="rev-nav">
          <button class="secundario ant" ${i === 0 ? "disabled" : ""}>Anterior</button>
          <button class="secundario prox" ${i === cats.length - 1 ? "disabled" : ""}>Próxima categoria</button>
        </nav>
      </div>`;
    const palco = main.querySelector(".rev-palco");
    aplicar(main.querySelector(".ouro"), "idle", 2);
    main.querySelector(".ant").onclick = () => { i--; mostrar(); };
    main.querySelector(".prox").onclick = () => { i++; mostrar(); };
    main.querySelector(".abrir").onclick = (ev) => {
      ev.target.hidden = true;
      palco.hidden = false;
      som("entrada");
      const neco = main.querySelector(".neco-rev");
      const t = aplicar(neco, "entrance", 3, { vezes: 1 });
      setTimeout(() => {
        aplicar(neco, "idle", 3);
        main.querySelector(".vencedor").hidden = false;
        main.querySelector(".placar").hidden = false;
        if (vencedores.length) som("vencedor");
        ctx.neco.falarJa(vencedores.length ? "Winning!" : "Ninguém? Então é minha, nya!", 3000);
      }, Math.min(t, duracao("entrance")));
    };
    scrollTo({ top: main.offsetTop - 8, behavior: "smooth" });
  }

  if (!cats.length) {
    main.innerHTML = `<div class="aviso"><h2>Sem categorias</h2><p>Nenhuma categoria oficial foi definida.</p></div>`;
    return;
  }
  mostrar();
}
