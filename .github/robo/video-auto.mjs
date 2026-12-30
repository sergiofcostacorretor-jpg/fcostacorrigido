// VÍDEO AUTOMÁTICO: imóvel publicado sem vídeo no Painel ADM ganha um, feito com as fotos do cadastro (grátis).
// O vídeo que o Sérgio sobe no Painel vale mais: quando ele existe, o automático sai do site sozinho.
// Se mudar preço, título ou fotos, o vídeo é refeito. Não grava nada no Firebase: só em videos/ e videos/auto.js.
// Uso: node video-auto.mjs plano   -> diz se falta fazer algum vídeo
//      node video-auto.mjs fazer   -> faz os que faltam e atualiza videos/auto.js
//      node video-auto.mjs teste FCV003 -> faz um vídeo de amostra em /tmp/teste.mp4, sem pôr no site
// O desenho do vídeo fica em video-imovel.mjs (cópia do robô da Central FCosta).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DB = "https://fcosta2026-847c3-default-rtdb.firebaseio.com", SITE = "https://fcostacorretor.com";
const LISTA = "videos/auto.js", FOTOS = 6, POR_VEZ = 3; // fotos em cada vídeo · vídeos por rodada
const ESPERA = 15 * 60e3; // só faz o vídeo 15 min depois do último Salvar, para dar tempo de terminar o cadastro
const VERSAO = 1; // aumente para refazer todos os vídeos automáticos
const CFG = { nome: "Sérgio Costa", creci: "CRECI-SP 294791-F", whats: "(11) 99350-9109", logo: "sen_fundo_logo.png" };

const viva = u => /^https:\/\//i.test(String(u || "")) && !/supabase\.co\/|res\.cloudinary\.com\/[^\/]+\/video\//i.test(String(u));
const arr = v => Array.isArray(v) ? v : (v && typeof v === "object" ? Object.values(v) : []);
const todasFotos = d => [...new Set([d.fotoDestaque, ...arr(d.fotos).map(f => f && typeof f === "object" ? f.url || f.src : f)].filter(viva))];
// Fotos com a faixa de logo e celular (/fotos/<pasta>/logo-NN.jpg) ficariam cortadas no vídeo: usa as fotos limpas da mesma pasta.
const fotosDe = d => { const t = todasFotos(d), m = t.map(u => /\/fotos\/([a-z0-9]+)\/logo-\d+\.jpg$/.exec(u)).find(Boolean);
  if (!m || !fs.existsSync("fotos/" + m[1])) return t;
  const limpas = fs.readdirSync("fotos/" + m[1]).filter(f => /^\d+\.jpg$/.test(f)).sort().map(f => SITE + "/fotos/" + m[1] + "/" + f);
  return limpas.length > 1 ? limpas : t };
const cloud = u => u.includes("res.cloudinary.com") ? u.replace("/upload/", "/upload/f_jpg,q_auto,w_1080/") : u;
const mai = s => s.replace(/(^|\s)(?!(?:d[aeo]s?|e)\s)\p{Ll}/gu, m => m.toUpperCase());
const un = (n, a, b) => +n ? n + " " + (+n > 1 ? b : a) : "";

export const temVideo = d => viva(d.tourMp4) || viva(d.videoMp4) || /^https?:\/\//i.test(String(d.video || ""));
export const quer = d => !!d && typeof d === "object" && d.publicado !== false && d._del !== true && d._excluido !== true
  && ["venda", "aluguel", "lancamento"].includes(d.status) && !temVideo(d) && fotosDe(d).length >= 2;
export function dados(d) {
  const p = String((d.status === "lancamento" && d.lancAPartir) || d.preco || "").trim().replace(/^R\$\s*/i, "").replace(/,00$/, "");
  const area = String(d.area || "").trim();
  return { etiqueta: { venda: "À VENDA", aluguel: "PARA ALUGAR", lancamento: "LANÇAMENTO" }[d.status],
    titulo: String(d.titulo || "Imóvel").replace(/\*+/g, "").replace(/\s*[|–—-]\s*(?:(?:Ref|C[oó]digo|C[oó]d)\.?:?\s*)?FC[A-Z]\s*\d+\s*$/i, "").trim(),
    onde: mai([d.bairro, String(d.cidade || "").replace(/\s*[—–-]\s*SP\.?\s*$/i, "/SP")].map(s => String(s || "").trim()).filter(Boolean).join(" – ")),
    preco: !p ? "Consulte o valor" : /\d/.test(p) ? "R$ " + p + (d.status === "aluguel" ? "/mês" : "") : p,
    feats: [un(d.quartos, "quarto", "quartos"), un(d.banheiros, "banheiro", "banheiros"), un(d.vagas, "vaga", "vagas"), area && area + (/m/i.test(area) ? "" : " m²")].filter(Boolean),
    codigo: d.codigo || "", estilo: parseInt(String(d.codigo || "").replace(/\D/g, "")) || 0, fotos: fotosDe(d).slice(0, FOTOS).map(cloud) } }
