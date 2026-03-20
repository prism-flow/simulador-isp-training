// server.js — servidor local sem Netlify (Node 18+)
// Uso: OPENAI_API_KEY=sk-... node server.js
const http = require("http");
const fs   = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY || "";

const server = http.createServer(async (req, res) => {
  // POST /.netlify/functions/chat
  if (req.method === "POST" && req.url === "/.netlify/functions/chat") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", async () => {
      try {
        if (!API_KEY) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Defina a variável OPENAI_API_KEY antes de iniciar o servidor." }));
          return;
        }
        const { messages, model = "gpt-4o-mini", temperature = 0.6 } = JSON.parse(body || "{}");
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${API_KEY}` },
          body: JSON.stringify({ model, messages, temperature }),
        });
        const data = await resp.json();
        res.writeHead(resp.status, { "Content-Type": "application/json" });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Erro interno: " + err.message }));
      }
    });
    return;
  }

  // Serve index.html para qualquer GET
  if (req.method === "GET") {
    const filePath = path.join(__dirname, "index.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
    return;
  }

  res.writeHead(405);
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  if (!API_KEY) {
    console.warn("⚠️  OPENAI_API_KEY não definida. Defina antes de usar o chat.");
  }
});
