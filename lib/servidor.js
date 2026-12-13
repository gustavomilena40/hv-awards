// Utilidades das Functions (fora de functions/ pra não virar rota).

import { CANDIDATAS, MAX_PRE } from "../public/js/core/config.js";

export const ID = /^[a-z0-9-]{1,40}$/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Lista de ids de envio válida (até 20). Devolve null se algum for inválido.
export function listaEnvios(v) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > 20 || v.some((e) => typeof e !== "string" || !UUID.test(e))) return null;
  return [...new Set(v)];
}
export const apagarEnvios = (db, rodada, envios) =>
  envios.map((e) => db.prepare("DELETE FROM votos WHERE rodada = ? AND envio = ?").bind(rodada, e));

// Identificação de quem votou na final (tabela própria, criada na hora: o banco no ar já existe).
export const TABELA_ELEITORES = "CREATE TABLE IF NOT EXISTS eleitores (envio TEXT PRIMARY KEY, membro TEXT NOT NULL, " +
  "criado_em TEXT NOT NULL DEFAULT (datetime('now')))";
export const criarEleitores = (db) => db.prepare(TABELA_ELEITORES);
export const apagarEleitores = (db, envios) =>
  [criarEleitores(db), ...envios.map((e) => db.prepare("DELETE FROM eleitores WHERE envio = ?").bind(e))];
// Quem já votou (membro → quantos envios), sem os votos.
export async function quemVotou(db) {
  await criarEleitores(db).run();
  const { results } = await db.prepare("SELECT membro, COUNT(*) AS envios FROM eleitores GROUP BY membro").all();
  return results;
}

// Todos os envios de uma rodada, mais novos primeiro: { envio, quando, itens: [[categoria, indicado]] }
export async function listarEnvios(db, rodada) {
  const { results } = await db.prepare(
    "SELECT envio, MIN(criado_em) AS quando, GROUP_CONCAT(categoria || ':' || COALESCE(indicado, ''), ',') AS itens " +
    "FROM votos WHERE rodada = ? GROUP BY envio ORDER BY quando DESC").bind(rodada).all();
  return results.map((r) => ({ envio: r.envio, quando: r.quando, itens: r.itens.split(",").map((x) => x.split(":")) }));
}
export const FASES = ["pre", "pre_encerrada", "aberta", "encerrada", "revelada"];

export const json = (dados, status = 200) => new Response(JSON.stringify(dados), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
export const erro = (mensagem, status = 400) => json({ erro: mensagem }, status);

export async function corpo(request) {
  const texto = await request.text();
  if (texto.length > 20000) return null;
  try { return JSON.parse(texto); } catch { return null; }
}

export async function lerEstado(db) {
  const { results } = await db.prepare("SELECT chave, valor FROM estado").all();
  const m = Object.fromEntries(results.map((r) => [r.chave, r.valor]));
  return { fase: m.fase ?? "pre", finalistas: JSON.parse(m.finalistas ?? "[]") };
}

export const gravar = (db, chave, valor) =>
  db.prepare("INSERT INTO estado (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor")
    .bind(chave, valor);

export function senhaOk(env, s) {
  const certa = env.ADMIN_SENHA;
  if (!certa || typeof s !== "string" || s.length !== certa.length) return false;
  let d = 0;
  for (let i = 0; i < s.length; i++) d |= s.charCodeAt(i) ^ certa.charCodeAt(i);
  return d === 0;
}

// Ranking das 30 candidatas (zeros incluídos), mais votadas primeiro.
export async function rankingPre(db) {
  const { results } = await db.prepare(
    "SELECT categoria, COUNT(*) AS votos FROM votos WHERE rodada = 'pre' GROUP BY categoria").all();
  const v = Object.fromEntries(results.map((r) => [r.categoria, r.votos]));
  return CANDIDATAS.map((c, i) => ({ categoria: c.id, votos: v[c.id] ?? 0, i }))
    .sort((a, b) => b.votos - a.votos || a.i - b.i)
    .map(({ categoria, votos }) => ({ categoria, votos }));
}

// Placar da final: { categoria: [{ indicado, votos }] }, mais votado primeiro.
export async function placarFinal(db) {
  const { results } = await db.prepare(
    "SELECT categoria, indicado, COUNT(*) AS votos FROM votos WHERE rodada = 'final' GROUP BY categoria, indicado ORDER BY votos DESC").all();
  const placar = {};
  for (const r of results) (placar[r.categoria] ??= []).push({ indicado: r.indicado, votos: r.votos });
  return placar;
}

export async function envios(db, rodada) {
  const r = await db.prepare("SELECT COUNT(DISTINCT envio) AS n FROM votos WHERE rodada = ?").bind(rodada).first();
  return r?.n ?? 0;
}

export { CANDIDATAS, MAX_PRE };
