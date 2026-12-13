# Motor da Neco

> **Filosofia:** este projeto escreve o motor web da Neco. O HV Awards é só um dos lugares que o usam.
> Toda função da biblioteca da Neco tem que ser **plugável** (encaixa em qualquer tela, cena ou personagem)
> e **desligável** (liga e desliga sem quebrar o resto). Isso vale para cenas, travessuras, vingança, personagens, sons e falas.
> Peça nova entra como algo registrável, com tags, chave de ligar/desligar e sem saber de votação, card ou categoria.

**Ainda acoplado (a desacoplar quando mexer):**
- o modo caos (`travessuras/catalogo.js`) é um só para a página e usa uma Neco por vez;
- as ações antigas recebem a Neco direto, em vez de receber a API do motor;
- o cerco da vingança ainda é uma tela própria, e não uma cena do motor.

## Liga / desliga

| Peça | Como |
|---|---|
| Uma cena | `m.ligar("fofoca", false)` · `m.ligar("fofoca")` · `m.ligada("fofoca")` |
| Todas as cenas de uma tag | `m.ligar({ tag: "voto" }, false)` |
| Uma ação antiga | `ligarAcao("laser", false)`: sai do modo caos e das reações |
| O modo caos inteiro | `travessurasLigadas(false)` |
| A vingança inteira | `vingancaLigada(false)`: cutucar vira só a reação normal, sem pose brava |
| A vingança numa Neco | `const v = plugarVinganca(neco, { gatilho, aoCutucar })` · `v.desligar()` |

Sobre a vingança:
- A Neco plugada por último é a que reage e fica brava.
- Ao desplugar, a vingança volta para a Neco anterior. Por exemplo, o header pluga a dele, a votação pluga a apresentadora e, ao sair da votação, volta para a do header.
- A fúria é uma só por navegador.

Tudo que é Neco mora aqui, com uma porta só: `js/neco/motor/index.js`.
Depende apenas de `js/engine/` e de `js/core/pausa.js`. Não conhece votação, card nem categoria.
CSS: `css/engine/sprite.css` e `css/neco/motor.css`. As ações antigas também usam `css/neco/travessuras.css`, e a vingança usa `vinganca.css`.

| Parte | Arquivos | O que é |
|---|---|---|
| Personagens | `personagem.js`, `apresentadora.js` | A Neco do header e a apresentadora de cartola (as tiras `-cartola`). |
| Ações | `acoes.js`, `travessuras/*` | Laser, horda, chuva, carimbo… O modo caos (`iniciarTravessuras`) sorteia uma a cada 6–14 s. |
| Vingança | `vinganca/*` | Quando alguém cutuca a Neco demais, começa o cerco. Plugável em qualquer Neco (`plugarVinganca`). |
| Cenas | `motor.js`, `ator.js`, `portal.js`, `alvo.js`, `cenas/*` | Necos saindo de portais em volta de um alvo: fofoca, visita, avião… |

## Usar numa página

```js
import { criarMotor } from "./js/neco/motor/index.js";

const m = await criarMotor({
  pausado: () => false,     // devolva true pra nada começar
  neco: () => minhaNeco,    // opcional: a Neco principal, pras ações antigas
  escala: () => 2,          // opcional: tamanho dos atores
  falas: { espiar: ["Hm?"] }, // opcional: troca as falas de uma cena
});

m.sortear(document.querySelector("h1"), { tags: ["festa"] }); // uma cena sorteada
m.rodar("fofoca", elemento, { nome: "Fulano" });               // uma cena pelo id
m.parar();                                                      // troca de tela: limpa tudo
```

- O **alvo** pode ser um elemento, um retângulo `{x, y, w, h}`, `"centro"` ou nada (aí ela escolhe um lugar qualquer da tela).
- `rodar` e `sortear` devolvem `{ id, fim }` ou `null`. Devolvem `null` quando a página está pausada ou quando já tem uma cena desse tipo rodando.
- Só roda uma cena grande por vez, mais uma `mini` ao mesmo tempo. O sorteio não repete a última cena. Toda cena tem um tempo máximo e o palco dela é apagado no fim.
- No site há um motor só, `motorDoSite()`. Ele já registra todas as ações como cenas com a tag `acao` (por exemplo, `rodar("laser")`).

## Tags

| Tag | Cenas |
|---|---|
| `voto` | Reação a um voto confirmado |
| `selecao` | Card selecionado (`espiar`) |
| `festa` | Comemoração em qualquer coisa |
| `travessura` | Entram no modo caos do site |
| `acao` | As ações antigas da Neco principal |
| `card` | Ações antigas que aceitam um card |

## Cena nova

```js
m.registrar({
  id: "oi", tags: ["festa"], ms: 2000, peso: 1,
  async rodar(api) {
    const a = api.ator();                     // Neco nova (api.ator({ cartola: true }) = de cartola)
    await a.surgir(api.r.cx, api.r.bottom);   // sai do chão por um portal
    await a.falar(api.fala(["Oi, {nome}!"]), 1000);
    await a.pular({ altura: 40 });
    await a.sumir();                          // afunda e fecha o portal
  },
});
```

Na cena, `api` traz:
- **Posição e tamanho:** `r` (o retângulo do alvo: `left`, `top`, `right`, `bottom`, `cx`, `cy`, `width`, `height`) e `esc`.
- **O alvo:** `nome`, `alvo` e `ctx`.
- **A Neco principal:** `neco`.
- **Para montar a cena:** `ator()`, `portal(x, y)`, `som(nome)`, `espera(ms)`, `confete()`, `treme()` e `fala(lista)`.

O ator tem:
- `surgir`, `sumir` e `tocar(anim)`;
- `pose(anim)`, que fica em loop;
- `falar`, `ir(x, y, {arco})`, `pular`, `voar([[x, y], …])`, `olhar` e `por`.

Animações disponíveis: as de `assets/neco/sprites.json` (geradas por `tools/build_assets.py` e `tools/build_cartola.py`).

Para ver tudo funcionando: `neco-motor.html`, a vitrine com um botão por cena. O teste é `teste-motor.html`.
