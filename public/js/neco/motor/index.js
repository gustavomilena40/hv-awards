// Motor da Neco: a porta única de tudo que é Neco no site (e em qualquer outra página).
//   - personagens: Neco (a do header) e Apresentadora (de cartola, da votação final)
//   - travessuras: o modo caos (uma ação ou cena "fundo" a cada 3–7 s) e as ações (laser, horda, chuva, carimbo…)
//   - vingança: cutucar a Neco demais vira o cerco
//   - cenas: Necos saindo de portais em volta de um alvo (fofoca, visita, avião…), via criarMotor()
//   - golpes: o índice do que ela sabe fazer (golpe(ator, "chama"), neco.golpe("soco")) e o clique (reagirAoClique)
// Tudo o que é ação também é cena do motor (tag "acao"). Ver LEIAME.md.

export { criarMotor, Ator, abrirPortal, retangulo } from "./motor.js";
export { CENAS } from "./cenas/index.js";
export { Neco } from "./personagem.js";
export { Apresentadora } from "./apresentadora.js";
export { ACOES, acao, reagir, reacoesDeVoto, comentarJa, motorDoSite, cenaDeAcao, ligarAcao, acaoLigada,
  reagirAoClique, CLIQUE } from "./acoes.js";
export { iniciar as iniciarTravessuras, setModo, usarNeco, comentar, travessurasLigadas, CAOS } from "./travessuras/catalogo.js";
export { cutucada, ligar as ligarFuria, plugarVinganca, vingancaLigada, vingancaAtiva } from "./vinganca/index.js";
export { GOLPES, golpe, listarGolpes, ligarGolpe, golpeLigado, duracaoGolpe, soltarEfeito } from "./golpes.js";
export { criarGaleria, galeriaPadrao, tapeteVivo, ligarDesfile, Passante, ANDARES, POSES } from "./galeria/index.js";