export const nomeArq = (id, d) => "auto_" + (String(d.codigo || id).toLowerCase().replace(/[^a-z0-9]/g, "") || "imovel") + "_"
  + crypto.createHash("sha1").update(JSON.stringify([VERSAO, id, dados(d)])).digest("hex").slice(0, 8) + ".mp4";
const texto = mapa => "/* Vídeos automáticos (feitos com as fotos). Escrito pelo robô .github/robo/video-auto.mjs: não editar à mão. */\n"
  + "window.FC_VIDEOS_AUTO=" + JSON.stringify(mapa) + ";\n"
  + "/* põe o vídeo automático só em imóvel sem vídeo próprio */\n"
  + "window.fcVideoAuto=function(d,id){var M=window.FC_VIDEOS_AUTO,ok=function(u){return /^https:\\/\\//i.test(String(u||''))&&!/supabase\\.co\\/|res\\.cloudinary\\.com\\/[^\\/]+\\/video\\//i.test(String(u));};"
  + "function um(i,k){if(i&&typeof i==='object'&&M[k]&&!ok(i.tourMp4)&&!ok(i.videoMp4)&&!i.video)i.tourMp4=M[k];}"
  + "if(id)um(d,id);else if(d)Object.keys(d).forEach(function(k){um(d[k],k);});return d;};\n";
const grava = (arq, t) => { if (!fs.existsSync(arq) || fs.readFileSync(arq, "utf8") !== t) fs.writeFileSync(arq, t) };

async function fazer(d, saida) {
  const { montar } = await import("./video-imovel.mjs"), x = dados(d), pasta = fs.mkdtempSync("/tmp/video-auto-"), arqs = [];
  for (const u of x.fotos) { try { const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status); const a = path.join(pasta, "foto" + arqs.length + ".jpg"); fs.writeFileSync(a, Buffer.from(await r.arrayBuffer())); arqs.push(a) } catch (e) { console.log("foto fora do vídeo: " + e.message) } }
  if (arqs.length < 2) throw new Error("menos de 2 fotos baixadas");
  const pronto = path.join(pasta, "pronto.mp4"), seg = montar({ ...x, ...CFG, fotos: arqs }, path.join(pasta, "partes"), pronto);
  fs.copyFileSync(pronto, saida); // só copia inteiro, para nunca deixar vídeo pela metade no site
  fs.rmSync(pasta, { recursive: true, force: true });
  console.log("Vídeo de " + x.codigo + ": " + seg.toFixed(0) + " s, " + (fs.statSync(saida).size / 1e6).toFixed(1) + " MB");
}

const [modo, alvo] = process.argv.slice(2);
let d;
if (process.env.DADOS_ARQ) d = JSON.parse(fs.readFileSync(process.env.DADOS_ARQ, "utf8")); // só para teste
else { const r = await fetch(DB + "/fcosta_imoveis.json"); if (!r.ok) throw new Error("Firebase respondeu " + r.status); d = await r.json() }
if (!d || Object.keys(d).length < 3) throw new Error("Vieram poucos imóveis do Firebase: por segurança não mexo em nada.");

if (modo === "teste") {
  const i = Object.values(d).find(x => x && String(x.codigo).toUpperCase() === String(alvo).toUpperCase());
  if (!i) throw new Error("Não achei o imóvel " + alvo);
  await fazer(i, "/tmp/teste.mp4");
} else {
  const lista = Object.entries(d).filter(([, i]) => quer(i)).map(([id, i]) => ({ id, i, arq: nomeArq(id, i) }));
  const recente = i => Date.now() - (Date.parse(i.atualizado || "") || 0) < ESPERA;
  const faltam = lista.filter(x => !fs.existsSync("videos/" + x.arq) && !recente(x.i)).slice(0, POR_VEZ);
  if (modo === "plano") {
    console.log("Sem vídeo próprio: " + (lista.map(x => x.i.codigo).join(", ") || "nenhum") + " · a fazer agora: " + (faltam.map(x => x.i.codigo).join(", ") || "nenhum"));
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "falta=" + (faltam.length ? "sim" : "nao") + "\n");
  } else {
    for (const x of faltam) { try { await fazer(x.i, "videos/" + x.arq) } catch (e) { console.log("::warning::Vídeo de " + x.i.codigo + " não saiu: " + String(e.message).slice(0, 300)) } }
    const mapa = {}; for (const x of lista) if (fs.existsSync("videos/" + x.arq)) mapa[x.id] = SITE + "/videos/" + x.arq;
    // apaga só vídeo automático que não vale mais; os vídeos enviados pelo Painel (tour_...) nunca são tocados
    const valem = new Set(Object.values(mapa).map(u => u.split("/").pop()));
    for (const f of fs.readdirSync("videos")) if (/^auto_[a-z0-9]+_[0-9a-f]{8}\.mp4$/.test(f) && !valem.has(f)) fs.rmSync("videos/" + f);
    grava(LISTA, texto(mapa));
  }
}
