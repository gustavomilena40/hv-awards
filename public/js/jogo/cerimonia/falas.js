// Textos da cerimônia de votação. TODO Gustavo: aprovar/trocar (rascunho da Neco).
// ${nome} = nome do indicado; ${categoria} = título da categoria.

// Chegada da apresentadora, logo depois das cortinas (passa sozinha; ms = tempo na tela).
export const CHEGADA = [
  { texto: "Boa noite, boa noite! Bem-vindo, nya!", anim: "cats", ms: 1700 },
  { texto: "Esta é a etapa da escolha dos votos!", anim: "hit", ms: 1700 },
];

export const DESFILE = { titulo: "As categorias da noite", fala: "Olha só o que vem aí!", fim: "Vamos começar!" };

// Fala da Neco ao anunciar cada categoria (id → falas; sorteia uma).
export const ANUNCIO = {
  "neco-arc": ["A categoria mais importante da noite. Óbvio. Tem meu nome, nya."],
  "menor-sanidade": ["Quem aqui precisa de terapia? Todos. Mas quem MAIS?"],
  "mais-caotico": ["Caos é comigo. Vamos ver quem chega perto, nya."],
  "mais-dramatico": ["Preparem os lencinhos… e o drama!"],
  "maior-emocionado": ["Aquele que manda 'te amo' no segundo encontro, nya."],
  "mais-debochado": ["Risadinha de canto ativada. Quem é o rei do deboche?"],
  "mais-polemico": ["Cuidado: essa categoria dá briga no grupo."],
  "mais-aura": ["Aura +1000. Quem entra na sala e o ar muda?"],
  "energia-npc": ["'Olá, viajante.' Quem só repete as mesmas três falas?"],
  "especialista-em-nada": ["Sabe tudo de nada. Um gênio, nya."],
  "mais-iludido": ["Ele acha que vai dar certo. Sempre acha."],
  "mais-otaku": ["Dattebayo! Quem tem mais travesseiro de anime?"],
  "maior-protagonista": ["O mundo gira em torno dessa pessoa. Ela acha."],
  "vilao-do-ano": ["Tchan tchan tchaaan! O vilão do ano!"],
  "carrega-o-grupo": ["Quem carrega esse grupo nas costas? Deve doer, nya."],
  "desaparecido": ["Some o ano inteiro e volta só pra fofoca."],
  "maior-fofoqueiro": ["Shhh… essa é a categoria da fofoca. Conta tudo, nya."],
  "mais-mentiroso": ["Juro que essa categoria é séria. Mentira, nya."],
  "rei-dos-audios": ["Áudio de 7 minutos em 2x. Quem é o rei?"],
  "criminoso-de-figurinha": ["Figurinha proibida no grupo. Quem é o criminoso?"],
  "inimigo-do-portugues": ["Ezistem pessoas que escreve assim. Quem é, nya?"],
  "mais-esculachado": ["Coitadinho… ou coitadinha. Quem mais apanha no grupo?"],
  "uso-do-craude": ["Pergunta pro Craude quem usa mais o Craude, nya."],
  "mais-lascado": ["O ano foi difícil pra todo mundo. Pra um, foi MAIS."],
  "maior-gado": ["Muuu! A categoria do gado, nya!"],
  "mais-corno": ["Ai, ai… essa categoria dói. Chifre à vista, nya."],
  "drama-de-relacionamento": ["Novela das nove perdeu. Melhor drama de relacionamento!"],
  "briga-do-ano": ["Pipoca na mão: a melhor briga do ano!"],
  "pior-emprego": ["CLT, PC da firma travando… quem sofreu mais?"],
  "mais-gostoso": ["Ui! Essa é a categoria do calor, nya~"],
  "melhor-pulcha": ["Do Pulchaverso, só o mais forte sobrevive! Toca na lupa pra ver de perto."],
};
export const ANUNCIO_GENERICO = ["Próxima categoria, nya!", "E agora… ${categoria}!", "Atenção, plateia!"];

// Depois de confirmar um voto: por indicado (id) ou genérico.
export const VOTO = {
  "gus-necoa-rc": ["Votou no Gus? Ele que me trouxe pra cá, nya!"],
  "chagas": ["Chagas! Ele vai adorar saber. Ou não, nya."],
  "nic-tchola": ["Nic de novo no páreo! Anotado."],
  "meme-neco": ["Votou em MIM? Finalmente alguém com bom gosto!"],
  "meme-menos-chagas": ["Qualquer um menos o Chagas. Recado dado, nya."],
};
export const VOTO_GENERICO = [
  "${nome}! O público vai à loucura (o público sou eu).",
  "Anotado: ${nome}. Não conto pra ninguém. Talvez.",
  "${nome} em ${categoria}? Faz sentido, nya.",
  "Eita, ${nome}. Polêmico, nya…",
  "Voto pro ${nome} guardado no meu caderninho.",
  "${nome}! Que escolha, que escolha!",
];

// Gatilhos.
export const PULOU = ["Sem opinião? Covarde, nya.", "Pulou! Fica pra próxima.", "Nem eu sei quem escolher nessa."];
export const DEMOROU = [
  "Tá difícil, né? Escolhe com o coração, nya.",
  "Ô, decide aí! A cerimônia não espera.",
  "Posso escolher por você? Eu escolho eu.",
];
export const TROCAS = ["Muda, muda, muda… decide, nya!", "Indecisão nível Neco-Arc.", "Esse, aquele, esse… nya?!"];
export const BUSCA = ["Procurando alguém específico? Hmm, suspeito.", "Busca, busca… achou?"];
export const MEIO = ["Metade já foi! Bebe uma água, nya."];
export const ULTIMA = ["Última categoria! Capricha, nya."];
export const LACRAR = "LACRADO, NYA";
export const URNA = "Votos na urna! Ninguém mexe, nya.";
