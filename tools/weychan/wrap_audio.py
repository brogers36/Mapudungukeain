"""Weychan's music: each RPG's own src/audio.js (Kuyfi Mapu's plus its kuymusic.js) copied unchanged and wrapped so
its names do not clash with the learning game's. Run from the folder that holds the repos:
  python3 mapudungukeain/tools/weychan/wrap_audio.py"""
HEAD='''/* © 2026 Brandon M. A. Rogers. Todos los derechos reservados.
   {game}'s own sound engine and songs (all original), copied unchanged from that game ({src})
   for the Weychan arena, wrapped so its names do not clash with the learning game's. */
(function(){{
const MUTE_KEY='mpk_wymute';
const SONGSET=window.__WY_SONGSET||{{}};
'''
FOOT='''
window.{name}={{init:auInit,play:playSong,stop:()=>{{AU.song=null;AU.name=null}},sfx,toggle:toggleMute,get muted(){{return AU.muted}},has:n=>!!SONGS[n]}};
}})();
'''
JOBS=[('Kewün Newen','kewun-ni-newen',['src/audio.js'],'KAU','kewun_audio.js'),
      ('Kuyfi Mapu','Kuyfi-Mapu',['src/audio.js','src/kuymusic.js'],'KAU_kuy','kuyfi_audio.js'),
      ('Petu Mongeleiñ','Petu-Mongelein',['src/audio.js'],'KAU_petu','petu_audio.js'),
      ('Ñampulkafe','brogers36/nampulkafe',['src/audio.js','src/kuymusic.js',('src/nammusic.js',66)],'KAU_nam','nampulkafe_audio.js')]
for game,repo,srcs,name,out in JOBS:
    # (file, n): only its first n lines (Ñampulkafe's nammusic.js: the songs; the rest of it changes the map and battles)
    rd=lambda s:''.join(open(f'{repo}/{s[0]}',encoding='utf-8').readlines()[:s[1]]) if isinstance(s,tuple) else open(f'{repo}/{s}',encoding='utf-8').read()
    body=''.join(rd(s)+'\n' for s in srcs)
    open('mapudungukeain/'+out,'w',encoding='utf-8').write(HEAD.format(game=game,src=' + '.join(x if isinstance(x,str) else f'{x[0]} (lines 1-{x[1]}, the songs)' for x in srcs))+body+FOOT.format(name=name))
    print(out,len(body)//1024,'KB')
