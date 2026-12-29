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
// vídeos feitos sozinhos com as fotos (video-auto.mjs): entram só em imóvel sem vídeo próprio
ctx.FC_VIDEOS_AUTO = {};
try { ctx.FC_VIDEOS_AUTO = JSON.parse(fs.readFileSync("videos/auto.js", "utf8").match(/FC_VIDEOS_AUTO=(\{.*?\});/)[1]); } catch {}
vm.createContext(ctx);
const blocos = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
for (const b of blocos) { try { vm.runInContext(b, ctx, { timeout: 5000 }); } catch (e) { /* trechos de tela podem falhar; as funções já ficam definidas */ } }
for (const f of ["paginaImovel", "sitemapXml", "hubsDe", "getCod", "getFotos"]) if (typeof ctx[f] !== "function") throw new Error("Não achei a função " + f + " no painel_adm.html");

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
// ── Links que o Google lê sem JavaScript: listas, páginas de bairro e blog ──
// Tudo sai dos dados do painel; quando um imóvel entra, é vendido ou sai, as listas se ajeitam sozinhas.
const escH = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const viva = u => /^https:\/\//i.test(String(u || "")) && !/supabase\.co\//i.test(String(u));
const cld = (u, w) => { u = String(u || ""); return /res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?![^\/]*,)/.test(u) ? u.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_" + w + "/") : u; };
const capa = o => (viva(o.fotoDestaque) ? o.fotoDestaque : (ctx.getFotos(o).filter(viva)[0] || ""));
const nomeDe = o => String(o.titulo || "Imóvel").replace(/\*+/g, "").replace(/\s*[–—-]\s*(Ref\.?:?\s*)?FC[VALP]\s*\d+\s*$/i, "").replace(/\s+/g, " ").trim() || "Imóvel";
const precoDe = o => { const v = o.status === "lancamento" ? (o.lancAPartir || o.preco) : o.preco; return v ? "R$ " + String(v).replace(/^\s*R\$\s*/i, "").replace(/,00$/, "") : ""; };
// bairro com cada palavra em maiúscula: "VILA RICA" e "cidade Kemel" viram "Vila Rica" e "Cidade Kemel"
const nomeLugar = t => { t = String(t || "").replace(/\s+/g, " ").trim(); if (t === t.toUpperCase()) t = t.toLowerCase();
  return t.split(" ").map((w, k) => (k && /^(de|da|do|das|dos|e)$/i.test(w)) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(" "); };
const cidadeDe = o => String(o.cidade || "").replace(/\s*[—–-]\s*SP\.?\s*$/i, "").replace(/\/SP\.?$/i, "").trim();
const numCod = o => parseInt(String(ctx.getCod(o)).replace(/\D/g, "")) || 0;
const ativos = paginas.filter(p => p.i.status !== "vendido");
const trocaBloco = (arq, ini, fim, conteudo) => {
  if (!fs.existsSync(arq)) return;
  const t = fs.readFileSync(arq, "utf8"), a = t.indexOf(ini), b = t.indexOf(fim, a + ini.length);
  if (a < 0 || b < 0) { console.log("Sem marcador em " + arq); return; }
  const n = t.slice(0, a + ini.length) + conteudo + t.slice(b);
  if (n !== t) fs.writeFileSync(arq, n);
};
// 1) Comprar, Alugar e Lançamentos: cartões com link real dentro da grade (o JavaScript troca depois, com filtros)
const badge = { venda: ["bv", "À Venda"], aluguel: ["ba", "Aluguel"], lancamento: ["bl", "Lançamento"] };
for (const [arq, st] of [["comprar.html", "venda"], ["alugar.html", "aluguel"], ["lancamentos.html", "lancamento"]]) {
  const lista = ativos.filter(p => p.i.status === st).sort((a, b) => numCod(a.i) - numCod(b.i));
  const h = lista.length ? lista.map(p => {
    const o = p.i, f = capa(o), n = nomeDe(o), b = badge[st], pr = precoDe(o), local = [nomeLugar(o.bairro), nomeLugar(cidadeDe(o))].filter(Boolean).join(" — ");
    return '<article class="im-card"><div class="im-foto">' + (f ? '<img src="' + escH(cld(f, 500)) + '" alt="' + escH(n) + '" loading="lazy"/>' : '<div class="im-foto-ph"></div>')
      + '<span class="im-badge ' + b[0] + '">' + b[1] + '</span><span class="im-cod">' + escH(ctx.getCod(o)) + '</span></div><div class="im-body"><div class="im-tipo">' + escH(o.tipo || "Imóvel") + '</div>'
      + '<h2 class="im-nome"><a href="/' + escH(p.s) + '/" style="color:inherit;text-decoration:none">' + escH(n) + '</a></h2>' + (local ? '<p class="im-local">' + escH(local) + '</p>' : '')
      + (pr ? '<div class="im-preco">' + pr + '</div>' : '') + '<div class="im-acoes"><a class="im-ver" href="/' + escH(p.s) + '/">Ver imóvel</a></div></div></article>';
  }).join("\n") : '<div class="nenhum"><p>No momento não há imóveis nesta lista.</p><p><a href="https://wa.me/5511927614331">Fale comigo no WhatsApp</a> que eu procuro para você.</p></div>';
  trocaBloco(arq, "<!--lista-estatica-->", "<!--/lista-estatica-->", "\n" + h + "\n");
}
// 2) Páginas de bairro: cartões do bairro sempre atualizados
for (const hb of ctx.HUBS) {
  const arq = hb.s + ".html";
  const lista = ativos.filter(p => ctx.hubsDe(p.i).some(x => x.s === hb.s)).sort((a, b) => (a.i.status === "lancamento") - (b.i.status === "lancamento") || numCod(a.i) - numCod(b.i));
  const h = lista.length ? lista.map((p, k) => {
    const o = p.i, f = capa(o), n = nomeDe(o), pr = precoDe(o);
    return '<a class="card" href="/' + escH(p.s) + '/">' + (f ? '<img src="' + escH(cld(f, 640)) + '" width="640" height="480" ' + (k ? 'loading="lazy"' : 'fetchpriority="high"') + ' alt="' + escH(n + " em " + (nomeLugar(o.bairro) || hb.n)) + '">' : '')
      + '<div>' + (pr ? '<div class="pr">' + pr + '</div>' : '') + '<h3>' + escH(n) + '</h3><small>' + escH([nomeLugar(o.bairro), ctx.getCod(o), ctx.ST_ACENTO[o.status] || ""].filter(Boolean).join(" · ")) + '</small></div></a>';
  }).join("") : '<p class="vazio">No momento não tenho imóvel anunciado aqui. Me conte o que você procura em ' + escH(hb.n) + ' pelo WhatsApp que eu busco para você.</p>';
  trocaBloco(arq, '<div class="grid">', "</div>\n", h);
}
// 3) Blog: uma página por artigo em /artigos/<titulo>/ e a lista com links em blog.html
const slugTx = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
let posts = [];
try {
  let bd;
  if (process.env.BLOG_ARQ) bd = JSON.parse(fs.readFileSync(process.env.BLOG_ARQ, "utf8"));
  else { const r = await fetch(DB + "/fcosta_dicas.json"); if (r.ok) bd = await r.json(); else throw new Error("blog " + r.status); }
  posts = Object.entries(bd || {}).map(([k, v]) => Object.assign({}, v, { _k: k })).filter(v => v && v.titulo && v.conteudo)
    .sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")));
  const usados = {};
  for (const p of posts) { let s = slugTx(p.titulo.replace(/[^\p{L}\p{N}\s-]/gu, "")) || "artigo"; while (usados[s]) s += "-2"; usados[s] = 1; p._s = s; }
} catch (e) { console.log("Blog não lido: " + e.message); posts = null; }
if (posts) {
  const dataBR = d => { const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }); };
  const resumo = p => String(p.conteudo).replace(/\s+/g, " ").trim().slice(0, 155).replace(/\s\S*$/, "") + "…";
  const corpo = t => String(t).replace(/\r/g, "").split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
    const l = b.split("\n");
    if (l.length === 1 && b.length < 90 && !/[.:;!?]$/.test(b)) return "<h2>" + escH(b) + "</h2>";
    return "<p>" + l.map(escH).join("<br>") + "</p>";
  }).join("\n");
  const css = '*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,sans-serif;background:#0C0C0C;color:#EDE8DF;line-height:1.75;-webkit-font-smoothing:antialiased;overflow-x:hidden}a{color:#E3CFA4}'
    + 'header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid rgba(237,232,223,.10)}header .lg{display:flex;align-items:center;gap:10px;text-decoration:none;color:#EDE8DF}header .lg img{width:40px;height:40px}header b{font:600 1.15rem "Playfair Display",Georgia,serif}header b span{color:#C9A96E}header small{display:block;font-size:.72rem;color:#A39D91}header .vt{color:#C9A96E;text-decoration:none;font-size:.9rem}'
    + 'main{max-width:760px;margin:0 auto;padding:22px 18px 40px}.mig{font-size:.82rem;color:#A39D91;margin-bottom:14px}.mig a{color:#EDE8DF;text-decoration:none}'
    + 'h1{font:600 clamp(1.6rem,5vw,2.4rem)/1.2 "Playfair Display",Georgia,serif;letter-spacing:-.005em;margin:6px 0 8px}.dt{color:#A39D91;font-size:.85rem;margin-bottom:22px}'
    + 'article h2{font:600 1.3rem/1.3 "Playfair Display",Georgia,serif;color:#E8D3A2;margin:28px 0 10px}article p{margin:0 0 14px;color:#EDE8DF;overflow-wrap:anywhere}'
    + '.cta{margin:32px 0 0;padding:22px;border-radius:14px;border:1px solid rgba(201,169,110,.35);background:#141412;text-align:center}.cta p{margin:0 0 14px}.btn{display:inline-block;background:#25D366;color:#0C0C0C;font-weight:700;text-decoration:none;border-radius:10px;padding:13px 22px}'
    + '.mais{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 0}.mais a{border:1px solid rgba(201,169,110,.35);color:#E3CFA4;text-decoration:none;border-radius:999px;padding:8px 16px;font-size:.88rem}'
    + 'footer{text-align:center;font-size:.8rem;color:#A39D91;padding:24px 18px;border-top:1px solid rgba(237,232,223,.10)}';
  for (const p of posts) {
    const url = "https://fcostacorretor.com/artigos/" + p._s + "/", tit = p.titulo.replace(/^[^\p{L}\p{N}]+/u, "").trim(), desc = resumo(p);
    const ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "BlogPosting", headline: tit.slice(0, 110), description: desc, url, mainEntityOfPage: url, inLanguage: "pt-BR", datePublished: String(p.data || "").slice(0, 10) || undefined, image: "https://fcostacorretor.com/og-fcosta.jpg?v=3", author: { "@type": "Person", name: "Sérgio Costa" }, publisher: { "@id": "https://fcostacorretor.com/#corretor" } },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Início", item: "https://fcostacorretor.com/" }, { "@type": "ListItem", position: 2, name: "Blog", item: "https://fcostacorretor.com/blog" }, { "@type": "ListItem", position: 3, name: tit, item: url }] }] };
    const h = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>' + escH(tit) + ' | Blog FCosta Corretor</title><meta name="description" content="' + escH(desc) + '"><link rel="canonical" href="' + url + '"><meta name="robots" content="index,follow,max-image-preview:large">'
      + '<meta property="og:type" content="article"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="' + escH(tit) + '"><meta property="og:description" content="' + escH(desc) + '"><meta property="og:url" content="' + url + '"><meta property="og:image" content="https://fcostacorretor.com/og-fcosta.jpg?v=3">'
      + '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + '</script>'
      + '<link rel="icon" href="/favicon-32x32.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>' + css + '</style><link rel="stylesheet" href="/painel-real.css?v=4"><script src="/foto-copia.js?v=1"></script></head><body>'
      + '<header><a class="lg" href="/"><img src="/sen_fundo_logo.png" alt="FCosta" width="40" height="40"><span><b>F<span>Costa</span></b><small>Corretor de imóveis</small></span></a><a class="vt" href="/blog">Todos os artigos</a></header>'
      + '<main><nav class="mig" aria-label="Você está em"><a href="/">Início</a> › <a href="/blog">Blog</a> › <span>' + escH(tit) + '</span></nav><h1>' + escH(tit) + '</h1>'
      + '<div class="dt">' + escH([p.autor || "Sérgio Costa", dataBR(p.data)].filter(Boolean).join(" · ")) + '</div><article>' + corpo(p.conteudo) + '</article>'
      + '<div class="cta"><p>Ficou com alguma dúvida? Fale direto com o corretor Sérgio Costa.</p><a class="btn" href="https://wa.me/5511927614331?text=' + encodeURIComponent("Olá! Li o artigo \"" + tit + "\" no site e quero tirar uma dúvida.") + '">Falar no WhatsApp</a></div>'
      + '<div class="mais"><a href="/comprar">Imóveis à venda</a><a href="/financiamento">Simular financiamento</a><a href="/avaliacao">Avaliação de imóvel</a><a href="/imoveis-na-zona-leste-sp">Imóveis na Zona Leste</a><a href="/blog">Mais artigos</a></div></main>'
      + '<footer>FCosta Corretor de Imóveis · Sérgio Costa · CRECI-SP 294791-F · CNAI 52708 · <a href="https://wa.me/5511927614331">(11) 92761-4331</a></footer><script src="/sair-fixo.js" defer></script><script src="/zap.js?v=4" defer></script><script src="/inicio.js?v=1" defer></script></body></html>';
    fs.mkdirSync("artigos/" + p._s, { recursive: true });
    const arq = "artigos/" + p._s + "/index.html";
    if (!fs.existsSync(arq) || fs.readFileSync(arq, "utf8") !== h) fs.writeFileSync(arq, h);
    p._url = url; p._tit = tit; p._desc = desc; p._dt = dataBR(p.data);
  }
  // apaga artigos que saíram do painel
  if (fs.existsSync("artigos")) for (const d of fs.readdirSync("artigos")) if (!posts.some(p => p._s === d)) fs.rmSync("artigos/" + d, { recursive: true, force: true });
  const lista = posts.length ? posts.map(p => '<a class="card" href="/artigos/' + p._s + '/" style="text-decoration:none;color:inherit"><div class="card-body">' + (p._dt ? '<div class="card-data">' + p._dt + '</div>' : '')
    + '<div class="card-titulo">' + escH(p._tit) + '</div><div class="card-preview">' + escH(p._desc) + '</div><span class="card-btn">Ler artigo</span></div></a>').join("\n") : "";
  trocaBloco("blog.html", "<!--lista-estatica-->", "<!--/lista-estatica-->", "\n" + lista + "\n");
  // sitemap: artigos entram com a data deles
  let sm = fs.readFileSync("sitemap.xml", "utf8").replace(/<url><loc>https:\/\/fcostacorretor\.com\/artigos\/[^<]*<\/loc>[^\n]*<\/url>\n/g, "");
  sm = sm.replace("</urlset>", posts.map(p => '<url><loc>' + p._url + '</loc>' + (p.data ? '<lastmod>' + String(p.data).slice(0, 10) + '</lastmod>' : '') + '<priority>0.6</priority></url>\n').join("") + "</urlset>");
  fs.writeFileSync("sitemap.xml", sm);
}
fs.writeFileSync(".fcosta-slugs.json", JSON.stringify(Object.keys(vistos)));
console.log("Páginas geradas: " + paginas.length);
