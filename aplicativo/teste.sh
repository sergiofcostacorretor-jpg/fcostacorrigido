#!/bin/bash
# Teste no celular simulado: toca nos botoes de WhatsApp do site e confere se a conversa abre.
set -x
pip install -q --break-system-packages websocket-client pillow
P=meu.fcosta.app2026; S=saida; mkdir -p $S
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r zapfalso/build/outputs/apk/debug/zapfalso-debug.apk
adb logcat -c
adb shell am start -W -n $P/.MainActivity
sleep 45
adb exec-out screencap -p > $S/1-inicio.png
python3 - <<'PY'
import json,re,subprocess,time,urllib.request
def sh(c): return subprocess.run(c,shell=True,capture_output=True,text=True).stdout
import websocket
P='meu.fcosta.app2026'; ok=0; tot=0
def liga():
    pid=sh(f'adb shell pidof {P}').strip().split()[0]
    sh(f'adb forward tcp:9222 localabstract:webview_devtools_remote_{pid}')
    t=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9222/json')) if x['type']=='page'][0]
    return websocket.create_connection(t['webSocketDebuggerUrl'],timeout=40,suppress_origin=True)
def ev(js,g=True):
    w=liga(); w.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':js,'userGesture':g,'returnByValue':True,'awaitPromise':True}}))
    while True:
        m=json.loads(w.recv())
        if m.get('id')==1: w.close(); return m.get('result',{}).get('result',{}).get('value')
def caso(nome,url,js,foto=None):
    global tot; tot+=1
    try: caso1(nome,url,js,foto)
    except Exception as e: print('RESULTADO FALHOU',nome,'|',repr(e),flush=True); sh(f'adb exec-out screencap -p > saida/erro{tot}.png')
def caso1(nome,url,js,foto):
    global ok
    sh(f'adb shell am start -n {P}/.MainActivity'); time.sleep(3)
    if url: ev(f"window.FCSairFixo&&FCSairFixo.liberar();setTimeout(()=>location.href='{url}',300);1"); time.sleep(20)
    sh('adb logcat -c'); r=ev(js); time.sleep(7)
    l=re.findall(r'telefone=.*',sh('adb logcat -d -s ZAPFALSO:I'))
    foco=sh("adb shell dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity'").strip()
    if foto: sh(f'adb exec-out screencap -p > saida/{foto}.png')
    bom=len(l)==1 and '5511927614331' in l[0] and 'com.whatsapp' in foco; ok+=bom
    print('RESULTADO', 'OK ' if bom else 'FALHOU', nome, '|', r, '|', l, '|', foco[-60:], flush=True)
    sh('adb shell am force-stop com.whatsapp'); time.sleep(1)
    print('   pagina depois:', ev('location.href'), flush=True)
B="(()=>{const a=document.querySelector('a[href^=\"https://wa.me/55\"]');a.click();return a.href.slice(0,60)})()"
print('versao do WebView:', ev('navigator.userAgent'))
caso('pagina inicial',None,B,'2-conversa')
caso('pagina de imovel','/comprar-sobrado-cidade-kemel-fcv006/',B)
caso('lancamento Vila Carrao','/lancamento-vila-carrao-fcl004/',B)
caso('link direto wa.me sem zap.js','/comprar',"setTimeout(()=>{location.href='https://wa.me/5511927614331?text=Ol%C3%A1%20teste%20%26%20mais'},300);1")
caso('outra aba','/comprar',"document.body.insertAdjacentHTML('beforeend','<a id=zz target=_blank href=\"https://api.whatsapp.com/send?phone=5511927614331&text=oi\">x</a>');setTimeout(()=>zz.click(),300);1")
print(f'TOTAL {ok} de {tot}'); open('saida/total.txt','w').write(f'{ok}/{tot}')
raise SystemExit(0 if ok==tot else 1)
PY
R=$?
set +x
# fotos pequenas e o arquivo final no registro (para conferir sem baixar nada)
python3 - <<'PY'
import base64,glob
from PIL import Image
for f in sorted(glob.glob('saida/*.png')):
    i=Image.open(f).convert('RGB'); i.thumbnail((540,1200)); i.save(f[:-3]+'jpg',quality=70)
for f in sorted(glob.glob('saida/*.jpg'))+glob.glob('app/build/outputs/bundle/release/*.aab'):
    d=base64.b64encode(open(f,'rb').read()).decode()
    print('ARQ_INICIO',f)
    for k in range(0,len(d),4000): print('ARQ',d[k:k+4000])
    print('ARQ_FIM')
PY
adb logcat -d | grep -iE "AndroidRuntime|FATAL" | tail -20
exit $R
