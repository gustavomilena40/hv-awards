CREATE TABLE IF NOT EXISTS votos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rodada    TEXT NOT NULL,          -- 'pre' | 'final'
  categoria TEXT NOT NULL,
  indicado  TEXT,                   -- NULL na pré-votação
  envio     TEXT NOT NULL,          -- id de um envio (conta quantas pessoas votaram)
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS votos_rodada ON votos (rodada, categoria, indicado);

CREATE TABLE IF NOT EXISTS estado (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
INSERT OR IGNORE INTO estado VALUES ('fase', 'pre');        -- pre | pre_encerrada | aberta | encerrada | revelada
INSERT OR IGNORE INTO estado VALUES ('finalistas', '[]');   -- JSON com os ids das categorias oficiais

-- Quem votou na final (só o nome, nunca junto dos votos na tela do admin). As Functions criam sozinhas (TABELA_ELEITORES).
CREATE TABLE IF NOT EXISTS eleitores (
  envio     TEXT PRIMARY KEY,         -- o mesmo id de envio dos votos
  membro    TEXT NOT NULL,            -- id em MEMBROS (config.js)
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
