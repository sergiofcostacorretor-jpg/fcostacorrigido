/* costinha.js — FCosta (01/01/2027)
   O Costinha, mascote da FCosta, apontando para uma plaquinha com um recado curto. Só imagem parada: sem vídeo e sem animação.
   Para mudar um recado, troque o texto na lista RECADOS. Para tirar de uma página, apague a linha dela.
   Cada linha: página: [onde entra (seletor), 'antes' ou 'depois', título, recado]. Ele aponta para a esquerda: o texto fica sempre à esquerda dele. */
(function () {
  var RECADOS = {
    '': ['#caminhos .sec-hd', 'depois', 'Prazer, eu sou o Costinha!', 'Toque no que você precisa. Eu mostro o caminho.'],
    'comprar': ['main.imoveis-wrap', 'antes', 'Vamos achar a sua casa?', 'Toque na foto do imóvel para ver tudo.'],
    'alugar': ['main.imoveis-wrap', 'antes', 'Procurando para alugar?', 'Conte o que precisa. O Sérgio procura para você.'],
    'lancamentos': ['main.imoveis-wrap', 'antes', 'Olha só os lançamentos!', 'Toque na foto para conhecer cada um.'],
    'financiamento': ['.hero', 'depois', 'Financiar é mais simples com ajuda!', 'Simule aqui e tire suas dúvidas com o Sérgio.'],
    'anuncie': ['#form', 'antes', 'Vamos anunciar o seu imóvel!', 'Preencha a ficha aqui embaixo. É rápido.'],
    'cdhu': ['main .btn', 'depois', 'Imóvel da CDHU? Eu explico!', 'Leia com calma e tire suas dúvidas com o Sérgio.'],
    'servicos': ['main .btn', 'depois', 'Deixa que a gente ajuda!', 'Veja o que separar para cada serviço.']
  };
  var IMG = '/costinha.webp?v=1';
  var pg = location.pathname.replace(/^\/|\/$/g, '').replace(/(^|\/)index(\.html)?$/, '').replace(/\.html$/, '');
  var r = RECADOS[pg]; if (!r || document.querySelector('.costinha')) return;
  var alvo = document.querySelector(r[0]); if (!alvo) return;

  var st = document.createElement('style');
  st.textContent =
    'html body .costinha{position:relative;display:flex;align-items:center;box-sizing:border-box;width:min(760px,calc(100% - 28px));min-height:132px;margin:44px auto 26px!important;padding:22px 186px 22px 32px!important;border:0!important;border-radius:16px!important;text-align:left;' +
    'background:var(--par4,none),var(--esc,none),linear-gradient(180deg,#f4f6f7,#ced3d7)!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 2px rgba(0,0,0,.14),0 0 0 1px #0a0c0e,0 5px 9px rgba(0,0,0,.45)!important}' +
    'html body .sec .costinha{width:min(760px,100%)}' +
    'html body .costinha b{display:block;margin:0 0 5px!important;color:#1b2025!important;-webkit-text-fill-color:#1b2025!important;font:700 27px/1.12 "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important}' +
    'html body .costinha span{display:block;color:#333b43!important;-webkit-text-fill-color:#333b43!important;font:600 19px/1.3 "Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important}' +
    'html body .costinha img{position:absolute!important;right:14px;bottom:0;width:auto!important;height:172px!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;pointer-events:none}' +
    'html body .sec .costinha{margin-top:34px!important}' +
    '@media(max-width:640px){html body .costinha{min-height:122px;padding:20px 136px 20px 22px!important;margin:36px auto 22px!important}html body .costinha b{font-size:22px!important}html body .costinha span{font-size:17px!important}html body .costinha img{height:142px!important;right:6px}}' +
    '@media print{.costinha{display:none!important}}';
  document.head.appendChild(st);

  var d = document.createElement('div'), t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'), i = new Image(549, 640);
  d.className = 'costinha'; b.textContent = r[2]; s.textContent = r[3];
  i.alt = 'Costinha, o mascote da FCosta Corretor, apontando'; i.decoding = 'async'; i.src = IMG;
  t.appendChild(b); t.appendChild(s); d.appendChild(t); d.appendChild(i);
  alvo.parentNode.insertBefore(d, r[1] === 'antes' ? alvo : alvo.nextSibling);
})();
