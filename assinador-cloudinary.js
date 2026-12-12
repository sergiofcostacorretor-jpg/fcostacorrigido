/* Assinador de envios do Cloudinary (Cloudflare Worker).
   Só assina envios de quem está logado no Painel ADM com a sua conta do Firebase.

   Variáveis do Worker (Settings > Variables and Secrets):
     CLD_API_KEY     chave da API do Cloudinary
     CLD_API_SECRET  segredo da API do Cloudinary (tipo "Secret"; nunca coloque no site)
     ADMIN_UID       UID do seu usuário no Firebase Authentication */

const PROJETO = 'fcosta2026-847c3';
const PRESET = 'fcosta_imoveis';
const FORMATOS = 'jpg,jpeg,png,webp,gif,heic,heif,avif';
const ORIGENS = ['https://fcostacorretor.com', 'https://www.fcostacorretor.com'];
const CHAVES_GOOGLE = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const texto = new TextEncoder();
const bytes = (b64url) => Uint8Array.from(atob(b64url.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const lerJson = (parte) => JSON.parse(new TextDecoder().decode(bytes(parte)));

/* devolve o UID se o login for verdadeiro e estiver dentro da validade */
async function uidDoLogin(token) {
  const [cabecalho, corpo, assinatura] = token.split('.');
  const h = lerJson(cabecalho), d = lerJson(corpo);
  const agora = Math.floor(Date.now() / 1000);
  if (h.alg !== 'RS256' || d.aud !== PROJETO || d.iss !== 'https://securetoken.google.com/' + PROJETO) return null;
  if (!(d.exp > agora) || !(d.iat <= agora + 60) || !d.sub) return null;
  const { keys } = await (await fetch(CHAVES_GOOGLE, { cf: { cacheTtl: 3600 } })).json();
  const jwk = keys.find((k) => k.kid === h.kid);
  if (!jwk) return null;
  const chave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', chave, bytes(assinatura), texto.encode(cabecalho + '.' + corpo));
  return ok ? d.sub : null;
}

export default {
  async fetch(req, env) {
    const origem = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGENS.includes(origem) ? origem : ORIGENS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization',
      Vary: 'Origin',
    };
    const responde = (status, dados) => Response.json(dados, { status, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return responde(405, { erro: 'Método não permitido' });
    if (!env.CLD_API_KEY || !env.CLD_API_SECRET || !env.ADMIN_UID) return responde(500, { erro: 'Assinador sem configuração' });

    let uid = null;
    try {
      uid = await uidDoLogin((req.headers.get('Authorization') || '').replace(/^Bearer /, ''));
    } catch (e) { /* login inválido */ }
    if (!uid) return responde(401, { erro: 'Faça login no painel novamente' });
    if (uid !== env.ADMIN_UID.trim()) return responde(403, { erro: 'Usuário sem permissão para enviar fotos' });

    /* o Cloudinary exige os parâmetros em ordem alfabética, seguidos do segredo */
    const params = { allowed_formats: FORMATOS, timestamp: String(Math.floor(Date.now() / 1000)), upload_preset: PRESET };
    const base = Object.keys(params).sort().map((k) => k + '=' + params[k]).join('&');
    const resumo = await crypto.subtle.digest('SHA-1', texto.encode(base + env.CLD_API_SECRET));
    const signature = [...new Uint8Array(resumo)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return responde(200, { ...params, signature, api_key: env.CLD_API_KEY });
  },
};
