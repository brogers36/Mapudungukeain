"""Weychan's Petu Mongeleiñ wekufü from that game's upgraded Gemini sheets (Petu-Mongelein/art/foes/*.png, 2 x 2 cells,
facing right, flat magenta keyed out by the game's own tools/foes_art.py cells()). Frame 0 (idle A), cropped, saved at
3x the size it is drawn at in the arena so it stays sharp. Writes img/kewun/foes/petu-*.png and prints the sizes
(in backdrop pixels, before the arena's 1.3 scale) for weychan_data.js. Run from the folder that holds the repos."""
import sys,json
sys.path.insert(0,'Petu-Mongelein/tools')
from foes_art import cells
from PIL import Image
OUT='mapudungukeain/img/kewun/foes/'
# id in Weychan, sheet, box (w,h) in backdrop pixels: sized against Kewün's and Kuyfi's wekufü (kolokolo 48 x 46)
BOX={'petu-fotra':('fotra',(50,42)),'petu-pichifotra':('pichifotra',(36,30)),'petu-trufken':('trufken',(48,42)),
     'petu-pichitrufken':('pichitrufken',(34,32)),'petu-dron':('dron',(52,32))}
res={}
for k,(sheet,(bw,bh)) in BOX.items():
    c=cells(f'Petu-Mongelein/art/foes/{sheet}.png',2,2)[0][0]
    bb=c.getchannel('A').point(lambda a:255 if a>20 else 0).getbbox(); c=c.crop(bb)
    s=min(bw/c.width,bh/c.height); w,h=round(c.width*s),round(c.height*s)
    c.resize((w*3,h*3),Image.LANCZOS).save(OUT+k+'.png'); res[k]=(w,h)
print(json.dumps(res))
