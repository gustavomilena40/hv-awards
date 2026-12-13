// Categorias candidatas e membros. As Functions importam este mesmo arquivo.

const lista = (grupo, titulos) => titulos.map(([id, titulo]) => ({ id, titulo, grupo }));

export const GRUPOS = ["Personalidade", "Grupo", "Vida"];
export const MAX_PRE = 15;

// Membros do grupo (indicados). Gerado por tools/build_fotos.py a partir da pasta membros/.
export const MEMBROS = [
  {"id": "alan", "nome": "Alan", "foto": "assets/membros/alan.jpg"},
  {"id": "allef", "nome": "Allef", "foto": "assets/membros/allef.jpg"},
  {"id": "andressa", "nome": "Andressa", "foto": "assets/membros/andressa.jpg"},
  {"id": "boleo", "nome": "Boleo", "foto": "assets/membros/boleo.jpg"},
  {"id": "camelcase", "nome": "_CAMELCASE)", "foto": "assets/membros/camelcase.jpg"},
  {"id": "caminhao", "nome": "Caminhão", "foto": "assets/membros/caminhao.jpg"},
  {"id": "chagas", "nome": "Chagas", "foto": "assets/membros/chagas.jpg"},
  {"id": "esu", "nome": "Esu", "foto": "assets/membros/esu.jpg"},
  {"id": "fran", "nome": "Fran", "foto": "assets/membros/fran.jpg"},
  {"id": "geo-namorado-da-paula", "nome": "Geo namorado da paula", "foto": "assets/membros/geo-namorado-da-paula.jpg"},
  {"id": "gui-rola-fina", "nome": "Gui rola fina", "foto": "assets/membros/gui-rola-fina.jpg"},
  {"id": "guilao", "nome": "Guilão", "foto": "assets/membros/guilao.jpg"},
  {"id": "gus-necoa-rc", "nome": "Gus Neco-Arc", "foto": "assets/membros/gus-necoa-rc.jpg"},
  {"id": "ian", "nome": "Ian", "foto": "assets/membros/ian.jpg"},
  {"id": "isaac", "nome": "Isaac", "foto": "assets/membros/isaac.jpg"},
  {"id": "iury", "nome": "Iury", "foto": "assets/membros/iury.jpg"},
  {"id": "jpg", "nome": "JPG", "foto": "assets/membros/jpg.jpg"},
  {"id": "jv", "nome": "JV", "foto": "assets/membros/jv.jpg"},
  {"id": "lopes", "nome": "Lopes", "foto": "assets/membros/lopes.jpg"},
  {"id": "mabel", "nome": "Mabel", "foto": "assets/membros/mabel.jpg"},
  {"id": "naike", "nome": "Naike", "foto": "assets/membros/naike.jpg"},
  {"id": "nic-tchola", "nome": "Nic", "foto": "assets/membros/nic-tchola.jpg"},
  {"id": "paukla", "nome": "Paula", "foto": "assets/membros/paukla.jpg"},
  {"id": "pedrusto", "nome": "Pedrusto", "foto": "assets/membros/pedrusto.jpg"},
  {"id": "picaro", "nome": "Picaro", "foto": "assets/membros/picaro.jpg"},
  {"id": "pulcha", "nome": "Pulcha", "foto": "assets/membros/pulcha.jpg"},
  {"id": "rania", "nome": "Rania", "foto": "assets/membros/rania.jpg"},
  {"id": "ric", "nome": "Ric", "foto": "assets/membros/ric.jpg"},
  {"id": "saulo", "nome": "Saulo", "foto": "assets/membros/saulo.jpg"},
  {"id": "viska", "nome": "Viska", "foto": "assets/membros/viska.jpg"},
  {"id": "ze", "nome": "Zé", "foto": "assets/membros/ze.jpg"},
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
    ["briga-do-ano", "Maior briga do ano"],
    ["pior-emprego", "Pior emprego / pior PC da firma"],
    ["mais-gostoso", "Membro mais gostoso do ano"],
  ]),
];

