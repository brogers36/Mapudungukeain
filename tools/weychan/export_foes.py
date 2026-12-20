import json,base64,io,re,glob,os
from PIL import Image
OUT='/home/claude/mapudungukeain/img/kewun/'
def load(f,name):
    s=open(f,encoding='utf-8').read(); i=s.index(name)+len(name); i=s.index('=',i)+1; j=s.index('\n',i); return json.loads(s[i:j].strip().rstrip(';'))
def dec(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',',1)[1]))).convert('RGBA')
def crop(im):
    bb=im.getchannel('A').point(lambda a:255 if a>20 else 0).getbbox(); return im.crop(bb) if bb else im
def et(path_glob, extra=False):
    E={}
    for f in glob.glob(path_glob):
        s=open(f,encoding='utf-8').read()
        for m in re.finditer(r"(?:ET\.)?([A-Za-z_][\w]*)(?::|=)\{name:'([^']*)'([^}]*)\}",s):
            k,n,r=m.groups(); E.setdefault(k,(n,r))
    return E
SKIP_ALWAYS={'millaray','ayelen','llanka','kallfurungi','lienkura'}
foes=[]
def ordinary(r): return not re.search(r'boss|mini:(1|true)|mini:1|sboss|human',r)
# Kewün
G=load('kewun-ni-newen/src/gemini.js','const GEMD')
KE=et('kewun-ni-newen/src/state.js')
for k,(n,r) in KE.items():
    if k in SKIP_ALWAYS or not ordinary(r) or k not in G['en']: continue
    im=crop(dec(G['en'][k])); im.save(OUT+f'foes/kew-{k}.png')
    foes.append(dict(id='kew-'+k,g='kew',name=n,fly=('fly' in r),w=im.width,h=im.height))
# Kuyfi: own creatures only (its copies of Game 1 are skipped), 2x art halved
A2=load('Kuyfi-Mapu/src/kuyart2x.js','const KYART2')['en']; A1=load('Kuyfi-Mapu/src/kuyart.js','const KYART')['en']
KY=et('Kuyfi-Mapu/src/*.js')
KYMIR=json.loads(re.search(r"const KY_MIRROR=(\[[^\]]*\])",open('Kuyfi-Mapu/src/kuyfixes.js',encoding='utf-8').read()).group(1).replace("'",'"'))
for k,(n,r) in KY.items():
    if k in KE or k in SKIP_ALWAYS or not ordinary(r) or 'art:' in r: continue
    if k in A2: im=dec(A2[k]); im=im.resize((max(1,im.width//2),max(1,im.height//2)),Image.NEAREST)
    elif k in A1: im=dec(A1[k])
    else: continue
    if k in KYMIR: im=im.transpose(Image.FLIP_LEFT_RIGHT)   # drawn looking away from the party: the game mirrors these once (kuyfixes.js)
    im=crop(im); im.save(OUT+f'foes/kuy-{k}.png')
    foes.append(dict(id='kuy-'+k,g='kuy',name=n,fly=('fly' in r),w=im.width,h=im.height))
# Petu: palette pixel strings, battle frame 0; people (guards, workers) left out
s=open('Petu-Mongelein/src/foeart.js',encoding='utf-8').read(); i=s.index('const FOEART')+12; i=s.index('=',i)+1; j=s.index('\n',i); FA=json.loads(s[i:j].strip().rstrip(';'))
PE=et('Petu-Mongelein/src/state.js')
for k,(n,r) in PE.items():
    if not ordinary(r) or k not in FA: continue
    pal=FA[k]['pal']; rows=FA[k]['b'][0]
    im=Image.new('RGBA',(len(rows[0]),len(rows)))
    for y,row in enumerate(rows):
        for x,ch in enumerate(row):
            if ch in pal: c=pal[ch].lstrip('#'); im.putpixel((x,y),(int(c[0:2],16),int(c[2:4],16),int(c[4:6],16),255))
    im=crop(im); im.save(OUT+f'foes/petu-{k}.png')
    foes.append(dict(id='petu-'+k,g='petu',name=n,fly=('fly' in r),w=im.width,h=im.height))
json.dump(foes,open('/home/claude/work/foes.json','w'),ensure_ascii=False,indent=0)
print(len(foes)); 
for f in foes: print(f['id'],f['name'],'FLY' if f['fly'] else '',f['w'],f['h'])
