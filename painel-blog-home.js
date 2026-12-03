/* Painel ADM: abas "Blog" e "Cards da Home".
   Blog  -> fcosta_dicas (Artigos) e fcosta_curiosidades (Dicas e Curiosidades), lidos por blog.html
   Cards -> fcosta_config/home_cards, lidos pela seção #hcards do index.html
   Usa db, cldUp, toast e esc do painel_adm.html. */
(function(){
var BL={lista:{dicas:{},curiosidades:{}},ok:false,img:''};
var HC={lista:{},ok:false,img:''};
var NOS={dicas:'fcosta_dicas',curiosidades:'fcosta_curiosidades'};
var LINKS=[['','Sem link'],['/comprar','Comprar'],['/alugar','Alugar'],['/lancamentos','Lançamentos'],['/anuncie','Anuncie seu imóvel'],['/avaliacao','Avaliação gratuita'],['/financiamento','Financiamento'],['/blog','Blog'],['/galeria','Galeria'],['https://wa.me/5511993509109','WhatsApp'],['outro','Outro endereço...']];

function $(id){return document.getElementById(id);}

/* reduz a foto para no máximo 1600px antes de enviar */
function reduz(file){
  return new Promise(function(ok){
    var r=new FileReader();
    r.onload=function(){var im=new Image();im.onload=function(){
      var m=1600,w=im.width,h=im.height,k=Math.min(1,m/Math.max(w,h));
      var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      c.toBlob(function(b){ok(b||file);},'image/jpeg',.86);
    };im.onerror=function(){ok(file);};im.src=r.result;};
    r.onerror=function(){ok(file);};r.readAsDataURL(file);
  });
}
function enviaFoto(inp,alvo,prev,cb){
  var f=inp.files&&inp.files[0];if(!f)return;
  var st=$(prev+'-st');st.textContent='Enviando a foto...';
  reduz(f).then(cldUp).then(function(url){alvo.img=url;mostraFoto(prev,url);st.textContent='Foto pronta.';inp.value='';if(cb)cb();})
  .catch(function(e){st.textContent='Não foi possível enviar a foto. Tente de novo.';toast('Erro na foto: '+(e&&e.message||e),true);inp.value='';});
}
function mostraFoto(prev,url){var w=$(prev);if(!w)return;if(url){w.innerHTML='<img src="'+esc(url)+'" alt="">';w.classList.add('on');}else{w.innerHTML='<span>Nenhuma foto</span>';w.classList.remove('on');}}

/* ================= BLOG ================= */
function blCarrega(){
  if(BL.ok)return;BL.ok=true;
  Object.keys(NOS).forEach(function(k){
    db.ref(NOS[k]).on('value',function(s){BL.lista[k]=s.val()||{};blRender();},function(e){toast('Erro ao ler o blog: '+e.message,true);});
  });
  db.ref('fcosta_config/home_botoes/pg-blog').on('value',function(s){var c=$('bl-h');if(c)c.checked=s.val()!==false;});
  db.ref('fcosta_config/menu_hamburger/pg-blog').on('value',function(s){var c=$('bl-m');if(c)c.checked=s.val()!==false;});
}
function blItens(){
  var l=[];
  Object.keys(NOS).forEach(function(k){var d=BL.lista[k];Object.keys(d).forEach(function(id){if(d[id])l.push({no:k,id:id,v:d[id]});});});
  l.sort(function(a,b){return String(b.v.data||'').localeCompare(String(a.v.data||''));});
  return l;
}
function blRender(){
  var w=$('bl-lista');if(!w)return;
  var l=blItens();
  var cats={};l.forEach(function(x){if(x.v.categoria)cats[x.v.categoria]=1;});
  var dl=$('bl-cats');if(dl)dl.innerHTML=Object.keys(cats).sort().map(function(c){return '<option value="'+esc(c)+'">';}).join('');
  $('bl-cnt').textContent=l.length+' texto'+(l.length===1?'':'s');
  if(!l.length){w.innerHTML='<div class="bh-vazio">Nenhum texto ainda. Escreva o primeiro acima.</div>';return;}
  w.innerHTML=l.map(function(x){
    var d=x.v,dt=d.data?new Date(d.data).toLocaleDateString('pt-BR'):'';
    return '<div class="bh-item">'
      +(d.imagem?'<img src="'+esc(d.imagem)+'" alt="" loading="lazy">':'<div class="bh-sem">Sem foto</div>')
      +'<div class="bh-info"><small>'+(x.no==='dicas'?'Artigo':'Dica')+(d.categoria?' · '+esc(d.categoria):'')+(dt?' · '+dt:'')+'</small>'
      +'<b>'+esc(d.titulo||'(sem título)')+'</b>'
      +'<div class="bh-acts"><button class="btn bgh" onclick="blEditar(\''+x.no+'\',\''+esc(x.id)+'\')">Editar</button>'
      +'<button class="btn bdel" onclick="blApagar(\''+x.no+'\',\''+esc(x.id)+'\')">Apagar</button></div></div></div>';
  }).join('');
}
function blLimpa(){
  $('bl-id').value='';$('bl-no-orig').value='';$('bl-no').value='dicas';$('bl-tit').value='';$('bl-cat').value='';$('bl-txt').value='';
  BL.img='';mostraFoto('bl-prev','');$('bl-prev-st').textContent='';$('bl-form-tit').textContent='Escrever novo texto';blConta();
}
window.blEditar=function(no,id){
  var d=(BL.lista[no]||{})[id];if(!d)return;
  $('bl-id').value=id;$('bl-no-orig').value=no;$('bl-no').value=no;$('bl-tit').value=d.titulo||'';$('bl-cat').value=d.categoria||'';$('bl-txt').value=d.conteudo||'';
  BL.img=d.imagem||'';mostraFoto('bl-prev',BL.img);$('bl-prev-st').textContent='';$('bl-form-tit').textContent='Editando texto';blConta();
  $('p-blog').scrollIntoView({behavior:'smooth'});
};
window.blSalvar=function(){
  var tit=$('bl-tit').value.trim(),txt=$('bl-txt').value.trim();
  if(!tit){toast('Escreva o título.','warn');return;}
  if(!txt){toast('Escreva o texto.','warn');return;}
  var no=$('bl-no').value,orig=$('bl-no-orig').value,id=$('bl-id').value;
  var velho=(orig&&id)?(BL.lista[orig]||{})[id]:null;
  if(!id)id=(no==='dicas'?'blog_':'dica_')+Date.now();
  var dados=Object.assign({},velho||{},{_uid:id,autor:'FCosta Corretor',titulo:tit,categoria:$('bl-cat').value.trim(),conteudo:txt,imagem:BL.img||'',tipo:no==='dicas'?'blog':'dica',data:(velho&&velho.data)||new Date().toISOString(),atualizado:new Date().toISOString()});
  var b=$('bl-salvar');b.disabled=true;
  var p=db.ref(NOS[no]+'/'+id).set(dados);
  if(orig&&orig!==no)p=p.then(function(){return db.ref(NOS[orig]+'/'+id).remove();});
  p.then(function(){toast('Texto publicado no Blog!');blLimpa();})
   .catch(function(e){toast('Erro ao salvar: '+e.message,true);})
   .then(function(){b.disabled=false;});
};
window.blApagar=function(no,id){
  var d=(BL.lista[no]||{})[id];if(!d)return;
  if(!confirm('Apagar o texto "'+(d.titulo||'')+'"? Ele sai do site.'))return;
  db.ref(NOS[no]+'/'+id).remove().then(function(){toast('Texto apagado.');if($('bl-id').value===id)blLimpa();}).catch(function(e){toast('Erro: '+e.message,true);});
};
window.blFoto=function(inp){enviaFoto(inp,BL,'bl-prev');};
window.blSemFoto=function(){BL.img='';mostraFoto('bl-prev','');$('bl-prev-st').textContent='';};
window.blLimpa=blLimpa;
var MINIMO=4000;
function blConta(){
  var n=($('bl-txt').value||'').length,w=$('bl-conta');if(!w)return;
  var falta=MINIMO-n,ok=falta<=0;
  w.classList.toggle('ok',ok);
  w.innerHTML='<b>'+n.toLocaleString('pt-BR')+'</b> caracteres <span>'+(ok?'Tamanho bom: passou de 4.000':'Recomendado: mínimo 4.000 (faltam '+falta.toLocaleString('pt-BR')+')')+'</span>';
}
window.blConta=blConta;
window.blChave=function(tipo,on){db.ref('fcosta_config/'+tipo+'/pg-blog').set(on).then(function(){toast(on?'Blog ligado.':'Blog desligado.');}).catch(function(e){toast('Erro: '+e.message,true);});};

/* ================= CARDS DA HOME ================= */
function hcCarrega(){
  if(HC.ok)return;HC.ok=true;
  var s=$('hc-link');s.innerHTML=LINKS.map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>';}).join('');
  db.ref('fcosta_config/home_cards').on('value',function(sn){HC.lista=sn.val()||{};hcRender();},function(e){toast('Erro ao ler os cards: '+e.message,true);});
}
function hcItens(){var d=HC.lista;return Object.keys(d).filter(function(k){return d[k];}).map(function(k){return {id:k,v:d[k]};}).sort(function(a,b){return (a.v.ordem||0)-(b.v.ordem||0);});}
function hcRender(){
  var w=$('hc-lista');if(!w)return;var l=hcItens();
  $('hc-cnt').textContent=l.length+' card'+(l.length===1?'':'s');
  if(!l.length){w.innerHTML='<div class="bh-vazio">Nenhum card ainda. Crie o primeiro acima.</div>';return;}
  w.innerHTML=l.map(function(x,i){
    var d=x.v,on=d.ativo!==false;
    return '<div class="bh-item'+(on?'':' off')+'">'
      +(d.imagem?'<img src="'+esc(d.imagem)+'" alt="" loading="lazy">':'<div class="bh-sem">Sem foto</div>')
      +'<div class="bh-info"><small>'+(on?'Aparece na Home':'Escondido')+'</small><b>'+esc(d.titulo||'')+'</b>'
      +'<div class="bh-acts">'
      +'<button class="btn bgh" '+(i===0?'disabled':'')+' onclick="hcMove(\''+esc(x.id)+'\',-1)" title="Subir">Subir</button>'
      +'<button class="btn bgh" '+(i===l.length-1?'disabled':'')+' onclick="hcMove(\''+esc(x.id)+'\',1)" title="Descer">Descer</button>'
      +'<button class="btn bgh" onclick="hcAtivo(\''+esc(x.id)+'\','+(!on)+')">'+(on?'Esconder':'Mostrar')+'</button>'
      +'<button class="btn bgh" onclick="hcEditar(\''+esc(x.id)+'\')">Editar</button>'
      +'<button class="btn bdel" onclick="hcApagar(\''+esc(x.id)+'\')">Apagar</button></div></div></div>';
  }).join('');
}
function hcLinkUi(){var o=$('hc-link').value==='outro';$('hc-link-outro-w').style.display=o?'':'none';}
function hcLimpa(){
  $('hc-id').value='';$('hc-tit').value='';$('hc-txt').value='';$('hc-link').value='';$('hc-link-outro').value='';$('hc-bt').value='';
  HC.img='';mostraFoto('hc-prev','');$('hc-prev-st').textContent='';$('hc-form-tit').textContent='Criar novo card';hcLinkUi();hcConta();
}
window.hcEditar=function(id){
  var d=HC.lista[id];if(!d)return;
  $('hc-id').value=id;$('hc-tit').value=d.titulo||'';$('hc-txt').value=d.texto||'';$('hc-bt').value=d.botao||'';
  var tem=LINKS.some(function(x){return x[0]===(d.link||'')&&x[0]!=='outro';});
  $('hc-link').value=tem?(d.link||''):'outro';$('hc-link-outro').value=tem?'':(d.link||'');hcLinkUi();
  HC.img=d.imagem||'';mostraFoto('hc-prev',HC.img);$('hc-prev-st').textContent='';$('hc-form-tit').textContent='Editando card';hcConta();
  $('p-hcards').scrollIntoView({behavior:'smooth'});
};
window.hcSalvar=function(){
  var tit=$('hc-tit').value.trim();
  if(!tit){toast('Escreva o título do card.','warn');return;}
  if(!HC.img){toast('Escolha uma foto para o card.','warn');return;}
  var link=$('hc-link').value;if(link==='outro'){link=$('hc-link-outro').value.trim();if(link&&!/^(https?:\/\/|\/)/i.test(link))link='https://'+link;}
  var id=$('hc-id').value,velho=id?HC.lista[id]:null;
  if(!id)id='card_'+Date.now();
  var maxO=hcItens().reduce(function(m,x){return Math.max(m,x.v.ordem||0);},0);
  var dados=Object.assign({},velho||{},{titulo:tit,texto:$('hc-txt').value.trim(),imagem:HC.img,link:link,botao:$('hc-bt').value.trim(),ativo:velho?velho.ativo!==false:true,ordem:velho?(velho.ordem||0):maxO+1,atualizado:new Date().toISOString()});
  var b=$('hc-salvar');b.disabled=true;
  db.ref('fcosta_config/home_cards/'+id).set(dados).then(function(){toast('Card salvo! Já aparece na Home.');hcLimpa();})
   .catch(function(e){toast('Erro ao salvar: '+e.message,true);}).then(function(){b.disabled=false;});
};
window.hcApagar=function(id){
  var d=HC.lista[id];if(!d)return;
  if(!confirm('Apagar o card "'+(d.titulo||'')+'"? Ele sai da Home.'))return;
  db.ref('fcosta_config/home_cards/'+id).remove().then(function(){toast('Card apagado.');if($('hc-id').value===id)hcLimpa();}).catch(function(e){toast('Erro: '+e.message,true);});
};
window.hcAtivo=function(id,on){db.ref('fcosta_config/home_cards/'+id+'/ativo').set(on).catch(function(e){toast('Erro: '+e.message,true);});};
window.hcMove=function(id,dir){
  var l=hcItens(),i=l.findIndex(function(x){return x.id===id;}),j=i+dir;if(i<0||j<0||j>=l.length)return;
  var t=l[i];l[i]=l[j];l[j]=t;var up={};l.forEach(function(x,k){up[x.id+'/ordem']=k+1;});
  db.ref('fcosta_config/home_cards').update(up).catch(function(e){toast('Erro: '+e.message,true);});
};
window.hcFoto=function(inp){enviaFoto(inp,HC,'hc-prev');};
window.hcLinkUi=hcLinkUi;
function hcConta(){var n=($('hc-txt').value||'').length,w=$('hc-conta');if(!w)return;
  w.innerHTML='<b>'+n.toLocaleString('pt-BR')+'</b> caracteres <span>'+(n>160?'No card aparece o começo; o resto abre em Ler mais':'Sem limite')+'</span>';}
window.hcConta=hcConta;window.hcLimpa=hcLimpa;

/* carrega quando a aba é aberta */
var go=window.goTab;
window.goTab=function(id,el){go(id,el);if(id==='blog'){blCarrega();blConta();}if(id==='hcards'){hcCarrega();hcConta();}};
})();
