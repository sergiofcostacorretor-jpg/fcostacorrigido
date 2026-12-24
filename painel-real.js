/* ═══ PAINEL REALISTA NAS OUTRAS PÁGINAS DO SITE (23/12/2026) ═══
   Cópia do painel-real.js da Central FCosta. Só aparência.
   - Cada botão vira uma tecla em relevo, com a MESMA cor que a página já dava a ele.
   - O topo, os cartões e os campos ganham cara de metal e de visor. Sem animações.
   - Não vale para impressão nem para folhas de contrato, recibo e laudo.
   Para desligar: apague a linha do painel-real.js da página. */
(function () {
  'use strict';
  if (window.__painelReal) return; window.__painelReal = 1;
  var pg = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  /* estas têm folha própria: painel-real.css e painel-real-adm.css */
  if (document.querySelector('link[href*="painel-real.css"],link[href*="painel-real-adm.css"]')) return;
  var raiz = document.documentElement;
  if (raiz.hasAttribute('data-painel')) return;

  var SITE = document.currentScript && document.currentScript.hasAttribute('data-site');

  var ESC = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'600\' height=\'300\'%3E%3Cfilter id=\'a\' x=\'0\' y=\'0\' width=\'100%25\' height=\'100%25\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.003 1.1\' numOctaves=\'3\' seed=\'4\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .42 0 0 0 -.1\'/%3E%3C/filter%3E%3Crect width=\'600\' height=\'300\' filter=\'url(%23a)\'/%3E%3C/svg%3E")';
  var PAR = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3CradialGradient id=\'g\' cx=\'.35\' cy=\'.28\' r=\'.85\'%3E%3Cstop offset=\'0\' stop-color=\'%23f7f9fa\'/%3E%3Cstop offset=\'.45\' stop-color=\'%239aa2a9\'/%3E%3Cstop offset=\'1\' stop-color=\'%23434a51\'/%3E%3C/radialGradient%3E%3Ccircle cx=\'16\' cy=\'16\' r=\'15.5\' opacity=\'.6\'/%3E%3Ccircle cx=\'16\' cy=\'16\' r=\'13\' fill=\'url(%23g)\'/%3E%3Cpath transform=\'rotate(28 16 16)\' d=\'M14.2 7h3.6v7.2H25v3.6h-7.2V25h-3.6v-7.2H7v-3.6h7.2z\' fill=\'%2314181c\'/%3E%3C/svg%3E")';
  var st = document.createElement('style'); st.id = 'painel-real-paginas'; st.media = 'screen';
  st.textContent =
    '.pk-t.pk-t.pk-t{background-color:var(--pk)!important;background-image:linear-gradient(180deg,rgba(255,255,255,var(--pg,.24)),rgba(255,255,255,.03) 48%,rgba(0,0,0,.03) 52%,rgba(0,0,0,.2))!important;border-color:transparent!important;' +
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 3px rgba(0,0,0,.2),0 3px 0 color-mix(in srgb,var(--pk) 50%,#000),0 5px 6px rgba(0,0,0,.4),0 0 0 2px #0c0e11!important;transition:none!important;touch-action:manipulation}' +
    '@media(hover:hover){.pk-t.pk-t.pk-t:hover:not(:disabled){filter:brightness(1.07) saturate(1.1)}}' +
    '.pk-t.pk-t.pk-t:active:not(:disabled){transform:translateY(2px);box-shadow:inset 0 2px 5px rgba(0,0,0,.4),0 1px 0 color-mix(in srgb,var(--pk) 50%,#000),0 0 0 2px #0c0e11!important}' +
    '.pk-t.pk-t.pk-t:is(.on,.ativo,.active,.sel,[aria-pressed=true],[aria-selected=true]){box-shadow:inset 0 0 9px 2px rgba(255,255,255,.4),0 1px 0 color-mix(in srgb,var(--pk) 50%,#000),0 0 0 2px #0c0e11,0 0 13px 4px color-mix(in srgb,var(--pk) 70%,transparent)!important}' +
    '.pk-t.pk-t.pk-t:focus-visible{outline:3px solid #ff9f1a!important;outline-offset:3px}' +
    '.pk-r.pk-r{background-image:' + PAR + ',' + PAR + ',' + ESC + ',linear-gradient(180deg,rgba(255,255,255,.2),transparent 45%,rgba(0,0,0,.2)),var(--pi,none)!important;background-size:11px 11px,11px 11px,600px 300px,auto,auto!important;background-position:5px 5px,calc(100% - 5px) 5px,0 0,0 0,0 0!important;background-repeat:no-repeat,no-repeat,repeat,repeat,no-repeat!important;' +
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 2px rgba(0,0,0,.35),0 1px 0 #0a0c0e,0 4px 9px rgba(0,0,0,.35)!important}' +
    '#fca-flut{width:auto!important}' +
    '.pk-c.pk-c{box-shadow:inset 0 1px 0 rgba(255,255,255,var(--pl,.9)),inset 0 -2px 2px rgba(0,0,0,.12),0 0 0 1px rgba(0,0,0,.35),0 4px 7px rgba(0,0,0,.26)!important}' +
    '.pk-i.pk-i{box-shadow:inset 0 2px 5px rgba(0,0,0,.3),inset 0 0 0 1px rgba(0,0,0,.28),0 1px 0 rgba(255,255,255,.3)!important}' +
    'body.pk-f{background-image:' + ESC + '!important;background-size:600px 300px!important;background-repeat:repeat!important}' +
    '.pk-medir,.pk-medir *,.pk-medir *::before{transition:none!important}' +
    'html{scroll-behavior:auto!important}*,*::before,*::after{animation:none!important;transition:none!important}';


  /* páginas públicas (data-site): superfícies de alumínio e grafite, visores e letra iguais aos da Central */
  if (SITE) {
    var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Share+Tech+Mono&display=swap'; document.head.appendChild(lk);
    var P4 = PAR + ' 8px 8px/13px 13px no-repeat,' + PAR + ' calc(100% - 8px) 8px/13px 13px no-repeat,' + PAR + ' 8px calc(100% - 8px)/13px 13px no-repeat,' + PAR + ' calc(100% - 8px) calc(100% - 8px)/13px 13px no-repeat,';
    var GRA = ESC + ',linear-gradient(165deg,#4b5259 0%,#33393f 38%,#23282d 100%)!important', ALU = ESC + ',linear-gradient(170deg,#fbfcfc,#d3d8dc)!important';
    var CH = 'box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -2px 3px rgba(0,0,0,.5),0 0 0 1px #0a0c0e,0 3px 5px rgba(0,0,0,.55)!important';
    var CL = 'box-shadow:inset 0 1px 0 #fff,inset 0 -2px 2px rgba(0,0,0,.12),0 0 0 1px rgba(0,0,0,.55),0 4px 7px rgba(0,0,0,.3)!important';
    st.textContent +=
      'body :where(*):not(i):not([class*="fa-"]):not(svg):not(svg *):not(code){font-family:"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif!important}' +
      /* parede de chapas em 3D (mesmas imagens do painel-real.css) */
      'body.sf-c{background:#aeb4b9 url(/fundo-parede-claro.webp) 50% 0/1200px 900px repeat!important}body.sf-e{background:#1b1f24 url(/fundo-parede-escuro.webp) 50% 0/1200px 900px repeat!important}' +
      'body.sf-e .sf-g.sf-g.sf-g,body.sf-c .sf-a.sf-a.sf-a{background:none!important}body.sf-c .sf-g.sf-g.sf-g{background:url(/fundo-parede-escuro.webp) 50% 0/1200px 900px repeat!important;box-shadow:inset 0 0 0 1px #000,0 6px 12px rgba(0,0,0,.45)!important}body.sf-e .sf-a.sf-a.sf-a{background:url(/fundo-parede-claro.webp) 50% 0/1200px 900px repeat!important}' +
      '@media(min-width:1200px){body.sf-c,body.sf-e .sf-a.sf-a.sf-a{background:url(/fundo-lado-claro.webp) 0 0/192px 900px repeat-y,url(/fundo-lado-claro-d.webp) 100% 0/192px 900px repeat-y,#aeb4b9 url(/fundo-parede-claro.webp) 50% 0/1200px 900px repeat!important}body.sf-e,body.sf-c .sf-g.sf-g.sf-g{background:url(/fundo-lado-escuro.webp) 0 0/192px 900px repeat-y,url(/fundo-lado-escuro-d.webp) 100% 0/192px 900px repeat-y,#1b1f24 url(/fundo-parede-escuro.webp) 50% 0/1200px 900px repeat!important}}' +
      '@media(max-width:699px){body.sf-c,body.sf-e,body.sf-c .sf-g.sf-g.sf-g,body.sf-e .sf-a.sf-a.sf-a{background-size:800px 600px!important}}' +
      'body .sf-bar.sf-bar.sf-bar.sf-bar{background:' + GRA + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 0 #0a0c0e,0 5px 9px rgba(0,0,0,.35)!important}body .sf-a.sf-bar.sf-bar.sf-bar.sf-bar{background:' + ALU + '}' +
      '.sf-mio.sf-mio{isolation:isolate;padding-top:max(52px,3vw)!important;padding-bottom:58px!important}.sf-mio.sf-mio::after{display:none!important}.sf-mio.sf-mio::before{content:""!important;display:block!important;position:absolute!important;inset:20px max(10px,calc(50% - 560px)) 24px!important;width:auto!important;height:auto!important;z-index:-1!important;opacity:1!important;transform:none!important;filter:none!important;pointer-events:none;border:0!important;border-radius:16px!important;background:' + P4 + GRA + ';' + CH + '}.sf-a.sf-mio.sf-mio::before{background:' + P4 + ALU + ';' + CL + '}' +
      '.sf-solto{border-radius:16px!important;box-sizing:border-box!important}.sf-solto.sf-ap{padding:24px 26px!important}.sf-solto.sf-ar{margin-top:18px!important;margin-bottom:18px!important}.sf-solto.sf-cel{margin-left:8px!important;margin-right:8px!important;width:auto!important;max-width:none!important}' +
      '.sf-pg.sf-pg.sf-pg{background:' + GRA + ';' + CH + ';border-color:transparent!important}.sf-pg.sf-p4.sf-p4{background:' + P4 + GRA + '}' +
      '.sf-pa.sf-pa.sf-pa{background:' + ALU + ';' + CL + ';border-color:transparent!important}.sf-pa.sf-p4.sf-p4{background:' + P4 + ALU + '}' +
      '.sf-lcd.sf-lcd.sf-lcd{background:linear-gradient(180deg,rgba(255,255,255,.28),transparent 30%),linear-gradient(180deg,#a9c48d,#cfe2b4 40%)!important;color:#16240f!important;-webkit-text-fill-color:#16240f!important;border-color:transparent!important;border-radius:8px!important;font-weight:600!important;box-shadow:inset 0 3px 8px rgba(20,40,5,.55),inset 0 0 0 2px #1a2214,0 0 0 4px #15181b!important}.sf-lcd::placeholder{color:#3c5230!important;-webkit-text-fill-color:#3c5230!important;opacity:1!important}.sf-lcd option{background:#dcebc6!important;color:#16240f!important}' +
      '.sf-tx.sf-tx.sf-tx{color:var(--sft)!important;-webkit-text-fill-color:var(--sft)!important;background-image:none!important;opacity:1!important;text-shadow:none!important}';
  }

  var TEC = 'button,input[type=button],input[type=submit],input[type=reset],[role=button],a,label[class*=btn],label[class*=bot]';
  var CAR = '.card,.cartao,.box,.bloco,.painel,.panel,.caixa,.kpi,.item,.secao,fieldset,main>section,.wrap>section,.container>section,details';
  var CAM = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=button]):not([type=submit]):not([type=reset]):not([type=hidden]),select,textarea';
  /* papel e arte que vira imagem ou PDF: não tocar */
  var PAPEL = '.folha,.page,.pagina,.a4,.sheet,.paper,.papel,.doc,.documento,.contrato,.recibo,.preview,.previa,.banner,.arte,.slide,[id*=folha],[id*=preview],[id*=previa],[id*=documento],[id*=banner],[contenteditable=true],canvas,#fc-sino,#fca-fundo,.leaflet-container,.maplibregl-map,.mapboxgl-map';

  function cor(s) { var m = (s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; var v = m[1].split(/[\s,\/]+/).map(parseFloat); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; }
  function luz(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function corDoFundo(cs) {
    var c = cor(cs.backgroundColor); if (c && c[3] > 0.5) return c;
    if (/gradient/.test(cs.backgroundImage)) {
      var l = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(cor).filter(function (x) { return x && x[3] > 0.5; });
      if (l.length) { var a = l[0], b = l[l.length - 1]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1]; }
    }
    return null;
  }
  function todos(base, sel) { var l = [].slice.call(base.querySelectorAll(sel)); if (base.matches && base.matches(sel)) l.unshift(base); return l; }
  function livre(e) { return !e.closest(PAPEL); }

  function vestir(base) {
    var tec = todos(base, TEC).filter(livre), car = todos(base, CAR).filter(function (e) { return livre(e) && !e.querySelector(PAPEL); }), cam = todos(base, CAM).filter(livre);
    var plano = [];
    raiz.classList.add('pk-medir');
    tec.forEach(function (e) { e.classList.remove('pk-t'); }); car.forEach(function (e) { e.classList.remove('pk-c'); }); cam.forEach(function (e) { e.classList.remove('pk-i'); });
    /* primeiro só lê, depois só escreve: não pesa no celular */
    tec.forEach(function (e) {
      var cs = getComputedStyle(e), tx = cor(cs.color) || [0, 0, 0, 1], c = corDoFundo(cs), w = e.offsetWidth;
      if (w && (w < 28 || e.offsetHeight < 22)) return;                  /* x pequeno, bolinha */
      if (/url\(/.test(cs.backgroundImage)) return;                       /* botão que é foto */
      if (e.tagName === 'A') {                                            /* link comum fica como está: só vira tecla o que já parece botão */
        if (!/flex|inline-block|^block/.test(cs.display) || parseFloat(cs.borderTopLeftRadius) < 5 || parseFloat(cs.paddingLeft) < 6 && !(c && w > 100) || e.offsetHeight > 130) return;
      }
      if (!c) { if (parseFloat(cs.borderTopWidth) < 1 || cs.borderTopStyle === 'none') return; c = luz(tx) > 0.55 ? [52, 58, 65] : [232, 236, 239]; }
      plano.push([e, 'pk-t', { '--pk': 'rgb(' + c.slice(0, 3).map(Math.round).join(',') + ')', '--pg': luz(tx) > 0.6 ? '.2' : '.6' }]);
    });
    car.forEach(function (e) {
      var cs = getComputedStyle(e), c = corDoFundo(cs);
      if (c && parseFloat(cs.borderTopLeftRadius) >= 4 && cs.position !== 'fixed') plano.push([e, 'pk-c', { '--pl': luz(c) < 0.45 ? '.2' : '.9' }]);
    });
    cam.forEach(function (e) { var c = cor(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.5) plano.push([e, 'pk-i', {}]); });
    plano.forEach(function (p) { for (var k in p[2]) p[0].style.setProperty(k, p[2][k]); p[0].classList.add(p[1]); });
    raiz.classList.remove('pk-medir');
  }

  /* ── data-site: escolhe metal claro ou escuro conforme a cor que cada parte já tinha ── */
  var sfOk = 0;
  function razao(a, b) { function l(c) { return [0, 1, 2].map(function (i) { var v = c[i] / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); } var x = l(a), y = l(b), p = .2126 * x[0] + .7152 * x[1] + .0722 * x[2], q = .2126 * y[0] + .7152 * y[1] + .0722 * y[2]; return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }
  function superficies(base) {
    var vw = innerWidth, plano = [], corpo = document.body, l = [].slice.call(base.querySelectorAll('header,nav,main,section,article,aside,footer,div,details,fieldset,form,ul,li,table,tbody,tr,th,td'));
    if (base !== corpo) l.unshift(base);
    raiz.classList.add('pk-medir');
    if (!sfOk) { var cb = corDoFundo(getComputedStyle(corpo)) || corDoFundo(getComputedStyle(raiz)) || [255, 255, 255, 1]; plano.push([corpo, luz(cb) < .45 ? 'sf-e' : 'sf-c']); sfOk = 1; }
    l.forEach(function (e) {
      if (!livre(e) || e.dataset.sf || e.closest('.pk-t,#fc-sair,.fc-home')) return;
      var cs = getComputedStyle(e), c = corDoFundo(cs), r = e.getBoundingClientRect();
      if (!c || c[3] < .3 && !/gradient/.test(cs.backgroundImage) || /url\(/.test(cs.backgroundImage) || !r.width || r.height < 34) return;
      var sat = Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]), lz = luz(c), raio = parseFloat(cs.borderTopLeftRadius) || 0;
      if (/^(TR|TD|TH|TBODY)$/.test(e.tagName)) { if (lz > .45) return; plano.push([e, 'sf-pg']); return; }
      if (sat > 70 || r.width < 90) return;
      if (r.width >= vw * .94 && raio < 5) plano.push([e, lz < .45 ? 'sf-g' : 'sf-a', 0, /^(HEADER|NAV)$/.test(e.tagName) && r.height < 170 || r.height < 110 || /fixed|sticky/.test(cs.position)]);
      else if (raio >= 5 && raio < 60) plano.push([e, lz < .45 ? 'sf-pg' : 'sf-pa', r.width > 200 && r.height > 90 && parseFloat(cs.paddingLeft) >= 15 && parseFloat(cs.paddingTop) >= 15]);
    });
    plano.forEach(function (p) { p[0].dataset.sf = 1; p[0].classList.add(p[1]); if (p[2]) p[0].classList.add('sf-p4'); if (p[3]) p[0].classList.add('sf-bar'); });
    todos(base, CAM).filter(livre).forEach(function (e) { e.classList.add('sf-lcd'); });
    raiz.classList.remove('pk-medir');
  }
  /* texto solto sobre a parede ganha uma placa própria, para não passar por cima de rebite nem de cano */
  function placas() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, alvos = [], vw = innerWidth, plano = [];
    while (n = w.nextNode()) {
      var e = n.parentElement; if (!n.nodeValue.trim() || !e || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || !livre(e) || !e.offsetWidth || e.closest('#fc-sair,.fc-home,.sf-bar,.pk-t,.pk-c,.sf-pg,.sf-pa')) continue;
      var x = e, topo = null, ok = 1;
      while (x && x !== document.body && !/\bsf-[ga]\b/.test(x.className)) { var cs = getComputedStyle(x), c = corDoFundo(cs); if (/fixed|absolute/.test(cs.position) || /url\(/.test(cs.backgroundImage) || c && c[3] > .85) { ok = 0; break; } topo = x; x = x.parentElement; }
      if (!ok || !topo || !x) continue;
      /* uma caixa que envolve várias faixas não é placa: desce até o pedaço certo */
      while (topo !== e && topo.querySelector('.sf-g,.sf-a')) { var f = topo.firstElementChild; while (f && !f.contains(e)) f = f.nextElementSibling; if (!f) break; topo = f; }
      if (topo.tagName === 'MAIN' && topo.children.length > 1 && topo.offsetWidth >= vw * .94 && topo !== e) { var g = topo.firstElementChild; while (g && !g.contains(e)) g = g.nextElementSibling; if (g) topo = g; }
      if (alvos.indexOf(topo) < 0) { alvos.push(topo); var t = getComputedStyle(topo), larg = topo.getBoundingClientRect().width; if (/inline$/.test(t.display)) continue;
        plano.push([topo, x === document.body ? x.classList.contains('sf-e') : x.classList.contains('sf-g'), Math.min(parseFloat(t.paddingLeft), parseFloat(t.paddingTop)) < 14, larg >= vw * .94 && vw < 1000, topo.offsetHeight > 90, parseFloat(t.marginTop) < 14]); }
    }
    /* faixa com vários textos soltos (título, subtítulo, etiquetas): uma placa só atrás de todos */
    plano = plano.filter(function (p) {
      var pai = p[0].parentElement; if (pai === document.body || !/\bsf-[ga]\b/.test(pai.className) || plano.filter(function (q) { return q[0].parentElement === pai; }).length < 2) return true;
      if (!pai.classList.contains('sf-mio')) { if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative'; pai.classList.add('sf-mio'); }
      return false;
    });
    plano.forEach(function (p) { var k = p[0].classList; k.add('sf-solto', p[1] ? 'sf-pg' : 'sf-pa'); if (p[2]) k.add('sf-ap'); if (p[3]) k.add('sf-cel'); if (p[4]) k.add('sf-p4'); if (p[5]) k.add('sf-ar'); });
  }
  function atras(e) {
    for (var x = e; x && x.nodeType === 1; x = x.parentElement) {
      var k = x.classList;
      if (k.contains('sf-lcd') || x.tagName === 'IMG') return null;
      if (k.contains('pk-t')) { var p = cor(x.style.getPropertyValue('--pk')); return p || null; }
      if (k.contains('sf-g') || k.contains('sf-pg') || k.contains('sf-e')) return [58, 64, 70];
      if (k.contains('sf-a') || k.contains('sf-pa') || k.contains('sf-c')) return [214, 219, 223];
      var cs = getComputedStyle(x); if (/url\(/.test(cs.backgroundImage)) return null;
      if (!(cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text')) { var c = corDoFundo(cs); if (c && c[3] > .6) return c; }
    }
    return null;
  }
  /* letra que ficaria apagada sobre o metal ganha uma cor que se lê bem */
  function letras(base) {
    var w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, null), n, feitos = [], plano = [];
    while (n = w.nextNode()) {
      var e = n.parentElement; if (!n.nodeValue.trim() || !e || feitos.indexOf(e) > -1 || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(e.tagName) || e.closest('svg,#fc-sair,.fc-home') || !livre(e)) continue;
      feitos.push(e); e.classList.remove('sf-tx');
      var f = atras(e); if (!f) continue;
      var cs = getComputedStyle(e), clip = cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text', c = clip ? (cor(cs.backgroundImage) || [201, 169, 110, 1]) : cor(cs.webkitTextFillColor || cs.color); if (!c) continue;
      var a = c[3], m = [0, 1, 2].map(function (i) { return c[i] * a + f[i] * (1 - a); });
      if (razao(m, f) >= 4.5 && !clip) continue;
      var dour = clip || c[0] - c[2] > 40 && c[0] > 110, claro = luz(f) > .45;
      plano.push([e, claro ? (dour ? '#6b4300' : '#1b2025') : (dour ? '#ffc46b' : '#eef2f5')]);
    }
    plano.forEach(function (p) { p[0].style.setProperty('--sft', p[1]); p[0].classList.add('sf-tx'); });
  }
  function fundoETopo() {
    var b = document.body; b.classList.remove('pk-f');
    if (getComputedStyle(b).backgroundImage === 'none' && !/gradient|url/.test(getComputedStyle(raiz).backgroundImage)) b.classList.add('pk-f');
    var t = [].slice.call(document.querySelectorAll('header,#fc-barra,.topo,.topbar,.cabecalho,.header')).filter(function (e) { return livre(e) && !e.parentElement.closest('.pk-r'); });
    for (var i = 0; i < t.length; i++) {
      var e = t[i]; e.classList.remove('pk-r');
      var cs = getComputedStyle(e), c = corDoFundo(cs), r = e.getBoundingClientRect();
      if (!c || /url\(/.test(cs.backgroundImage) || r.width < innerWidth * 0.6 || r.height > 320) continue;
      e.style.setProperty('--pi', cs.backgroundImage); e.classList.add('pk-r'); break;
    }
  }
  var obs, fila = [], esp = 0, OPC = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-theme', 'aria-pressed', 'aria-selected', 'disabled'] };
  function rodar() {
    esp = 0; var l = fila; fila = [];
    if (l.indexOf(document.body) > -1 || l.length > 60) l = [document.body];
    l = l.filter(function (e, i) { return e.isConnected && l.indexOf(e) === i && !l.some(function (o) { return o !== e && o.contains(e); }); });
    obs.disconnect();
    try { if (SITE) l.forEach(superficies); l.forEach(vestir); if (l[0] === document.body && !SITE) fundoETopo(); if (SITE) { placas(); l.forEach(letras); } } catch (er) { }
    obs.observe(raiz, OPC);
  }
  function pedir(e) { fila.push(e); if (!esp) esp = setTimeout(rodar, 90); }
  function ligar() {
    document.head.appendChild(st);
    obs = new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'childList') { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && !/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) pedir(document.body.contains(n) ? n : document.body); }); }
        else pedir(m.target === raiz ? document.body : m.target);
      });
    });
    fila = [document.body]; rodar();
    window.addEventListener('load', function () { pedir(document.body); });
  }
  if (document.body) ligar(); else document.addEventListener('DOMContentLoaded', ligar);
})();
