// Piadas do painel "Meus votos": quando a pessoa vota muitas vezes no mesmo indicado.
// Cada limite (3, 5 e "todas") solta uma piada só uma vez por indicado.
// ${nome} vira o nome do indicado.

// TODO Gustavo: piadas específicas por membro (id de MEMBROS). Quem é o "Isaac"? Não existe em MEMBROS.
export const ESPECIFICAS = {
  "nic-tchola": [
    "Mais um pro Nic? Ele vai ganhar por W.O., nya.",
    "O Nic tá pagando quanto por voto? Quero minha parte.",
  ],
  "chagas": ["Votando no Chagas? O \"qualquer um menos o Chagas\" ficou triste."],
  "gus-necoa-rc": ["Votando no Gus? Ele é meu fã, então pode."],
};

export const GENERICAS = {
  3: [
    "Já é o 3º voto pro ${nome}. Tá apaixonado, nya?",
    "${nome} de novo? Anotei no caderninho.",
    "3 votos pro ${nome}. Isso é amizade ou dívida?",
  ],
  5: [
    "5 votos pro ${nome}! Isso é um fã-clube, nya!",
    "${nome} pela 5ª vez. Vou avisar o grupo.",
    "Calma! O ${nome} não vai te dar desconto, nya.",
  ],
  todas: [
    "${nome} em TODAS? Isso é golpe de estado, nya!",
    "Votou no ${nome} em tudo. Inútil, inútil… mas respeito.",
  ],
};

export const LIMITES = [3, 5];

// Conta os votos por indicado e devolve a piada do limite que `ind` acabou de cruzar (ou null).
// ditas: Set de "ind:limite" já ditos (a função marca o novo).
export function piadaPara(escolhas, ind, nome, total, ditas, sortear = (l) => l[Math.floor(Math.random() * l.length)]) {
  const n = [...escolhas.values()].filter((v) => v === ind).length;
  const limite = n === total && total >= 3 ? "todas" : LIMITES.includes(n) ? n : null;
  if (!limite || ditas.has(`${ind}:${limite}`)) return null;
  ditas.add(`${ind}:${limite}`);
  const proprias = ESPECIFICAS[ind] ?? [];
  // no limite "todas" sempre a genérica; nos outros, a específica quando houver
  const lista = limite !== "todas" && proprias.length ? proprias : GENERICAS[limite];
  return sortear(lista).replaceAll("${nome}", nome);
}
