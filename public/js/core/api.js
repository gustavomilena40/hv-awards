// Chamadas às rotas /api.

async function req(url, { metodo = "GET", corpo, senha } = {}) {
  const headers = {};
  if (corpo) headers["content-type"] = "application/json";
  if (senha) headers["x-senha"] = senha;
  const r = await fetch(url, { method: metodo, headers, body: corpo && JSON.stringify(corpo) });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(dados.erro || `Erro ${r.status}`);
  return dados;
}

export const api = {
  estado: () => req("/api/estado"),
  preVotar: (categorias, substitui) => req("/api/pre-votar", { metodo: "POST", corpo: { categorias, substitui } }),
  votar: (votos, substitui, eleitor) => req("/api/votar", { metodo: "POST", corpo: { votos, substitui, eleitor } }),
  desfazer: (rodada, envios) => req("/api/desfazer", { metodo: "POST", corpo: { rodada, envios } }),
  resultado: (rodada, senha) => req(`/api/resultado?rodada=${rodada}`, { senha }),
  admin: (senha, acao, extra = {}) => req("/api/admin", { metodo: "POST", corpo: { senha, acao, ...extra } }),
};
