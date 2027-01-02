/* costinha.js — FCosta (01/01/2027)
   O Costinha, mascote da FCosta, apontando para uma plaquinha com um recado curto. Só imagem parada: sem vídeo e sem animação.
   Para mudar um recado, troque o texto na lista RECADOS. Para tirar de uma página, apague a linha dela.
   Cada linha: página: [onde entra (seletor), 'antes' ou 'depois', título, recado, botão, endereço do botão]. Os dois últimos são opcionais:
   é o próximo passo daquela página (02/01/2027, pedido do Sérgio: o Costinha ensina o caminho em todas as páginas).
   Páginas geradas (imóvel, lançamento, região, artigo) usam a lista GRUPOS, pelo começo do endereço. Quem carrega este arquivo nelas é o inicio.js. Ele aponta para a esquerda: o texto fica sempre à esquerda dele. */
(function () {
  var ZAP = 'https://wa.me/5511927614331';
  var RECADOS = {
    '': ['#caminhos .sec-hd', 'depois', 'Prazer, eu sou o Costinha!', 'Toque onde quiser que eu te ajudo.'],
    'comprar': ['main.imoveis-wrap', 'antes', 'Vamos achar a sua casa?', 'Toque na foto do imóvel para ver tudo.'],
    'alugar': ['main.imoveis-wrap', 'antes', 'Procurando para alugar?', 'Conte o que precisa. O Sérgio procura para você.'],
    'lancamentos': ['main.imoveis-wrap', 'antes', 'Olha só os lançamentos!', 'Toque na foto para conhecer cada um.'],
    'financiamento': ['.hero', 'depois', 'Financiar é mais simples com ajuda!', 'Simule aqui e tire suas dúvidas com o Sérgio.'],
    'anuncie': ['#form', 'antes', 'Vamos anunciar o seu imóvel!', 'Preencha a ficha aqui embaixo. É rápido.'],
    'cdhu': ['main .btn', 'depois', 'Imóvel da CDHU? Eu explico!', 'Leia com calma e tire suas dúvidas com o Sérgio.'],
    'servicos': ['main .btn', 'depois', 'Deixa que a gente ajuda!', 'Veja o que separar para cada serviço.'],
    'imovel': ['#sec-desc', 'antes', 'Gostou deste imóvel?', 'Veja as fotos e os detalhes. Depois, simule a parcela.', 'Simular parcela', '/financiamento'],
    'galeria': ['.gl-wrap', 'antes', 'Veja as fotos à vontade!', 'Toque na foto para ver maior. Preços e detalhes ficam em Comprar.', 'Ver imóveis', '/comprar'],
    'vitrine': ['.bar', 'antes', 'Escolha o seu imóvel!', 'Toque em À venda, Aluguel ou Lançamentos.'],
    'panfletos': ['.filtros-wrap', 'depois', 'Aqui ficam os panfletos!', 'Toque em um deles para abrir.', 'Ver lançamentos', '/lancamentos'],
    'tv_costa': ['.barra', 'depois', 'Aqui é a TV FCosta!', 'Use os botões para trocar de vídeo.', 'Ver imóveis', '/comprar'],
    'avaliacao': ['.acesso-box .form-grupo', 'antes', 'Quer uma avaliação?', 'Preencha aqui embaixo e toque no botão.'],
    'inquilino': ['.wnav', 'depois', 'Vai alugar? Eu te guio!', 'Toque no assunto aqui em cima para ler.', 'Procurar imóvel', '/alugar'],
    'calculadora-reajuste': ['.bloco-calc', 'antes', 'Vamos calcular o aluguel?', 'Escolha o índice, ponha o valor e toque em Calcular.'],
    'documentacao-imoveis': ['nav.tabs', 'depois', 'Papelada? Eu te ajudo!', 'Toque em uma aba aqui em cima e veja a lista.', 'Tirar uma dúvida', ZAP],
    'cartorio': ['.nav-bar', 'depois', 'Vamos entender o cartório?', 'Toque no assunto aqui em cima. Eu te levo até ele.', 'Ver os documentos', '/documentacao-imoveis'],
    'legislacao': ['.stats-bar', 'depois', 'Procurando uma lei?', 'Escreva o assunto na busca ou toque na lei para ler.', 'Tirar uma dúvida', ZAP],
    'judicial': ['.hero', 'depois', 'Precisa de uma perícia?', 'Leia como funciona e depois fale com a gente.', 'Falar no WhatsApp', ZAP],
    'pericia': ['.hero', 'depois', 'Precisa de uma perícia?', 'Leia como funciona e depois fale com a gente.', 'Falar no WhatsApp', ZAP],
    'blog': ['.busca-wrap', 'antes', 'Dicas para você!', 'Toque no título para ler.', 'Ver imóveis', '/comprar'],
    'fcosta-shop': ['.filtros', 'depois', 'Bem-vindo à lojinha!', 'Toque no produto para conhecer.'],
    'politica': ['.container .content', 'antes', 'Aqui falamos dos seus dados!', 'Leia com calma. Ficou com dúvida? Pergunte.', 'Tirar uma dúvida', ZAP],
    'certificado': ['.container .content', 'antes', 'Estas são as regras do site!', 'Leia com calma. Ficou com dúvida? Pergunte.', 'Tirar uma dúvida', ZAP]
  };
  var GRUPOS = [
    [/^comprar-/, ['main > h2', 'antes', 'Gostou deste imóvel?', 'Veja os detalhes aqui embaixo. Depois, simule a parcela.', 'Simular parcela', '/financiamento']],
    [/^lancamento-/, ['main > h2', 'antes', 'Gostou do lançamento?', 'Veja os detalhes aqui embaixo. Depois, simule a parcela.', 'Simular parcela', '/financiamento']],
    [/^imoveis-/, ['main .btn', 'depois', 'Conheça a região comigo!', 'Toque na foto do imóvel para ver tudo.', 'Ver imóveis', '/comprar']],
    [/^artigos\//, ['main .dt', 'depois', 'Boa leitura!', 'No fim da página tem como tirar sua dúvida.', 'Mais dicas', '/blog']]
  ];
  var IMG = '/costinha.webp?v=1';
  var pg = location.pathname.replace(/^\/|\/$/g, '').replace(/(^|\/)index(\.html)?$/, '').replace(/\.html$/, '');
  var r = RECADOS[pg]; GRUPOS.forEach(function (g) { if (!r && g[0].test(pg)) r = g[1]; }); if (!r || document.querySelector('.costinha')) return;
  var alvo = document.querySelector(r[0]); if (!alvo) return;

  var st = document.createElement('style');
  st.textContent =
    'html body .costinha{position:relative;display:flex;flex:none;align-items:center;box-sizing:border-box;width:min(760px,calc(100% - 28px));min-height:132px;margin:44px auto 26px!important;padding:22px 186px 22px 32px!important;border:0!important;border-radius:16px!important;text-align:left;' +
    'background:var(--par4,none),var(--esc,none),linear-gradient(180deg,#f4f6f7,#ced3d7)!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 2px rgba(0,0,0,.14),0 0 0 1px #0a0c0e,0 5px 9px rgba(0,0,0,.45)!important}' +
    'html body .sec .costinha{width:min(760px,100%)}' +
    'html body .costinha b{display:block;margin:0 0 5px!important;color:#1b2025!important;-webkit-text-fill-color:#1b2025!important;font:700 27px/1.12 "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important}' +
    'html body .costinha span{display:block;color:#333b43!important;-webkit-text-fill-color:#333b43!important;font:600 19px/1.3 "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important}' +
    'html body .costinha a{display:inline-flex;align-items:center;min-height:44px;margin:12px 0 0!important;padding:0 16px!important;box-sizing:border-box;border:0!important;border-radius:10px!important;background:linear-gradient(180deg,#59616a,#343a41 48%,#2c3137 52%,#1d2125)!important;color:#F0DDB2!important;-webkit-text-fill-color:#F0DDB2!important;font:700 17px/1.1 "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important;text-decoration:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 3px 0 #0c0e10,0 5px 8px rgba(0,0,0,.4)!important}' +
    'html body .costinha img{position:absolute!important;right:14px;bottom:0;width:auto!important;height:172px!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;pointer-events:none}' +
    'html body .sec .costinha{margin-top:34px!important}' +
    '@media(max-width:640px){html body .costinha{min-height:122px;padding:20px 136px 20px 22px!important;margin:36px auto 22px!important}html body .costinha b{font-size:22px!important}html body .costinha span{font-size:17px!important}html body .costinha a{font-size:16px!important;padding:0 12px!important;white-space:nowrap}html body .costinha img{height:142px!important;right:6px}}' +
    '@media(max-width:980px){.corpo-grid>.costinha{order:2}}' +
    '@media print{.costinha{display:none!important}}';
  document.head.appendChild(st);

  var d = document.createElement('div'), t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'), i = new Image(549, 640);
  d.className = 'costinha'; b.textContent = r[2]; s.textContent = r[3];
  i.alt = 'Costinha, o mascote da FCosta Corretor, apontando'; i.decoding = 'async'; i.src = IMG;
  t.appendChild(b); t.appendChild(s);
  if (r[4]) { var a = document.createElement('a'); a.href = r[5]; a.textContent = r[4]; t.appendChild(a); }
  d.appendChild(t); d.appendChild(i);
  alvo.parentNode.insertBefore(d, r[1] === 'antes' ? alvo : alvo.nextSibling);
})();
