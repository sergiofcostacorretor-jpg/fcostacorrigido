// Robô de cadastro de imóveis pelo WhatsApp (WaSeller -> WebHook "Mensagens").
// Funciona assim: o Sérgio manda, na conversa com ele mesmo, uma mensagem que começa
// com "Imóvel" (ou "Cadastrar"), com os dados ou o link de um anúncio.
// A IA monta a ficha e grava um RASCUNHO no Netlify Blobs (loja "rascunhos-whats").
// O rascunho aparece no Painel ADM (aba Adicionar) para ele conferir, pôr fotos e salvar.
// Mensagens de outras conversas são ignoradas e nada delas é guardado.
// Função "background" da Netlify: responde na hora (202) e trabalha até 15 min.
const https = require("https");
const { connectLambda, getStore } = require("@netlify/blobs");
const { regras } = require("../lib/robo-regras.js");

const API_KEY = process.env.ANTHROPIC_API_KEY;
const MEU_NUMERO = "5511993509109";
const PALAVRAS = /^\s*\*?(im[oó]vel|cadastrar|cadastro)\b/i;

const CAMPOS = ["titulo", "status", "tipo", "preco", "area", "quartos", "banheiros", "vagas", "bairro", "cidade", "endereco", "descricao"];
const INSTRUCAO =
  "Você organiza dados de um IMÓVEL para o cadastro no site de um corretor brasileiro (zona leste de São Paulo e Alto Tietê). " +
  "Extraia do texto abaixo (pode ser uma mensagem ditada ou o conteúdo de um anúncio) os campos pedidos. " +
  "status: \"venda\", \"aluguel\" ou \"lancamento\" (padrão \"venda\"). " +
  "tipo: um destes, se couber: Apartamento, Casa, Sobrado, Terreno, Sala Comercial, Galpao, Studio, Kitnet, Chacara, Sitio, Flat, Cobertura, Loja, Fazenda. " +
  "preco: só o número no formato brasileiro, sem R$ (ex.: 250.000). area: só o número em m². quartos, banheiros, vagas: só o número. " +
  "cidade: no formato \"Cidade - UF\". titulo: curto e atraente, ex.: \"Sobrado 3 quartos na Cidade Kemel\". " +
  "descricao: 3 a 6 linhas em português simples, só com o que foi informado. Não invente nada: deixe \"\" o que não foi dito.";

function pedir(url, opcoes, corpo, limiteMs) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, Object.assign({ timeout: limiteMs || 15000 }, opcoes), (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && !opcoes._redir) {
        res.resume();
        const prox = new URL(res.headers.location, url).toString();
        return pedir(prox, Object.assign({}, opcoes, { _redir: true }), corpo, limiteMs).then(resolve, reject);
      }
      let dados = "";
      res.setEncoding("utf8");
      res.on("data", (c) => { if (dados.length < 2000000) dados += c; });
      res.on("end", () => resolve({ status: res.statusCode, texto: dados }));
    });
    req.on("timeout", () => req.destroy(new Error("tempo esgotado")));
    req.on("error", reject);
    if (corpo) req.write(corpo);
    req.end();
  });
}

// Lê o anúncio do link e devolve só o texto (sem HTML).
async function lerAnuncio(link) {
  try {
    const r = await pedir(link, { method: "GET", headers: { "User-Agent": "Mozilla/5.0 (FCosta cadastro)", "Accept-Language": "pt-BR" } }, null, 12000);
    if (r.status >= 400) return "";
    const h = r.texto;
    const metas = [];
    h.replace(/<meta[^>]+(?:property|name)=["'](og:title|og:description|description)["'][^>]*content=["']([^"']*)["']/gi, (m, k, v) => { metas.push(v); return m; });
    const corpo = h.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    return (metas.join("\n") + "\n" + corpo).slice(0, 15000);
  } catch (e) { return ""; }
}

async function perguntarIA(texto) {
  const corpo = JSON.stringify({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: INSTRUCAO + "\n\nResponda APENAS com um objeto JSON válido, sem markdown, com exatamente estas chaves (todas texto): " + CAMPOS.join(", ") + ".",
    messages: [{ role: "user", content: texto }]
  });
  const r = await pedir("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01", "Content-Length": Buffer.byteLength(corpo) }
  }, corpo, 60000);
  const j = JSON.parse(r.texto);
  if (j.error) throw new Error(j.error.message || "erro da IA");
  const t = (j.content || []).map((b) => b.text || "").join("").replace(/^```(json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  const bruto = JSON.parse(t);
  const campos = {};
  CAMPOS.forEach((c) => { campos[c] = bruto[c] == null ? "" : String(bruto[c]).slice(0, 3000); });
  return campos;
}

// Os rascunhos ficam no armazenamento da própria Netlify (Blobs), não no Firebase:
// o Firebase não aceita gravação sem login. O painel lê pela função rascunhos-whats (com login).
async function gravar(event, chave, rascunho) {
  connectLambda(event);
  await getStore({ name: "rascunhos-whats", consistency: "strong" }).setJSON(chave, rascunho);
  return { status: 200 };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 200, body: "ok" };
  let msg;
  try {
    const bruto = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : (event.body || "");
    msg = JSON.parse(bruto);
  } catch (e) { return { statusCode: 200, body: "ignorado" }; }

  const d = msg.eventDetails || {};
  const id = d.id || {};
  const conversa = ((id.remote || {}).user || "").replace(/\D/g, "");
  const texto = typeof d.body === "string" ? d.body : "";

  // Só a conversa do Sérgio com ele mesmo, mensagem de texto, começando com a palavra-chave.
  if (!id.fromMe || conversa !== MEU_NUMERO || d.type !== "chat" || !PALAVRAS.test(texto)) {
    return { statusCode: 200, body: "ignorado" };
  }
  // Sem chave da IA na Netlify, o robô usa regras simples (plano B) e ainda assim cria o rascunho.

  const link = (texto.match(/https?:\/\/[^\s]+/i) || [""])[0];
  let entrada = "Mensagem do corretor:\n" + texto;
  if (link) {
    const anuncio = await lerAnuncio(link);
    if (anuncio) entrada += "\n\nConteúdo do anúncio (" + link + "):\n" + anuncio;
  }

  let campos = null, erro = "";
  if (API_KEY) { try { campos = await perguntarIA(entrada); } catch (e) { erro = "IA falhou: " + e.message; } }
  if (!campos) { campos = regras(texto); if (link) campos.descricao = (campos.descricao + "\nAnúncio: " + link).trim(); erro = ""; }

  const chave = String(id.id || Date.now()).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60) || String(Date.now());
  let r;
  try { r = await gravar(event, chave, { criado: Date.now(), mensagem: texto.slice(0, 4000), link: link, campos: campos || {}, erro: erro, msgId: String(id.id || "") }); } catch (e) { r = { status: "erro " + e.message }; }
  console.log("Robô: rascunho", r.status, erro || "ok");
  // Estado da última execução, sem conteúdo da mensagem (para diagnóstico).
  try { connectLambda(event); await getStore({ name: "rascunhos-estado", consistency: "strong" }).setJSON("ultimo", { quando: new Date().toISOString(), temChaveIA: !!API_KEY, iaOk: !!campos, erroIA: erro ? erro.slice(0, 200) : "", gravacao: String(r.status) }); } catch (e) { console.log("estado", e.message); }
  return { statusCode: 200, body: "ok" };
};
