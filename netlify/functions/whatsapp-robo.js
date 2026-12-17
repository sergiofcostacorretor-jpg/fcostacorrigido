// Porta de entrada do robô de cadastro (chamada pela extensão FCosta Zap; também aceita o WebHook do WaSeller).
// O FCosta Zap (e o WaSeller) roda dentro do navegador (WhatsApp Web), então a resposta precisa liberar CORS.
// Aqui só filtramos rápido e repassamos para whatsapp-robo-background, que faz o trabalho demorado.
const https = require("https");

const MEU_NUMERO = "5511993509109";
const PALAVRAS = /^\s*\*?(im[oó]vel|cadastrar|cadastro)\b/i;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };

function repassar(url, corpo) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: "POST", timeout: 8000, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(corpo) } }, (res) => { res.resume(); resolve(res.statusCode); });
    req.on("timeout", () => req.destroy());
    req.on("error", () => resolve(0));
    req.write(corpo);
    req.end();
  });
}

exports.handler = async (event) => {
  const resp = (txt) => ({ statusCode: 200, headers: CORS, body: txt });
  if (event.httpMethod !== "POST") return resp("ok");
  const corpo = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : (event.body || "");
  let msg;
  try { msg = JSON.parse(corpo); } catch (e) { return resp("ignorado"); }
  const d = msg.eventDetails || {};
  const id = d.id || {};
  const conversa = ((id.remote || {}).user || "").replace(/\D/g, "");
  const texto = typeof d.body === "string" ? d.body : "";
  if (!id.fromMe || conversa !== MEU_NUMERO || d.type !== "chat" || !PALAVRAS.test(texto)) return resp("ignorado");
  // Não usar process.env.URL: ele aponta para fcostacorretor.com, que é GitHub Pages e não roda funções.
  const base = "https://ephemeral-kitten-41b175.netlify.app";
  const st = await repassar(base + "/.netlify/functions/whatsapp-robo-background", corpo);
  console.log("Robô: repassado", st);
  return resp("recebido " + st);
};
