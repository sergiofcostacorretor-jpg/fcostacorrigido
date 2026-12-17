// Receptor de TESTE do WebHook do WeSeller.
// Só responde "ok" e registra no log da Netlify o que chegou. Não grava nada.
exports.handler = async (event) => {
  const corpo = event.body || "";
  console.log("WeSeller teste:", event.httpMethod, corpo.slice(0, 4000));
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" },
    body: JSON.stringify({ ok: true, recebido: corpo.length })
  };
};
