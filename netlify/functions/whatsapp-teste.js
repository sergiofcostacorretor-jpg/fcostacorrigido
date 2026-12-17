// Receptor de TESTE do WebHook do WaSeller (temporário, será apagado).
// Não guarda o conteúdo das mensagens: só o FORMATO (nomes dos campos e tamanhos)
// e se alguma palavra-teste apareceu, para saber se o texto vem junto.
const ultimos = [];
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
function formato(v, prof) {
  if (prof > 5) return "...";
  if (Array.isArray(v)) return v.length ? [formato(v[0], prof + 1), "itens: " + v.length] : [];
  if (v && typeof v === "object") { const o = {}; Object.keys(v).slice(0, 60).forEach(k => { o[k] = formato(v[k], prof + 1); }); return o; }
  if (typeof v === "string") return "texto(" + v.length + ")" + (/^https?:\/\//.test(v) ? " link" : "");
  return typeof v;
}
exports.handler = async (event) => {
  if (event.httpMethod === "POST") {
    const corpo = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : (event.body || "");
    let f; try { f = formato(JSON.parse(corpo), 0); } catch (e) { f = "não é JSON, tamanho " + corpo.length; }
    ultimos.unshift({ quando: new Date().toISOString(), tipo: (event.headers || {})["content-type"] || "", temPalavraTeste: /teste|itaim|quarto/i.test(corpo), formato: f });
    ultimos.length = Math.min(ultimos.length, 5);
  }
  return { statusCode: 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS),
    body: JSON.stringify(event.httpMethod === "POST" ? { ok: true } : { ultimos }, null, 1) };
};
