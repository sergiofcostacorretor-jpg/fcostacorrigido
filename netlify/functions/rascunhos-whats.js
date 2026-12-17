// Lista e apaga os rascunhos do robô do WhatsApp. Só para quem está logado no Painel ADM:
// o painel manda o token de login do Firebase, e aqui conferimos com o Google antes de responder.
const https = require("https");
const { connectLambda, getStore } = require("@netlify/blobs");

// Chave pública do app Firebase (a mesma que já está no painel_adm.html; não é segredo).
const FIREBASE_WEB_KEY = "AIzaSyBo3zQ-yUNJ2Zk9d6jkEpslF-bsrFcRu8I";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, DELETE, OPTIONS", "Content-Type": "application/json; charset=utf-8" };

let ultimoLogin = "";
function loginValido(token) {
  return new Promise((resolve) => {
    if (!token) return resolve(false);
    const corpo = JSON.stringify({ idToken: token });
    const req = https.request("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_WEB_KEY,
      { method: "POST", timeout: 8000, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(corpo), "Referer": "https://fcostacorretor.com/painel_adm" } }, (res) => {
        let d = ""; res.on("data", (c) => d += c);
        res.on("end", () => { ultimoLogin = new Date().toISOString() + " google " + res.statusCode + (res.statusCode !== 200 ? " " + d.slice(0, 120).replace(/\s+/g, " ") : ""); try { const j = JSON.parse(d); resolve(res.statusCode === 200 && Array.isArray(j.users) && j.users.length > 0); } catch (e) { resolve(false); } });
      });
    req.on("timeout", () => req.destroy());
    req.on("error", () => resolve(false));
    req.write(corpo); req.end();
  });
}

exports.handler = async (event) => {
  const resp = (code, obj) => ({ statusCode: code, headers: CORS, body: JSON.stringify(obj) });
  if (event.httpMethod === "OPTIONS") return resp(200, {});
  // Diagnóstico sem login: só quantos rascunhos existem e o estado da última execução (sem conteúdo).
  if (event.httpMethod === "GET" && (event.queryStringParameters || {}).estado) {
    try {
      connectLambda(event);
      const loja = getStore({ name: "rascunhos-whats", consistency: "strong" });
      const { blobs } = await loja.list();
      const estado = await getStore({ name: "rascunhos-estado", consistency: "strong" }).get("ultimo", { type: "json" });
      return resp(200, { ok: true, quantos: blobs.length, ultimo: estado, login: ultimoLogin });
    } catch (e) { return resp(200, { ok: false, erro: e.message }); }
  }
  const h = event.headers || {};
  const token = String(h.authorization || h.Authorization || "").replace(/^Bearer\s+/i, "");
  if (!(await loginValido(token))) return resp(401, { ok: false, erro: "Faça login no painel." });

  connectLambda(event);
  const loja = getStore({ name: "rascunhos-whats", consistency: "strong" });
  if (event.httpMethod === "DELETE") {
    const id = String((event.queryStringParameters || {}).id || "").replace(/[^A-Za-z0-9_-]/g, "");
    if (id) await loja.delete(id);
    return resp(200, { ok: true });
  }
  const { blobs } = await loja.list();
  const lista = {};
  for (const b of blobs.slice(0, 50)) { const v = await loja.get(b.key, { type: "json" }); if (v) lista[b.key] = v; }
  return resp(200, { ok: true, rascunhos: lista });
};
