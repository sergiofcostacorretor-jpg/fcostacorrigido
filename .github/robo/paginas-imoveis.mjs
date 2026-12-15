// Robô que refaz as páginas fixas dos imóveis (comprar-*/, lancamento-*/),
// o sitemap.xml e o .fcosta-slugs.json, igual ao botão "Publicar" do Painel ADM.
// Usa as mesmas funções do painel_adm.html (não há cópia do código).
// Lê o Firebase público. Se der qualquer erro, não apaga nada.
import fs from "node:fs";
import vm from "node:vm";

const DB = "https://fcosta2026-847c3-default-rtdb.firebaseio.com";
const html = fs.readFileSync("painel_adm.html", "utf8");

// "coringa": aceita qualquer uso (document, firebase, window...) sem fazer nada
const coringa = new Proxy(function () {}, {
  get: (_, k) => k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : coringa,
  apply: () => coringa, construct: () => coringa, set: () => true, has: () => true,
});
const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, JSON, Math, Date, RegExp, String, Number, Object, Array, Promise, URL,
  encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, setTimeout: () => 0, setInterval: () => 0, clearInterval() {}, clearTimeout() {},
  document: coringa, window: coringa, firebase: coringa, localStorage: coringa, sessionStorage: coringa, navigator: coringa, location: coringa,
  fetch: () => new Promise(() => {}), alert() {}, confirm: () => false, prompt: () => null, URLSearchParams, atob: s => Buffer.from(s, "base64").toString("binary"),
  btoa: s => Buffer.from(s, "binary").toString("base64"), supabase: coringa, FileReader: coringa, Image: coringa, history: coringa, screen: coringa };
ctx.self = ctx.globalThis = ctx;
vm.createContext(ctx);
const blocos = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
for (const b of blocos) { try { vm.runInContext(b, ctx, { timeout: 5000 }); } catch (e) { /* trechos de tela podem falhar; as funções já ficam definidas */ } }
for (const f of ["paginaImovel", "sitemapXml"]) if (typeof ctx[f] !== "function") throw new Error("Não achei a função " + f + " no painel_adm.html");

let d;
if (process.env.DADOS_ARQ) d = JSON.parse(fs.readFileSync(process.env.DADOS_ARQ, "utf8")); // só para teste
else { const r = await fetch(DB + "/fcosta_imoveis.json"); if (!r.ok) throw new Error("Firebase respondeu " + r.status); d = await r.json(); }
const todos = Object.entries(d || {}).map(([id, v]) => Object.assign({}, v, { id })).filter(i => i._del !== true && i._excluido !== true);
const vistos = {}, paginas = [];
for (const i of todos) {
  if (i.status === "panfleto" || i.publicado === false) continue;
  const s = String(i.slug || "").replace(/^\/+|\/+$/g, "");
  if (!/^[a-z0-9-]+$/.test(s) || vistos[s]) continue;
  vistos[s] = 1; paginas.push({ i, s });
}
if (paginas.length < 3) throw new Error("Só " + paginas.length + " imóveis vieram do Firebase: por segurança não mexo em nada.");
let manifest = [];
try { manifest = JSON.parse(fs.readFileSync(".fcosta-slugs.json", "utf8")); } catch {}
for (const p of paginas) {
  const h = ctx.paginaImovel(p.i, "/" + p.s, paginas);
  if (typeof h !== "string" || h.length < 2000 || !h.includes("</html>")) throw new Error("Página estranha para " + p.s);
  fs.mkdirSync(p.s, { recursive: true }); fs.writeFileSync(p.s + "/index.html", h);
}
for (const s of manifest) if (!vistos[s] && /^[a-z0-9-]+$/.test(s) && fs.existsSync(s + "/index.html")) { fs.rmSync(s + "/index.html"); try { fs.rmdirSync(s); } catch {} }
let smAtual = "";
try { smAtual = fs.readFileSync("sitemap.xml", "utf8"); } catch {}
// passa o sitemap atual para manter páginas de bairro, serviços etc. (só troca as de imóvel)
fs.writeFileSync("sitemap.xml", ctx.sitemapXml(paginas, smAtual, manifest));
fs.writeFileSync(".fcosta-slugs.json", JSON.stringify(Object.keys(vistos)));
console.log("Páginas geradas: " + paginas.length);
