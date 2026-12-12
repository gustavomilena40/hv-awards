// Categorias candidatas e membros. As Functions importam este mesmo arquivo.

const lista = (grupo, titulos) => titulos.map(([id, titulo]) => ({ id, titulo, grupo }));

export const GRUPOS = ["Personalidade", "Grupo", "Vida"];
export const MAX_PRE = 15;

// Membros do grupo (indicados). Gerado por tools/build_fotos.py a partir da pasta membros/.
export const MEMBROS = [
  {"id": "alan", "nome": "Alan", "foto": "assets/membros/alan.jpg"},
  {"id": "andressa", "nome": "Andressa", "foto": "assets/membros/andressa.jpg"},
  {"id": "boleo", "nome": "Boleo", "foto": "assets/membros/boleo.jpg"},
  {"id": "caminhao", "nome": "Caminhão", "foto": "assets/membros/caminhao.jpg"},
  {"id": "chagas", "nome": "Chagas", "foto": "assets/membros/chagas.jpg"},
  {"id": "esu", "nome": "Esu", "foto": "assets/membros/esu.jpg"},
  {"id": "fran", "nome": "Fran", "foto": "assets/membros/fran.jpg"},
  {"id": "geo-namorado-da-paula", "nome": "Geo namorado da paula", "foto": "assets/membros/geo-namorado-da-paula.jpg"},
  {"id": "gui-rola-fina", "nome": "Gui rola fina", "foto": "assets/membros/gui-rola-fina.jpg"},
  {"id": "gus-necoa-rc", "nome": "Gus Neco-Arc", "foto": "assets/membros/gus-necoa-rc.jpg"},
  {"id": "naike", "nome": "Naike", "foto": "assets/membros/naike.jpg"},
  {"id": "nic-tchola", "nome": "Nic tchola", "foto": "assets/membros/nic-tchola.jpg"},
  {"id": "paukla", "nome": "Paukla", "foto": "assets/membros/paukla.jpg"},
  {"id": "picaro", "nome": "Picaro", "foto": "assets/membros/picaro.jpg"},
  {"id": "pulcha", "nome": "Pulcha", "foto": "assets/membros/pulcha.jpg"},
  {"id": "rania", "nome": "Rania", "foto": "assets/membros/rania.jpg"},
  {"id": "ric", "nome": "Ric", "foto": "assets/membros/ric.jpg"},
  {"id": "viska", "nome": "Viska", "foto": "assets/membros/viska.jpg"},
];

export const CANDIDATAS = [
  ...lista("Personalidade", [
    ["neco-arc", "Membro mais Neco-Arc"],
    ["menor-sanidade", "Menor sanidade mental"],
    ["mais-caotico", "Mais caótico / porra-louca"],
    ["mais-dramatico", "Mais dramático"],
    ["maior-emocionado", "Maior emocionado"],
    ["mais-debochado", "Mais debochado"],
    ["mais-polemico", "Mais polêmico"],
    ["mais-aura", "Mais aura"],
    ["energia-npc", "Mais energia de NPC"],
    ["especialista-em-nada", "Maior especialista em absolutamente nada"],
    ["mais-iludido", "Mais iludido"],
    ["mais-otaku", "Mais otaku"],
  ]),
  ...lista("Grupo", [
    ["maior-protagonista", "Maior protagonista"],
    ["vilao-do-ano", "Maior vilão do ano"],
    ["carrega-o-grupo", "Carrega o grupo nas costas"],
    ["desaparecido", "Desaparecido que só volta na fofoca"],
    ["maior-fofoqueiro", "Maior fofoqueiro"],
    ["mais-mentiroso", "Mais mentiroso"],
    ["rei-dos-audios", "Rei dos áudios"],
    ["criminoso-de-figurinha", "Maior criminoso de figurinha"],
    ["inimigo-do-portugues", "Maior inimigo do português"],
    ["mais-esculachado", "Mais esculachado do grupo"],
    ["uso-do-craude", "Maior uso do Craude"],
  ]),
  ...lista("Vida", [
    ["mais-lascado", "Mais lascado do ano"],
    ["maior-gado", "Maior gado"],
    ["mais-corno", "Mais corno"],
    ["drama-de-relacionamento", "Melhor drama de relacionamento"],
    ["briga-do-ano", "Melhor briga do ano"],
    ["pior-emprego", "Pior emprego / pior PC da firma"],
    ["mais-gostoso", "Membro mais gostoso do ano"],
  ]),
];