// Indicados próprios de uma categoria (texto livre). Sem entrada aqui, vale MEMBROS.
// Ex.: "briga-do-ano": [{ id: "briga-do-churrasco", nome: "A briga do churrasco" }],
export const INDICADOS_PROPRIOS = {
  // as brigas que o grupo escolheu (fotos: public/assets/brigas, os lados lado a lado; desc: do que foi a briga)
  "briga-do-ano": [
    { id: "jv-x-chagas", nome: "JV x Chagas", desc: "Quem é mais fudido", foto: "assets/brigas/jv-x-chagas.jpg" },
    { id: "nic-x-esu", nome: "Nic x Esu", desc: "Mãe solteira", foto: "assets/brigas/nic-x-esu.jpg" },
    { id: "hv-x-isaac", nome: "HV x Isaac", desc: "O relacionamento abusivo dele", foto: "assets/brigas/hv-x-isaac.jpg" },
    { id: "nic-x-isaac-paula", nome: "Nic x Isaac e Paula", desc: "Ter veículo", foto: "assets/brigas/nic-x-isaac-paula.jpg" },
  ],
  // "drama-de-relacionamento": [],
  // Gerado por: python tools/build_fotos.py ../Pulchaverso pulchaverso --grande 900 (zoom = foto grande, só no zoom)
  "melhor-pulcha": [
    {"id": "cavalinho-rabaixado", "nome": "Cavalinho rabaixado", "foto": "assets/pulchaverso/cavalinho-rabaixado.jpg", "zoom": "assets/pulchaverso/grande/cavalinho-rabaixado.jpg"},
    {"id": "chagas-abapiru", "nome": "Chagas abapiru", "foto": "assets/pulchaverso/chagas-abapiru.jpg", "zoom": "assets/pulchaverso/grande/chagas-abapiru.jpg"},
    {"id": "elefante", "nome": "Elefante", "foto": "assets/pulchaverso/elefante.jpg", "zoom": "assets/pulchaverso/grande/elefante.jpg"},
    {"id": "encontro-multivesao-pulchaverso", "nome": "Encontro multiversão Pulchaverso", "foto": "assets/pulchaverso/encontro-multivesao-pulchaverso.jpg", "zoom": "assets/pulchaverso/grande/encontro-multivesao-pulchaverso.jpg"},
    {"id": "eva", "nome": "Eva", "foto": "assets/pulchaverso/eva.jpg", "zoom": "assets/pulchaverso/grande/eva.jpg"},
    {"id": "familia-alin-mib", "nome": "Familia alin mib", "foto": "assets/pulchaverso/familia-alin-mib.jpg", "zoom": "assets/pulchaverso/grande/familia-alin-mib.jpg"},
    {"id": "familia-minhoca", "nome": "Familia minhoca", "foto": "assets/pulchaverso/familia-minhoca.jpg", "zoom": "assets/pulchaverso/grande/familia-minhoca.jpg"},
    {"id": "familia-pulcha-cavalinho", "nome": "Familia pulcha cavalinho", "foto": "assets/pulchaverso/familia-pulcha-cavalinho.jpg", "zoom": "assets/pulchaverso/grande/familia-pulcha-cavalinho.jpg"},
    {"id": "gus-medico-judeu", "nome": "Gus médico judeu", "foto": "assets/pulchaverso/gus-medico-judeu.jpg", "zoom": "assets/pulchaverso/grande/gus-medico-judeu.jpg"},
    {"id": "mongol", "nome": "Mongol", "foto": "assets/pulchaverso/mongol.jpg", "zoom": "assets/pulchaverso/grande/mongol.jpg"},
    {"id": "myn-porco", "nome": "Myn porco", "foto": "assets/pulchaverso/myn-porco.jpg", "zoom": "assets/pulchaverso/grande/myn-porco.jpg"},
    {"id": "pastor", "nome": "Pastor", "foto": "assets/pulchaverso/pastor.jpg", "zoom": "assets/pulchaverso/grande/pastor.jpg"},
    {"id": "paula-x-neco-a-vinganca", "nome": "Paula x neco a vingança", "foto": "assets/pulchaverso/paula-x-neco-a-vinganca.jpg", "zoom": "assets/pulchaverso/grande/paula-x-neco-a-vinganca.jpg"},
    {"id": "paula-x-nexo", "nome": "Paula X Neco", "foto": "assets/pulchaverso/paula-x-nexo.jpg", "zoom": "assets/pulchaverso/grande/paula-x-nexo.jpg"},
    {"id": "pulcha-criaturinha", "nome": "Pulcha criaturinha", "foto": "assets/pulchaverso/pulcha-criaturinha.jpg", "zoom": "assets/pulchaverso/grande/pulcha-criaturinha.jpg"},
    {"id": "pulcha-devorador-de-mundos", "nome": "Pulcha devorador de mundos", "foto": "assets/pulchaverso/pulcha-devorador-de-mundos.jpg", "zoom": "assets/pulchaverso/grande/pulcha-devorador-de-mundos.jpg"},
    {"id": "pulcha-eelfantao-comendo-um-patrao", "nome": "Pulcha elefantão comendo um patrão", "foto": "assets/pulchaverso/pulcha-eelfantao-comendo-um-patrao.jpg", "zoom": "assets/pulchaverso/grande/pulcha-eelfantao-comendo-um-patrao.jpg"},
    {"id": "pulcha-elefante1", "nome": "Pulcha elefante1", "foto": "assets/pulchaverso/pulcha-elefante1.jpg", "zoom": "assets/pulchaverso/grande/pulcha-elefante1.jpg"},
    {"id": "pulcha-elefante2", "nome": "Pulcha elefante2", "foto": "assets/pulchaverso/pulcha-elefante2.jpg", "zoom": "assets/pulchaverso/grande/pulcha-elefante2.jpg"},
    {"id": "pulcha-gatinho", "nome": "Pulcha gatinho", "foto": "assets/pulchaverso/pulcha-gatinho.jpg", "zoom": "assets/pulchaverso/grande/pulcha-gatinho.jpg"},
    {"id": "pulcha-genderbender", "nome": "Pulcha genderbender", "foto": "assets/pulchaverso/pulcha-genderbender.jpg", "zoom": "assets/pulchaverso/grande/pulcha-genderbender.jpg"},
    {"id": "pulcha-gnomo", "nome": "Pulcha gnomo", "foto": "assets/pulchaverso/pulcha-gnomo.jpg", "zoom": "assets/pulchaverso/grande/pulcha-gnomo.jpg"},
    {"id": "pulcha-hornitorinco", "nome": "Pulcha hornitorinco", "foto": "assets/pulchaverso/pulcha-hornitorinco.jpg", "zoom": "assets/pulchaverso/grande/pulcha-hornitorinco.jpg"},
    {"id": "pulcha-kakapo", "nome": "Pulcha kakapo", "foto": "assets/pulchaverso/pulcha-kakapo.jpg", "zoom": "assets/pulchaverso/grande/pulcha-kakapo.jpg"},
    {"id": "pulcha-mc-ratoao", "nome": "Pulcha mc ratoão", "foto": "assets/pulchaverso/pulcha-mc-ratoao.jpg", "zoom": "assets/pulchaverso/grande/pulcha-mc-ratoao.jpg"},
    {"id": "pulcha-possuido", "nome": "Pulcha possuído", "foto": "assets/pulchaverso/pulcha-possuido.jpg", "zoom": "assets/pulchaverso/grande/pulcha-possuido.jpg"},
    {"id": "pulcha-rabaixado", "nome": "Pulcha rabaixado", "foto": "assets/pulchaverso/pulcha-rabaixado.jpg", "zoom": "assets/pulchaverso/grande/pulcha-rabaixado.jpg"},
    {"id": "pulcha-sul-africano", "nome": "Pulcha sul africano", "foto": "assets/pulchaverso/pulcha-sul-africano.jpg", "zoom": "assets/pulchaverso/grande/pulcha-sul-africano.jpg"},
  ],
};

// Categorias extras: fora da pré-votação, sempre entram na votação final (no fim).
export const EXTRAS = [
  // multipla: vota em quantos quiser (cada um vira uma linha do envio; o placar vira o ranking)
  { id: "melhor-ragebaiter", titulo: "Maior ragebaiter", grupo: "Extra" },
  { id: "maior-brigao", titulo: "Maior brigão", grupo: "Extra" },
  { id: "melhor-pulcha", titulo: "Membro mais forte do Pulchaverso", grupo: "Extra", multipla: true },
];

// Categorias da votação final: as finalistas da pré + as extras.
export const oficiais = (finalistas) => [...finalistas, ...EXTRAS.map((c) => c.id)];

// Categorias que mudaram depois que a votação final abriu (opções novas ou categoria nova): quem já enviou
// volta direto nelas, com os outros votos preenchidos, e reenvia (substitui o envio antigo).
export const REVOTAR = ["briga-do-ano", "melhor-ragebaiter", "maior-brigao"];
export const categoria = (id) => CANDIDATAS.find((c) => c.id === id) ?? EXTRAS.find((c) => c.id === id);
export const ehMultipla = (id) => !!categoria(id)?.multipla;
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
