/* Analizador morfológico del mapudungun: dictámenes del analista 2026-12-01 (capa sobre motor.js, build 186b del analizador).
   © 2026 Brandon M. A. Rogers. Todos los derechos reservados. No se permite copiar, modificar, redistribuir ni reutilizar
   este código, total o parcialmente, sin permiso escrito del autor.
   Mapudungun morphological parser: analyst rulings of 2026-12-01 (layer over motor.js; parser build 186b).
   (c) 2026 Brandon M. A. Rogers. All rights reserved. No copying, modification, redistribution or reuse, in whole or in part,
   without the author's written permission.
   1. tuw- 'proceder de, ser de un lugar' es la raíz de tuwün: tuw-ün, no tu-w-ün.
   2. pital es el préstamo 'hospital': pital mu 'en, cerca del hospital' (Augusta 1916 registra también pital 'flamenco').
   3. femechi (y vemechi, con v) es una sola palabra, adverbio 'así, de esa manera', no fem-e-chi.
   Se quita cuando motor.js se reconstruya con estos dictámenes incluidos. */
!function(M){
  if(!M || !M.parse43) return;
  var P=M.parse43;
  M.parse43=function(w0,cat,mr,decomp,wcls){
    var w=String(w0==null?'':w0).toLowerCase().replace(/['’‘`´]/g,'');
    if((w==='femechi'||w==='vemechi') && wcls!=='verb') return {root:w,m:[],wclass:'adverb',nvRule:'whole word (build186b ruling)'};
    var r=P.apply(this,arguments);
    try{
      if(r && !r.words && r.m && r.m.length>1 && String(r.root||'').toLowerCase()==='tu' && r.m[0].f==='w' && r.m[0].slot===31)
        { var o=Object.assign({},r,{root:'tuw',m:r.m.slice(1),dataRule:'tuw- root (build186b ruling)'}), sg=['tuw'].concat(o.m.map(function(z){return z.f;})).join('-').replace(/[()]/g,'');
          if(o.alts) o.alts=o.alts.filter(function(a){ return !(a && String(a.seg).replace(/[()]/g,'')===sg); }); return o; }
    }catch(e){}
    return r;
  };
  try{
    var G=M.GX();
    G.pital={d:'Hospital (del español hospital); pital mu «en, cerca del hospital». Augusta (1916) registra también pital «el flamenco (ave)»',src:'R'};
    G.femechi={d:'Así, de esa manera (adverbio)',src:'R'};
    G.vemechi={d:'Así, de esa manera (adverbio; grafía con v de femechi)',src:'R'};
  }catch(e){}
}(globalThis.MOTOR);