// Indicados próprios de uma categoria (texto livre). Sem entrada aqui, vale MEMBROS.
// Ex.: "briga-do-ano": [{ id: "briga-do-churrasco", nome: "A briga do churrasco" }],
export const INDICADOS_PROPRIOS = {
  // "briga-do-ano": [],
  // "drama-de-relacionamento": [],
  // Gerado por: python tools/build_fotos.py ../Pulchaverso pulchaverso --grande 900 (zoom = foto grande, só no zoom)
  "melhor-pulcha": [
    { id: "cavalinho-rabaixado", nome: "Cavalinho rabaixado", foto: "assets/pulchaverso/cavalinho-rabaixado.jpg", zoom: "assets/pulchaverso/grande/cavalinho-rabaixado.jpg" },
    { id: "elefante", nome: "Elefante", foto: "assets/pulchaverso/elefante.jpg", zoom: "assets/pulchaverso/grande/elefante.jpg" },
    { id: "eva", nome: "Eva", foto: "assets/pulchaverso/eva.jpg", zoom: "assets/pulchaverso/grande/eva.jpg" },
    { id: "mongol", nome: "Mongol", foto: "assets/pulchaverso/mongol.jpg", zoom: "assets/pulchaverso/grande/mongol.jpg" },
    { id: "pastor", nome: "Pastor", foto: "assets/pulchaverso/pastor.jpg", zoom: "assets/pulchaverso/grande/pastor.jpg" },
    { id: "pulcha-genderbender", nome: "Pulcha genderbender", foto: "assets/pulchaverso/pulcha-genderbender.jpg", zoom: "assets/pulchaverso/grande/pulcha-genderbender.jpg" },
    { id: "pulcha-gnomo", nome: "Pulcha gnomo", foto: "assets/pulchaverso/pulcha-gnomo.jpg", zoom: "assets/pulchaverso/grande/pulcha-gnomo.jpg" },
  ],
};

// Categorias extras: fora da pré-votação, sempre entram na votação final (no fim).
export const EXTRAS = [
  { id: "melhor-pulcha", titulo: "Membro mais forte do Pulchaverso", grupo: "Extra" },
];

// Categorias da votação final: as finalistas da pré + as extras.
export const oficiais = (finalistas) => [...finalistas, ...EXTRAS.map((c) => c.id)];

export const categoria = (id) => CANDIDATAS.find((c) => c.id === id) ?? EXTRAS.find((c) => c.id === id);
// Opções meme por categoria (somadas aos indicados). ids com prefixo "meme-", que caibam em /^[a-z0-9-]{1,40}$/.
// Sem foto, a opção usa FOTO_MEME (a Neco). Exemplo:
//   "vilao-do-ano": [
//     { id: "meme-menos-chagas", nome: "Qualquer um menos o Chagas" },
//     { id: "meme-neco", nome: "A própria Neco", foto: "assets/neco/meme-padrao.png" },
//   ],
// TODO Gustavo: quais categorias recebem "Qualquer um menos o Chagas", a Neco e os outros memes.
export const MEMES = {};

export const FOTO_MEME = "assets/neco/meme-padrao.png";
export const ehMeme = (id) => id.startsWith("meme-");
// Foto de um indicado: a própria, a da Neco pra meme sem foto, ou null.
export const fotoDe = (m) => m.foto ?? (ehMeme(m.id) ? FOTO_MEME : null);

export const indicadosDe = (id) => [
  ...(INDICADOS_PROPRIOS[id]?.length ? INDICADOS_PROPRIOS[id] : MEMBROS),
  ...(MEMES[id] ?? []),
];
