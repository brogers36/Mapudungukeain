/* Analizador morfológico del mapudungun: la familia kutran / piwke (capa sobre motor.js; build 190a del analizador).
   © 2026 Brandon M. A. Rogers. Todos los derechos reservados. No se permite copiar, modificar, redistribuir ni reutilizar
   este código, total o parcialmente, sin permiso escrito del autor.
   Mapudungun morphological parser: the kutran / piwke family (layer over motor.js; parser build 190a).
   (c) 2026 Brandon M. A. Rogers. All rights reserved. No copying, modification, redistribution or reuse, in whole or in part,
   without the author's written permission.
   1. kutran-(n)ge-: kutran no es verbo, así que el -nge- siguiente es el verbalizador (posición 36); kutrange se escribe con
      la n de la raíz fundida con ng.
   2. Raíces compuestas enteras: piwkeye-/piukeye- 'llevar en el corazón', kutranpiwkeye- 'tener misericordia',
      kutranyepiwke- 'compadecerse' (Coña); che incorporado queda dentro de la raíz.
   3. kutran-yem es sustantivo + -yem, como ñuke-yem.
   Se quita cuando motor.js se reconstruya desde build 190a o posterior. */
!function(M){
  if(!M || !M.parse43) return;
  var P=M.parse43;
  var STEMS=[
    ['kutranyepiwke','kutran + ye + piwke: kutranye- ‘padecer’ con piwke ‘corazón’ incorporado (Coña)'],
    ['kutranyepiuke','kutran + ye + piuke: kutranye- ‘padecer’ con piuke ‘corazón’ incorporado (Coña)'],
    ['kutranpiwkeye','kutran + piwke + ye: ‘tener lástima, misericordia con’ (Augusta kutranpiwkeyen)'],
    ['kutranpiukeye','kutran + piuke + ye: ‘tener lástima, misericordia con’ (Augusta kutranpiwkeyen)'],
    ['piwkeye','piwke + ye: ‘llevar, tener en el corazón’ (Augusta piwkeyen)'],
    ['piukeye','piuke + ye: ‘llevar, tener en el corazón’ (Augusta piwkeyen)']];
  var PROXY='monge';
  var cp=function(ms){ return ms.map(function(z){ return Object.assign({},z); }); };
  var NGE=/^ng(e|\(e\))$/;
  var vblz=function(r){ var m=cp(r.m);
    if(m[0].slot!==36){ m[0].slot=36; m[0].gloss='VBLZ'; m[0].label='verbalizer'; }
    return Object.assign({},r,{m:m}); };
  var T33=null, tu33=function(){ if(T33) return T33; try{ var r=P('küpayetun','',3,false,'verb'); if(r && r.m && r.m[1] && r.m[1].f==='tu' && r.m[1].slot===33) T33=Object.assign({},r.m[1]); }catch(e){} return T33; };
  var viaProxy=function(stem,tail,cat,mr,decomp){
    var q=null; try{ q=P(PROXY+tail,cat,mr,decomp,'verb'); }catch(e){ return null; }
    if(!q || q.words || q.root!==PROXY || !q.m || !q.m.length) return null;
    var m=cp(q.m);
    if(m[0].f==='tu' && m[0].slot!==33){ var t=tu33(); if(t) m[0]=Object.assign({},t); }
    return Object.assign({},q,{root:stem,m:m,wclass:'verb',alts:[]}); };
  var norm=function(w){ return String(w==null?'':w).toLowerCase().normalize('NFC').replace(/['’‘`´]/g,''); };
  M.parse43=function(w0,cat,mr,decomp,wcls){
    var w=norm(w0);
    try{
      if(!/^(piwke|piuke|kutran)yem/.test(w)){
        for(var i=0;i<STEMS.length;i++){ var st=STEMS[i][0];
          if(w.length>st.length && w.slice(0,st.length)===st){
            var tail=w.slice(st.length), r=viaProxy(st,tail,cat,mr,decomp), root=st;
            if(!r && tail.length>3 && tail.slice(0,3)==='che'){ root=st+'che'; r=viaProxy(root,tail.slice(3),cat,mr,decomp); }
            if(!r && tail.length>2 && tail.slice(0,3)==='cha'){ root=st+'ch(e)'; r=viaProxy(root,tail.slice(2),cat,mr,decomp); }
            if(r) return Object.assign(r,{compound:STEMS[i][1]+(root!==st?'; che ‘gente’ incorporado':''),nvRule:'raíz compuesta entera (build 190a)'});
            break; } } }
      if(/^kutranyem/.test(w)){ var y=P('ñuke'+w.slice(6),cat,mr,decomp,wcls);
        if(y && y.root==='ñuke' && y.wclass==='noun'){ var o=Object.assign({},y,{root:'kutran'});
          if(o.words) o.words=o.words.map(function(x){ return String(x).replace(/^ñuke/,'kutran'); }); return o; } }
      if(/^kutrang/.test(w) && !/^kutrann/.test(w)){
        var o0=P(w0,cat,mr,decomp,wcls);
        if(o0 && o0.words && o0.words.length && /^kutra-ng/.test(String(o0.words[0]))){
          var o1=Object.assign({},o0,{root:'kutran',words:[String(o0.words[0]).replace(/^kutra-ng(e)?/,function(a,e){ return 'kutran-(n)g'+(e||''); })].concat(o0.words.slice(1))});
          if(o1.m && o1.m.length && NGE.test(String(o1.m[0].f))){ o1.m=cp(o1.m); o1.m[0].f='(n)'+String(o1.m[0].f).slice(1); o1=vblz(o1); }
          return o1; }
        var q=P('kutrann'+w.slice(6),cat,mr,decomp,wcls);
        if(q && !q.words && q.root==='kutran' && q.m && q.m.length && NGE.test(String(q.m[0].f))){
          var m=cp(q.m); m[0].f='(n)'+String(m[0].f).slice(1);
          return vblz(Object.assign({},q,{m:m,alts:[]})); } }
    }catch(e){}
    var out=P(w0,cat,mr,decomp,wcls);
    try{ if(out && !out.words && out.root==='kutran' && out.m && out.m.length && NGE.test(String(out.m[0].f))) return vblz(out); }catch(e){}
    return out; };
}(globalThis.MOTOR);
