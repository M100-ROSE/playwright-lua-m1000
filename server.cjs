"use strict";

// Servidor estático mínimo (sem dependências) para rodar o app e os testes.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.join(__dirname, "public");
const PORTA = Number(process.env.PORT || 4173);

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const servidor = http.createServer((req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const arquivo = path.join(RAIZ, caminho === "/" ? "index.html" : caminho);
  if (!arquivo.startsWith(RAIZ)) {
    res.writeHead(403).end("Proibido");
    return;
  }
  fs.readFile(arquivo, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Não encontrado");
      return;
    }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arquivo)] || "application/octet-stream" });
    res.end(conteudo);
  });
});

servidor.listen(PORTA, "127.0.0.1", () => {
  console.log(`Fases da Lua em http://127.0.0.1:${PORTA}`);
});
