# Baja miniaturas de Wikimedia Commons (licencia abierta) a commons-pc/fotos/<id>/<nombre>.webp (640 px) o .jpg si no hay Pillow.
# Ritmo prudente: 1 pedido por segundo; ante 429 espera lo que pide el servidor. Se puede cortar y volver a correr.
import json,os,time,io,sys,urllib.request,urllib.error
UA="FloraNativaChile/1.0 (personal botanical app; https://github.com/jjmanriq/flora-nativa-zonas)"
H=os.path.dirname(os.path.abspath(__file__))
try:
    from PIL import Image
except Exception:
    Image=None
L=json.load(open(os.path.join(H,'lista.json')))
ok=bad=lim=0
for i,(k,name,u) in enumerate(L):
    d=os.path.join(H,'fotos',k)
    if os.path.exists(os.path.join(d,name+'.webp')) or os.path.exists(os.path.join(d,name+'.jpg')): continue
    b=None
    for t in range(6):
        time.sleep(1.0)
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60).read();break
        except urllib.error.HTTPError as e:
            if e.code==404: break
            lim+=1
            try: ra=int(e.headers.get('retry-after') or 10)
            except Exception: ra=10
            time.sleep(min(max(ra,5),120))
        except Exception:
            time.sleep(5)
    if not b: bad+=1
    else:
        os.makedirs(d,exist_ok=True)
        try:
            if Image:
                im=Image.open(io.BytesIO(b)).convert('RGB');im.thumbnail((640,640));im.save(os.path.join(d,name+'.webp'),'WEBP',quality=74)
            else:
                open(os.path.join(d,name+'.jpg'),'wb').write(b)
            ok+=1
        except Exception: bad+=1
    if i%25==0: print(i,len(L),'ok',ok,'fallas',bad,'429',lim,flush=True)
    if lim>300 and ok<lim/3: print('DETENIDO: el sitio está limitando demasiado');break
print('FIN ok',ok,'fallas',bad,'429',lim)
