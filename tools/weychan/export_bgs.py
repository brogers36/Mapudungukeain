"""More Weychan backdrops (Dec 2026): painted battle and field backdrops from the three RPGs that were not in the first
set, saved as 400 x 224 webp in img/kewun/bg/. Kuyfi Mapu's own PAINTBG is its older flat set (replaced in that game by
KYBG) and is left out, as are cutscene, time-tunnel, open-sea and boss-arena pictures (no ground to stand on).
Run from the folder that holds the repos."""
import json,base64,io,re
from PIL import Image
OUT='mapudungukeain/img/kewun/bg/'
def js(f,name):
    s=open(f,encoding='utf-8').read(); i=s.index(name+'=')+len(name)+1; j=s.index('\n',i); return json.loads(s[i:j].rstrip(';'))
def dec(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',',1)[1]))).convert('RGB')
KEW=js('kewun-ni-newen/src/paintbg.js','const PAINTBG'); PETU=js('Petu-Mongelein/src/paintbg.js','const PAINTBG')
KY={}
for m in re.finditer(r'"([\w-]+)":"(data:image[^"]+)"',open('Kuyfi-Mapu/src/kuybgs.js',encoding='utf-8').read()):
    im=dec(m.group(2)); 
    if m.group(1) not in KY or im.width>KY[m.group(1)].width: KY[m.group(1)]=im
NEW={'kew-deep':KEW['deep'],'kew-lavacave':KEW['cave3'],'kew-bluecave':KEW['cave4'],'kew-sandcave':KEW['cave5'],
     'kew-waria':KEW['waria'],'kew-warianight':KEW['waria@night'],'kew-metro':KEW['metro'],'kew-feria':KEW['feria'],
     'kew-feriadusk':KEW['feria@dusk'],'kew-blocks':KEW['blocks'],'kew-blocksday':KEW['blocks@day'],'petu-salmon':PETU['salmon']}
NEW={k:dec(v['src']) for k,v in NEW.items()}
for k,s in {'kuy-future':'future','kuy-lofmorning':'ed_lof_morning','kuy-lofevening':'ed_lof_evening','kuy-kelfmorning':'ed_kelf_morning',
            'kuy-kelfevening':'ed_kelf_evening','kuy-metro':'metro','kuy-metroruin':'metro_ruin','kuy-coasttoday':'k_coast_today',
            'kuy-ngoyruin':'k_ngoyman_ruin'}.items(): NEW[k]=KY[s]
for k,im in NEW.items(): im.resize((400,224),Image.LANCZOS).save(OUT+k+'.webp',quality=86,method=6)
print(len(NEW),'backdrops')
