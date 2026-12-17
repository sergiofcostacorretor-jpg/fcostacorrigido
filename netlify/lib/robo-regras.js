// Plano B sem IA: tira os dados principais do texto com regras simples.
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, "três": 3, tres: 3, quatro: 4, cinco: 5, seis: 6 };
const TIPOS = ["Apartamento", "Casa", "Sobrado", "Terreno", "Sala Comercial", "Galpao", "Studio", "Kitnet", "Chacara", "Sitio", "Flat", "Cobertura", "Loja", "Fazenda"];
function semAcento(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
function qtd(t, palavra) {
  const m = t.match(new RegExp("(\\d+|um|uma|dois|duas|três|tres|quatro|cinco|seis)\\s*(?:" + palavra + ")", "i"));
  if (!m) return "";
  return String(/^\d+$/.test(m[1]) ? +m[1] : NUM[m[1].toLowerCase()] || "");
}
function milhar(n) { return Math.round(n).toLocaleString("pt-BR"); }
function regras(texto) {
  const t = texto.replace(/^\s*\*?(im[oó]vel|cadastrar|cadastro)\b[:\s-]*/i, "").trim();
  const s = semAcento(t);
  const c = { titulo: "", status: "venda", tipo: "", preco: "", area: "", quartos: "", banheiros: "", vagas: "", bairro: "", cidade: "", endereco: "", descricao: t };
  if (/alug|locac/.test(s)) c.status = "aluguel"; else if (/lancamento/.test(s)) c.status = "lancamento";
  for (const tp of TIPOS) { if (new RegExp("\\b" + semAcento(tp)).test(s)) { c.tipo = tp; break; } }
  if (!c.tipo && /\bapto\b|\bap\b/.test(s)) c.tipo = "Apartamento";
  c.quartos = qtd(t, "quartos?|dormit[oó]rios?|dorms?");
  c.banheiros = qtd(t, "banheiros?|wc");
  c.vagas = qtd(t, "vagas?");
  const a = t.match(/(\d+(?:[.,]\d+)?)\s*(?:m²|m2|metros)/i); if (a) c.area = a[1].replace(",", ".");
  let p = t.match(/R\$\s*([\d.,]+)\s*(mil|milh[aãoõ]+(?:es)?)?/i) || t.match(/([\d.,]+)\s*(mil|milh[aãoõ]+(?:es)?)\b/i);
  if (p) {
    let n = parseFloat(p[1].replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
    if (p[2]) n *= /mil$/i.test(p[2]) ? 1000 : 1000000;
    if (n > 0) c.preco = milhar(n);
  }
  const b = t.match(/\b(?:no|na|em)\s+((?:[A-ZÀ-Ú][\wÀ-ú]+)(?:\s+(?:[A-ZÀ-Ú][\wÀ-ú]+|de|do|da|dos|das))*)/);
  if (b) c.bairro = b[1].replace(/\s+(de|do|da|dos|das)$/, "");
  c.titulo = [c.tipo || "Imóvel", c.quartos ? c.quartos + " quartos" : "", c.bairro ? "- " + c.bairro : ""].filter(Boolean).join(" ");
  return c;
}
module.exports = { regras };
