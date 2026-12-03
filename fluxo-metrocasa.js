/* Simulador de Fluxo de Pagamento — aparece SOMENTE no cartão da construtora Metrocasa
   (página Construtoras / parceria.html). Pedido do Sérgio em 03/12/2026.
   As regras e exemplos vêm dos folhetos da Metrocasa enviados pelo coordenador (nov/2026).
   Não grava nada no Firebase: a última simulação fica só neste aparelho. */
(function(){
  if(typeof buildCard!=='function'||typeof render!=='function')return;

  function ehMetro(c){return /metr[oô]\s*c[aâ]sa/i.test((c&&c.nome)||'');}

  /* Exemplos tirados dos folhetos (valor = soma do fluxo do folheto) */
  var MODELOS={
    guilhermina:{nome:'Clube Guilhermina',renda:3300,valor:204500,fin:185722,sub:3861,sinal:500,nm:29,na:2,np:0,nq:0,
      ex:'Mensais 29 × R$ 350 · Anuais 2 × R$ 2.133,50 · sem pós-chaves'},
    belezas:{nome:'Clube Vila das Belezas',renda:3300,valor:204287.23,fin:184000,sub:1803,sinal:500,nm:27,na:2,np:0,nq:0,
      ex:'Mensais 27 × R$ 480 · Anuais 2 × R$ 2.512,12 · entrega 30/04/2029'},
    patriarca:{nome:'Estação Patriarca',renda:'',valor:230000,fin:200000,sub:0,sinal:500,nm:23,na:2,np:36,nq:3,
      ex:'Mensais 23 × R$ 400 · Anuais 2 × R$ 2.600 · Pós: 36 × R$ 250 + 3 × R$ 2.033,33'},
    guaianases:{nome:'Estação Guaianases',renda:2700,valor:204287.23,fin:154000,sub:5500,sinal:500,nm:34,na:2,np:60,nq:5,
      ex:'Mensais 34 × R$ 405 · Anuais 2 × R$ 2.700 · Pós: 60 × R$ 250 + 5 × R$ 2.023,45'},
    livre:{nome:'Personalizado (em branco)',renda:'',valor:'',fin:'',sub:'',sinal:500,nm:24,na:2,np:0,nq:0,ex:''}
  };
  var CAMPOS=['renda','valor','fin','sub','sinal','nm','na','m','a','np','nq','p'];
  var EST={};
  function carregar(){try{EST=JSON.parse(localStorage.getItem('fcosta_fluxo_metro')||'{}')||{};}catch(e){EST={};}}
  function guardar(){try{localStorage.setItem('fcosta_fluxo_metro',JSON.stringify(EST));}catch(e){}}
  carregar();

  function num(v){if(v===''||v==null)return 0;if(typeof v==='number')return v;v=String(v).replace(/[^\d,.-]/g,'');if(v.indexOf(',')>-1)v=v.replace(/\./g,'').replace(',','.');var n=parseFloat(v);return isNaN(n)?0:n;}
  function br(n){return (Math.round(n*100)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function rs(n){return 'R$ '+br(n);}
  function campo(v){return (v===''||v==null)?'':(typeof v==='number'?br(v).replace(/,00$/,''):v);}
  function inteiro(v){return (v===''||v==null)?'':String(v);}

  function estado(cid){
    if(!EST[cid]){var m=MODELOS.guilhermina;EST[cid]={modelo:'guilhermina'};['renda','valor','fin','sub','sinal','nm','na','np','nq'].forEach(function(k){EST[cid][k]=m[k];});autoValores(EST[cid]);}
    return EST[cid];
  }

  /* Regra observada nos folhetos: anual ≈ 6 mensais na obra; no pós-chaves anual ≈ 8 mensais.
     Mensal da obra até ~15% da renda; o que passar vai para o pós-chaves. */
  function saldo(s){return num(s.valor)-num(s.fin)-num(s.sub)-num(s.sinal);}
  function autoValores(s){
    var sd=Math.max(0,saldo(s)),nm=num(s.nm),na=num(s.na),np=num(s.np),nq=num(s.nq),renda=num(s.renda);
    var m=(nm+6*na)>0?sd/(nm+6*na):0;
    var temPos=(np+nq)>0;
    if(temPos){
      var teto=renda>0?renda*0.15:m;
      if(m>teto)m=teto;
    }
    /* mensal arredondada para baixo em dezenas (como nos folhetos: 350, 400, 480) */
    m=Math.floor(m/10)*10;
    var a=na>0?6*m:0;
    var resto=sd-nm*m-na*a;
    if(!temPos){ if(na>0){a=(sd-nm*m)/na;} s.p=0; }
    else{ var p=(np+8*nq)>0?Math.max(0,resto)/(np+8*nq):0; s.p=Math.round(p*100)/100; }
    s.m=m;s.a=Math.round(a*100)/100;
  }

  function painel(c,ativo){
    var cid=c.id,s=estado(cid);
    var ops=Object.keys(MODELOS).map(function(k){return '<option value="'+k+'"'+(s.modelo===k?' selected':'')+'>'+MODELOS[k].nome+'</option>';}).join('');
    function f(k,rot,tipo,dica){var v=(tipo==='q')?inteiro(s[k]):campo(s[k]);
      return '<div class="fg fx-f"><label class="lb">'+rot+'</label><input class="ip" data-k="'+k+'" inputmode="'+(tipo==='q'?'numeric':'decimal')+'" value="'+v+'" oninput="fxMuda(\''+cid+'\',this)">'+(dica?'<div class="fx-mini">'+dica+'</div>':'')+'</div>';}
    return '<div class="cc-panel'+(ativo?' on':'')+'" id="pan-flx-'+cid+'"><div class="fx">'
      +'<div class="fx-tit"><i class="fas fa-calculator"></i> Simulador de Fluxo Metrocasa</div>'
      +'<div class="fx-sub">Todos os campos podem ser mudados. Coloque o financiamento e o subsídio que saírem na simulação da Caixa.</div>'
      +'<div class="fg"><label class="lb">Começar de um folheto</label><select class="ip" onchange="fxModelo(\''+cid+'\',this.value)">'+ops+'</select><div class="fx-mini" id="fx-ex-'+cid+'">'+escHtml((MODELOS[s.modelo]||{}).ex||'')+'</div></div>'
      +'<div class="fx-sec">1. Cliente e imóvel</div>'
      +'<div class="fr2">'+f('renda','Renda familiar (R$)')+f('valor','Valor do imóvel (R$)')+'</div>'
      +'<div class="fr2">'+f('fin','Financiamento Caixa (R$)')+f('sub','Subsídio (R$)')+'</div>'
      +'<div class="fr2">'+f('sinal','Sinal no ato (R$)','','Padrão Metrocasa: R$ 500')+'<div class="fg fx-f"><label class="lb">Falta pagar à construtora</label><div class="fx-val" id="fx-saldo-'+cid+'">—</div></div></div>'
      +'<div class="fx-sec">2. Durante a obra</div>'
      +'<div class="fr2">'+f('nm','Qtd. de mensais','q','Dia 10 de cada mês, até a entrega')+f('m','Valor da mensal (R$)')+'</div>'
      +'<div class="fr2">'+f('na','Qtd. de anuais','q','Sempre em dezembro (13º)')+f('a','Valor da anual (R$)')+'</div>'
      +'<div class="fx-sec">3. Pós-chaves (opcional)</div>'
      +'<div class="fr2">'+f('np','Qtd. de mensais pós','q','Use 0 se não tiver pós-chaves')+f('p','Valor mensal pós (R$)','','Nos folhetos: R$ 250')+'</div>'
      +'<div class="fr2">'+f('nq','Qtd. de anuais pós','q','Uma por ano, em dezembro')+'<div class="fg fx-f"><label class="lb">Valor da anual pós</label><div class="fx-val" id="fx-apos-'+cid+'">—</div><div class="fx-mini">Calculada sozinha para fechar a conta</div></div></div>'
      +'<button type="button" class="fx-btn" onclick="fxAuto(\''+cid+'\')"><i class="fas fa-magic"></i> Distribuir automático (regra Metrocasa)</button>'
      +'<div class="fx-res" id="fx-res-'+cid+'"></div>'
      +'<div class="fx-acts"><button type="button" class="fx-btn wpp" onclick="fxCopiar(\''+cid+'\')"><i class="fab fa-whatsapp"></i> Copiar para o WhatsApp</button></div>'
      +'<details class="fx-dicas"><summary><i class="fas fa-lightbulb"></i> Dicas usadas pela Metrocasa</summary><ul>'
      +'<li><b>Sinal (ato):</b> R$ 500 na assinatura.</li>'
      +'<li><b>Mensais:</b> vencem dia 10 e vão até perto da entrega das chaves.</li>'
      +'<li><b>Mensal ideal:</b> perto de 10% a 15% da renda. Acima de 15%, o risco de o cliente atrasar sobe.</li>'
      +'<li><b>Anuais:</b> sempre em dezembro, para usar o 13º. Costumam valer umas 6 mensais.</li>'
      +'<li><b>Pós-chaves:</b> usado quando a obra é longa ou o valor é maior. A mensal cai para uns R$ 250 e a anual fica perto de R$ 2.000.</li>'
      +'<li><b>Financiamento e subsídio</b> mudam com renda, idade, FGTS e dependentes. Sempre use a simulação da Caixa.</li>'
      +'<li><b>Na obra o cliente também paga a Caixa</b> (taxa de evolução de obra). Some isso antes de dizer que cabe no bolso.</li>'
      +'<li><b>Parcela do financiamento</b> pode ser até 30% da renda.</li>'
      +'<li>Os folhetos são <b>sugestão</b>. Confirme a tabela do mês com o coordenador antes de passar ao cliente.</li>'
      +'</ul></details>'
      +'</div></div>';
  }

  function calc(cid){
    var s=estado(cid),res=document.getElementById('fx-res-'+cid);if(!res)return;
    var sd=saldo(s),nm=num(s.nm),na=num(s.na),np=num(s.np),nq=num(s.nq);
    var m=num(s.m),a=num(s.a),p=num(s.p),renda=num(s.renda);
    var obra=nm*m+na*a,posM=np*p;
    var restoPos=sd-obra-posM;
    var aPos=nq>0?restoPos/nq:0;
    var el=document.getElementById('fx-saldo-'+cid);if(el)el.textContent=rs(sd);
    var ap=document.getElementById('fx-apos-'+cid);if(ap)ap.textContent=nq>0?rs(aPos):'—';
    var dif=nq>0?0:restoPos;
    var total=num(s.sinal)+obra+posM+(nq>0?nq*aPos:0)+num(s.fin)+num(s.sub);
    var alertas=[];
    if(renda>0&&m>0){var pc=m/renda*100;
      alertas.push(pc<=15?['ok','Mensal da obra é '+br(pc)+'% da renda. Dentro do costume (até 15%).']:['ruim','Mensal da obra é '+br(pc)+'% da renda. Passou de 15%: tente pós-chaves ou mais meses.']);}
    else if(!renda)alertas.push(['aviso','Coloque a renda para ver se a mensal cabe no bolso.']);
    if(Math.abs(dif)>=1)alertas.push(dif>0?['ruim','Ainda faltam '+rs(dif)+' para fechar. Aumente as parcelas ou use pós-chaves.']:['aviso','As parcelas passam '+rs(-dif)+' do valor. Diminua algum valor.']);
    if(nq>0&&aPos<0)alertas.push(['ruim','As parcelas já passam do valor: a anual pós ficou negativa. Diminua a mensal.']);
    if(na>0&&m>0&&a>0&&(a/m>9||a/m<3))alertas.push(['aviso','A anual está '+br(a/m)+'× a mensal. Nos folhetos ela fica perto de 6×.']);
    if(sd<0)alertas.push(['aviso','Financiamento + subsídio + sinal já passam do valor do imóvel.']);
    res.innerHTML='<div class="fx-tab">'
      +'<div><span>Sinal (ato)</span><b>'+rs(num(s.sinal))+'</b></div>'
      +'<div><span>Obra: '+nm+' × '+rs(m)+'</span><b>'+rs(nm*m)+'</b></div>'
      +'<div><span>Anuais: '+na+' × '+rs(a)+'</span><b>'+rs(na*a)+'</b></div>'
      +(np>0?'<div><span>Pós-chaves: '+np+' × '+rs(p)+'</span><b>'+rs(posM)+'</b></div>':'')
      +(nq>0?'<div><span>Anuais pós: '+nq+' × '+rs(aPos)+'</span><b>'+rs(nq*aPos)+'</b></div>':'')
      +'<div><span>Financiamento Caixa</span><b>'+rs(num(s.fin))+'</b></div>'
      +'<div><span>Subsídio</span><b>'+rs(num(s.sub))+'</b></div>'
      +'<div class="fx-tot"><span>Total do imóvel</span><b>'+rs(total)+'</b></div>'
      +'</div>'
      +alertas.map(function(x){return '<div class="fx-al '+x[0]+'">'+x[1]+'</div>';}).join('');
  }

  function preencher(cid){var s=estado(cid),pan=document.getElementById('pan-flx-'+cid);if(!pan)return;
    pan.querySelectorAll('input[data-k]').forEach(function(i){var k=i.dataset.k;i.value=(['nm','na','np','nq'].indexOf(k)>-1)?inteiro(s[k]):campo(s[k]);});}

  window.fxMuda=function(cid,inp){var s=estado(cid);s[inp.dataset.k]=inp.value;guardar();calc(cid);};
  window.fxAuto=function(cid){var s=estado(cid);autoValores(s);guardar();preencher(cid);calc(cid);};
  window.fxModelo=function(cid,k){var m=MODELOS[k];if(!m)return;var s={modelo:k};['renda','valor','fin','sub','sinal','nm','na','np','nq'].forEach(function(x){s[x]=m[x];});autoValores(s);EST[cid]=s;guardar();preencher(cid);var ex=document.getElementById('fx-ex-'+cid);if(ex)ex.textContent=m.ex||'';calc(cid);};
  window.fxCopiar=function(cid){
    var s=estado(cid),nm=num(s.nm),na=num(s.na),np=num(s.np),nq=num(s.nq),sd=saldo(s);
    var aPos=nq>0?(sd-nm*num(s.m)-na*num(s.a)-np*num(s.p))/nq:0;
    var mod=MODELOS[s.modelo];var nome=(mod&&s.modelo!=='livre')?mod.nome:'Metrocasa';
    var t='*Fluxo de pagamento – '+nome+'*\n'
      +(num(s.renda)?'Renda: '+rs(num(s.renda))+'\n':'')
      +'Valor do imóvel: '+rs(num(s.valor))+'\n\n'
      +'• Sinal (ato): '+rs(num(s.sinal))+'\n'
      +'• Financiamento Caixa: '+rs(num(s.fin))+'\n'
      +(num(s.sub)?'• Subsídio: '+rs(num(s.sub))+'\n':'')
      +'• Mensais na obra: '+nm+' × '+rs(num(s.m))+' (dia 10)\n'
      +(na?'• Anuais: '+na+' × '+rs(num(s.a))+' (dezembro)\n':'')
      +(np?'• Mensais pós-chaves: '+np+' × '+rs(num(s.p))+'\n':'')
      +(nq?'• Anuais pós-chaves: '+nq+' × '+rs(aPos)+'\n':'')
      +'\n_Simulação sujeita à aprovação da Caixa e à tabela vigente da construtora._\n'
      +'Sérgio Costa – Corretor de Imóveis · CRECI-SP 294791-F';
    function ok(){if(typeof toast==='function')toast('✅ Copiado! Cole no WhatsApp.');}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){prompt('Copie o texto:',t);});}
    else{prompt('Copie o texto:',t);}
  };

  var _build=buildCard;
  buildCard=function(c,activeTab){
    var h=_build(c,activeTab);
    if(!ehMetro(c))return h;
    var on=activeTab==='flx';
    var btn='<button class="cc-tab t-flx'+(on?' on':'')+'" data-tab="flx" onclick="switchTab(this,\''+c.id+'\')"><i class="fas fa-calculator"></i> Fluxo</button>';
    h=h.replace('<div class="cc-tabs">','<div class="cc-tabs">'+btn);
    return h+painel(c,on);
  };
  var _render=render;
  render=function(){_render.apply(this,arguments);(window.CONSTS||CONSTS||[]).forEach(function(c){if(ehMetro(c))calc(c.id);});};

  var css=document.createElement('style');
  css.textContent='.cc-tab.on.t-flx{color:#A78340;border-bottom-color:#A78340}'
    +'.fx{padding:4px 2px}.fx-tit{font-weight:800;font-size:16px;color:var(--tx);margin-bottom:4px}.fx-tit i{color:#A78340}'
    +'.fx-sub{font-size:13px;color:var(--tx2);margin-bottom:14px;line-height:1.45}'
    +'.fx-sec{font-weight:800;font-size:13px;color:#7A5F2C;margin:16px 0 8px;padding-top:10px;border-top:1px solid var(--borda)}'
    +'.fx-mini{font-size:11.5px;color:var(--tx3);margin-top:4px;line-height:1.35}'
    +'.fx-val{padding:12px 14px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--tx)}'
    +'.fx-btn{width:100%;margin-top:12px;padding:13px;border-radius:10px;border:none;background:#1B1C22;color:#fff;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit}'
    +'.fx-btn.wpp{background:#25D366;color:#0C0C0C}'
    +'.fx-res{margin-top:14px}.fx-tab{border:1px solid var(--borda2);border-radius:12px;overflow:hidden;background:#fff}'
    +'.fx-tab>div{display:flex;justify-content:space-between;gap:10px;padding:10px 14px;font-size:13.5px;border-bottom:1px solid var(--borda)}'
    +'.fx-tab>div span{color:var(--tx2)}.fx-tab>div b{color:var(--tx);white-space:nowrap}'
    +'.fx-tab>.fx-tot{background:#1B1C22;border:none}.fx-tab>.fx-tot span,.fx-tab>.fx-tot b{color:#E3CFA4;font-size:15px}'
    +'.fx-al{margin-top:8px;padding:10px 13px;border-radius:10px;font-size:13px;line-height:1.4}'
    +'.fx-al.ok{background:#e7f6ec;color:#17643a}.fx-al.ruim{background:#fdeaea;color:#9b1c1c}.fx-al.aviso{background:#fff5da;color:#7a5a00}'
    +'.fx-dicas{margin-top:16px;border:1px solid var(--borda2);border-radius:12px;padding:12px 14px;background:var(--bg)}'
    +'.fx-dicas summary{font-weight:800;cursor:pointer;color:var(--tx)}.fx-dicas summary i{color:#A78340}'
    +'.fx-dicas ul{margin:10px 0 0 18px;padding:0;font-size:13.5px;line-height:1.5;color:var(--tx2)}.fx-dicas li{margin-bottom:6px}';
  document.head.appendChild(css);

  try{if(window.CONSTS&&CONSTS.length)render();}catch(e){}
})();
