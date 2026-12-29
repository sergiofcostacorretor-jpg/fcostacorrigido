// GARANTIA DAS FOTOS (29/12/2026): guarda no próprio site uma cópia de cada foto que o Painel mandou para o Cloudinary.
// Se o Cloudinary parar, o foto-copia.js (site) e o robô de postagem (central_fcosta) usam a cópia em fotos/nuvem/<nome>.jpg.
// Só acrescenta arquivos: não apaga nada e não grava no Firebase.
import fs from "node:fs";
const DB = "https://fcosta2026-847c3-default-rtdb.firebaseio.com", PASTA = "fotos/nuvem", POR_VEZ = 80;
const NOS = ["fcosta_imoveis", "fcosta_config", "fcosta_dicas", "fcosta_curiosidades"];
const RX = /^https:\/\/res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?:[^?#]*\/)?([A-Za-z0-9_-]+)(?:\.[A-Za-z0-9]+)?$/;
const achadas = new Map();
const anda = (v, k) => { if (k === "fotosOriginais") return;
  if (typeof v === "string") { const m = RX.exec(v.trim()); if (m) achadas.set(m[1], v.trim()); }
  else if (v && typeof v === "object") for (const x of Object.keys(v)) anda(v[x], x); };
if (process.env.DADOS_ARQ) anda(JSON.parse(fs.readFileSync(process.env.DADOS_ARQ, "utf8")), "");
else for (const n of NOS) { try { const r = await fetch(DB + "/" + n + ".json"); if (!r.ok) throw new Error("HTTP " + r.status); anda(await r.json(), n); } catch (e) { console.log("::warning::Não li " + n + ": " + e.message); } }
const faltam = [...achadas].filter(([id]) => !fs.existsSync(PASTA + "/" + id + ".jpg"));
let ok = 0, ruins = 0;
fs.mkdirSync(PASTA, { recursive: true });
for (const [id, u] of faltam.slice(0, POR_VEZ)) {
  try {
    const r = await fetch(u.replace("/image/upload/", "/image/upload/c_limit,f_jpg,h_1400,q_auto,w_1400/"), { signal: AbortSignal.timeout(20000) });
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok) throw new Error("HTTP " + r.status + " " + (r.headers.get("x-cld-error") || ""));
    if (b[0] !== 0xff || b[1] !== 0xd8 || b.length < 1000) throw new Error("não veio uma foto");
    fs.writeFileSync(PASTA + "/" + id + ".jpg", b); ok++;
  } catch (e) { ruins++; console.log("foto " + id + " não copiada: " + e.message); }
}
console.log("Fotos no Cloudinary: " + achadas.size + " · copiadas agora: " + ok + " · com erro: " + ruins);
