/* © 2026 Brandon M. A. Rogers. Todos los derechos reservados.
   Weychan: battles against Kewün Newen's wekufü using the words from the levels the player has finished.
   Art from Kewün Newen, Kuyfi Mapu and Petu Mongeleiñ (img/kewun/, listed in weychan_data.js): each battle takes one
   backdrop and three wekufü from the same game. One arena per stage; this first version opens the Principiante arena only.
   Every win is a level; every tenth level is a füta wekufü: one ordinary wekufü of that game drawn much bigger, with
   more newen (not one of the games' own bosses).
   Right answer: the hero strikes the chosen wekufü. Wrong answer: a wekufü strikes back, the word goes to Repaso
   (logMiss) and comes back later in the same battle. Words missed in earlier lessons are asked first. */
(function(){
const ARENAS={
  beg:{stage:"beg", hero:"millaray", heroName:"Millaray", hearts:5, foes:3, hp:3, first:10, again:3, bossHp:10, bossGain:20}
};
const level=k=>((load("weychan")||{})[k]||0)+1, isBoss=n=>n%10===0;
const IMG=k=>"img/kewun/"+k+".png";
/* sizes are in the backdrops' own 400 × 224 pixels; every sprite is drawn at the same scale as in its game
   (Petu Mongeleiñ's are cut from its upgraded sheets to the size of the others) */
const SC={kew:1.3,kuy:1.3,petu:1.3,nam:1.3}, HERO={w:46,h:57,sc:1.3}, BOSS={w:190,h:136};
/* a backdrop and three wekufü from the same game, so the creatures fit the place they come from */
function setup(cfg,boss){
  /* every backdrop with the game it comes from, plus Ñampulkafe's fights, which happen in Kewün's places ("also") */
  const pairs=Object.entries(WY_BGS).flatMap(([k,b])=>[[k,b.g],...(b.also||[]).map(g=>[k,g])]).filter(p=>WY_FOES[p[1]]);
  const [bg,g]=pairs[Math.floor(Math.random()*pairs.length)], B=Object.assign({},WY_BGS[bg],{g});
  const pick=shuffle(WY_FOES[B.g]).slice(0,boss?1:cfg.foes), band=B.g1-B.g0, sc=SC[B.g];
  const hfoot=(B.g0+band*.6)*224, hero={x:322-HERO.w*HERO.sc/2,y:hfoot-HERO.h*HERO.sc,w:HERO.w*HERO.sc,z:Math.round(hfoot)};
  if(boss){ /* the füta wekufü: as big as fits the left half, feet at the front of the ground band */
    const [id,name,fly,w,h]=pick[0], k=Math.min(BOSS.w/w,BOSS.h/h), W=w*k, H=h*k, foot=(B.g0+band*.85)*224;
    const bot=fly?foot-26:foot;
    return {bg:"img/kewun/bg/"+bg+".webp",bgid:bg,g:B.g,hero,
      foes:[{id:"foes/"+id,name:"füta "+name,boss:true,fly:!!fly,flip:B.g!=="petu",hp:cfg.bossHp,left:cfg.bossHp,x:150-W/2,y:Math.max(30,bot-H),w:W,h:H,z:Math.round(foot)}]}; }
  const row=[[.15,62],[.9,148],[.5,232]];   /* [depth in the ground band, centre x]: spread over the left 60%, the hero stands at 320 */
  const foes=pick.map(([id,name,fly,w,h],i)=>{ const W=w*sc,H=h*sc, foot=(B.g0+band*row[i][0])*224, cx=row[i][1];
    const bot=fly?Math.min(foot-48,foot-H*.35):foot;
    return {id:"foes/"+id,name,fly:!!fly,flip:B.g!=="petu",hp:cfg.hp,left:cfg.hp,x:cx-W/2,y:bot-H,w:W,h:H,z:Math.round(foot)}; });
  return {bg:"img/kewun/bg/"+bg+".webp",bgid:bg,g:B.g,foes,hero};
}
const pct=(v,of)=>(v/of*100).toFixed(2)+"%";
let A=null;   /* the battle in progress */

/* ---- sound: Kewün Newen's own battle song and effects (kewun_audio.js) ---- */
const NOSND={init(){},play(){},stop(){},sfx(){},toggle(){},muted:true,has(){return false}};
const K=()=>window.KAU||NOSND;   /* Kewün's effects, for every battle */
/* the music comes from the game the backdrop and wekufü come from, each with its own engine and songs */
const MUS={kew:()=>window.KAU, kuy:()=>window.KAU_kuy, petu:()=>window.KAU_petu, nam:()=>window.KAU_nam};
/* the region each Kewün backdrop belongs to, as in that game (mapstate.js SONGSET): its battle and boss songs */
const REG={laf:["battle","boss"],nag:["nagBattle","nagBoss"],pew:["pewBattle","pewBoss"],wil:["wilBattle","wilBoss"],
  puel:["puelBattle","puelBoss"],deep:["deepBattle","deepBoss"],waria:["battle","stgoBoss1"]};
const KREG={coast:"laf",lagoon:"laf",cave:"laf",field:"nag",sandcave:"nag",mount:"pew",crater:"pew",lavacave:"pew",
  forest:"wil",rainforest:"wil",fjord:"wil",bluecave:"wil",pampa:"puel",deep:"deep",
  waria:"waria",warianight:"waria",metro:"waria",feria:"waria",feriadusk:"waria",blocks:"waria",blocksday:"waria"};
function M(){ return (A&&MUS[A.set.g]&&MUS[A.set.g]())||K(); }
function song(){ const m=M(), id=A.set.bgid, g=A.set.g, b=A.boss, ok=n=>n&&m.has(n);
  let n;
  if(g==="kew"){ const r=REG[KREG[id.slice(4)]]||REG.laf; n=r[b?1:0]; }
  else if(g==="nam") n=b?"nmMini":"nmBattle";
  else if(g==="kuy") n=b?"kyBoss":(/autumn|wheat|pampa|evening/.test(id)?"kyBattle2":"kyBattle");
  else { const o=["battle","nagBattle","pewBattle","wilBattle","puelBattle"].filter(ok); n=b?"boss":o[id.length%o.length]; }
  return ok(n)?n:(b&&ok("boss")?"boss":"battle"); }
function music(on){ const m=M(); Object.values(MUS).forEach(f=>{ const x=f(); if(x&&(x!==m||!on)) x.stop(); }); if(!on) return;
  if(m.muted!==K().muted) m.toggle(); m.init(); m.play(song()); }
const SFX={hit:()=>K().sfx("hit"), hurt:()=>K().sfx("hurt"), bad:()=>K().sfx("bad"), gone:()=>K().sfx("pick"),
  win:()=>{music(false);K().sfx("lvl")}, lose:()=>{music(false);K().sfx("sleep")}};
const leave=()=>{ if(A) music(false); K().stop(); menu(); };
document.addEventListener("visibilitychange",()=>{ if(!A) return; if(document.hidden) music(false); else if(document.getElementById("wy-stage")&&!A.over) music(true); });

/* ---- the words: every word of the finished levels of this stage; ones missed before come first ---- */
function pool(stage){
  const st=STAGES.find(s=>s.id===stage), out=[];
  st.levels.forEach(l=>{ if(l.words && (best[l.id]||0)>0) l.words.forEach(w=>out.push({w,l})); });
  return out;
}
window.weychanOpen=stage=>pool(stage).length>=4;
function buildQueue(P){
  const missed=P.filter(x=>missLog[x.l.id+"|"+x.w.m]), rest=shuffle(P.filter(x=>!missLog[x.l.id+"|"+x.w.m]));
  return shuffle(missed).map(x=>({...x,back:true})).concat(rest);
}

function start(stage){
  const cfg=ARENAS[stage]; if(!cfg) return;
  const P=pool(stage); if(P.length<4) return;
  try{ track("start/weychan-"+stage,"Weychan: "+stage); }catch(e){}
  const lv=level(stage), boss=isBoss(lv), set=setup(cfg,boss);
  A={cfg,P,queue:buildQueue(P),hearts:cfg.hearts,foes:set.foes,set,lv,boss,target:0,busy:false,right:0,wrong:0,over:false};
  K().init(); K().stop(); K().sfx("enc"); setTimeout(()=>{ if(A&&!A.over&&document.getElementById("wy-stage")) music(true); },350);
  draw(); ask();
  if(boss){ const say=document.getElementById("wy-say"); say.textContent="¡"+G("Füta wekufü")+"!"; say.className="wy-say on boss"; setTimeout(()=>{ if(say.isConnected) say.className="wy-say"; },1800); }
}

function draw(){
  const c=A.cfg;
  app.dataset.scr="weychan";
  __back=leave;
  app.innerHTML=`${backLink()}
    <div class="wy-top"><b>Weychan · Kewün Newen <span class="wy-lv${A.boss?" boss":""}">${L2("Nivel","Level")} ${A.lv}${A.boss?" · "+G("füta wekufü"):""}</span></b><span class="wy-r"><button class="wy-mute" id="wy-mute" type="button" aria-label="${L2("Sonido","Sound")}">${K().muted?"🔇":"🔊"}</button><span class="wy-h" id="wy-h" aria-label="newen ${A.hearts}/${c.hearts}"></span></span></div>
    <div class="wy-stage" id="wy-stage" style="background-image:url('${A.set.bg}')">
      ${A.foes.map((f,i)=>`<button class="wy-foe${f.fly?" fly":""}${f.flip?"":" nf"}${f.boss?" boss":""}" data-i="${i}" style="left:${pct(f.x,400)};top:${pct(f.y,224)};width:${pct(f.w,400)};z-index:${f.z}" aria-label="${esc(f.name)}">
          <span class="wy-name">${esc(f.name)}</span><span class="wy-hp"><i></i></span><img src="${IMG(f.id)}" alt=""></button>`).join("")}
      <div class="wy-hero" id="wy-hero" style="left:${pct(A.set.hero.x,400)};top:${pct(A.set.hero.y,224)};width:${pct(A.set.hero.w,400)};z-index:${A.set.hero.z}"><img id="wy-hi" src="${IMG(c.hero+"-0")}" alt="${esc(c.heroName)}"></div>
      <div class="wy-say" id="wy-say"></div>
    </div>
    <div class="wy-q" id="wy-q"></div>`;
  document.getElementById("wy-mute").onclick=e=>{ K().toggle(); const m=M(); if(m!==K()&&m.muted!==K().muted) m.toggle(); e.currentTarget.textContent=K().muted?"🔇":"🔊"; if(!K().muted&&!A.over) music(true); };
  app.querySelectorAll(".wy-foe").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; if(A.foes[i].left>0){ A.target=i; marks(); } });
  marks();
}
function marks(){
  const c=A.cfg;
  document.getElementById("wy-h").innerHTML=Array.from({length:c.hearts},(_,i)=>i<A.hearts?"♥":'<span class="off">♥</span>').join("");
  app.querySelectorAll(".wy-foe").forEach(b=>{ const f=A.foes[+b.dataset.i];
    b.classList.toggle("tgt",+b.dataset.i===A.target&&f.left>0); b.classList.toggle("gone",f.left<=0);
    b.querySelector(".wy-hp i").style.width=(f.left/f.hp*100)+"%"; });
}

function ask(){
  const q=A.queue[0];
  const same=A.P.filter(x=>x.l===q.l&&x.w.m!==q.w.m), other=A.P.filter(x=>x.l!==q.l);
  const dist=shuffle(same).concat(shuffle(other)).slice(0,3).map(x=>x.w);
  const opts=shuffle([q.w,...dist]);
  A.opts=opts;
  document.getElementById("wy-q").innerHTML=`
    <p class="wy-ask">${q.back?`<span class="wy-back">${L2("Palabra que fallaste","A word you missed")}</span> `:""}${L2("Elige la palabra y ataca:","Pick the word and strike:")}</p>
    <div class="prompt">${picHTML(q.w,q.l)}</div>
    <div class="opts">${opts.map((w,i)=>`<button class="opt" data-i="${i}" style="font-family:var(--body);font-weight:700">${esc(G(w.m))}</button>`).join("")}</div>
    <div class="feedback" id="wy-fb" aria-live="polite"></div>`;
  const btns=[...app.querySelectorAll("#wy-q .opt")];
  btns.forEach(b=>b.onclick=()=>pick(opts[+b.dataset.i],b,btns));
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function pick(w,btn,btns){
  if(A.busy) return; A.busy=true;
  const q=A.queue.shift(), ok=w===q.w, c=A.cfg;
  btns.forEach((b,i)=>{ b.disabled=true; if(A.opts[i]===q.w) b.classList.add("ok"); else if(b!==btn) b.classList.add("dim"); });
  const fb=document.getElementById("wy-fb"), hero=document.getElementById("wy-hero"), hi=document.getElementById("wy-hi"), say=document.getElementById("wy-say");
  if(ok){
    A.right++; logRight(q.w,q.l);
    let t=A.target; if(A.foes[t].left<=0) t=A.foes.findIndex(f=>f.left>0);
    const foe=app.querySelector(`.wy-foe[data-i="${t}"]`);
    say.textContent=G(q.w.m); say.className="wy-say on";
    hi.src=IMG(c.hero+"-1"); hero.classList.add("lunge"); await wait(220);
    SFX.hit(); foe.classList.add("struck"); A.foes[t].left--; marks(); await wait(380);
    hero.classList.remove("lunge"); hi.src=IMG(c.hero+"-0"); foe.classList.remove("struck"); say.className="wy-say";
    if(A.foes[t].left<=0){ tally(A.foes[t]); SFX.gone(); fb.innerHTML=coach(`<b>¡${G("Amutuy")} ti ${esc(A.foes[t].name)}!</b><small>${L2("Se fue el wekufü.","The wekufü has gone.")}</small>`,true);
      const n=A.foes.findIndex(f=>f.left>0); if(n>=0) A.target=n; marks(); await wait(900); }
    else { fb.innerHTML=coach(`<b>¡${G(PRAISE[praiseIdx++%PRAISE.length])}!</b>`,true); await wait(500); }
  }else{
    A.wrong++; logMiss(q.w,q.l);
    const live=A.foes.map((f,i)=>i).filter(i=>A.foes[i].left>0), a=live[Math.floor(Math.random()*live.length)];
    const foe=app.querySelector(`.wy-foe[data-i="${a}"]`);
    btn.classList.add("bad","shake"); SFX.bad();
    foe.classList.add("attack"); await wait(260); SFX.hurt();
    hi.src=IMG(c.hero+"-3"); hero.classList.add("hurt"); A.hearts--; marks();
    fb.innerHTML=coach(`<b class="bad">¡${G("Fotrü")}!</b><small>${t().wrong}: <b>${esc(G(q.w.m))}</b> · ${esc(gl(q.w))}</small>`,false);
    await wait(500); foe.classList.remove("attack"); hero.classList.remove("hurt"); hi.src=IMG(c.hero+"-0");
    A.queue.splice(Math.min(3,A.queue.length),0,{...q,back:true});
    await wait(900);
  }
  if(!A.queue.length) A.queue=buildQueue(A.P);
  A.busy=false;
  if(A.foes.every(f=>f.left<=0)) return end(true);
  if(A.hearts<=0) return end(false);
  ask();
}

function end(won){
  const c=A.cfg, rec=load("weychan")||{}, k=c.stage, firstWin=won&&!rec[k];
  let gain=0; A.over=true;
  if(won){ const hi=document.getElementById("wy-hi"); if(hi) hi.src=IMG(c.hero+"-2"); gain=(firstWin?c.first:c.again)+(A.boss?c.bossGain:0); rec[k]=(rec[k]||0)+1; save("weychan",rec); nuts+=gain; save("nuts",nuts); SFX.win(); try{ track("win/weychan-"+k,"Weychan ganado"); }catch(e){} }
  else SFX.lose();
  document.getElementById("wy-q").innerHTML=`
    <div class="wy-end">
      <h2>${won?`¡${G("Kümey")}! ${G(A.boss?"Amutuy ti füta wekufü":"Amutuy kom pu wekufü")}.`:L2(`${esc(c.heroName)} se quedó sin newen`,`${esc(c.heroName)} ran out of newen`)}</h2>
      <p>${won?(A.boss?L2(`El ${G("füta wekufü")} se fue. Ganaste ${gain} ngülliw.`,`The ${G("füta wekufü")} has gone. You earned ${gain} ngülliw.`)
                    :L2(`Todos los wekufü se fueron. Ganaste ${gain} ngülliw.`,`All the wekufü have gone. You earned ${gain} ngülliw.`))
             :L2("Las palabras que fallaste quedan en Repaso. Vuelve a intentarlo.","The words you missed are in Review. Try again.")}</p>
      <p class="note">${L2(`Aciertos: ${A.right} · Errores: ${A.wrong}`,`Right: ${A.right} · Wrong: ${A.wrong}`)}${won?` · ${purse()}`:""}</p>
      ${won?`<p>${isBoss(A.lv+1)?L2(`<b>Nivel ${A.lv+1}: ¡un ${G("füta wekufü")}!</b> Un wekufü enorme, con mucho más newen.`,`<b>Level ${A.lv+1}: a ${G("füta wekufü")}!</b> A huge wekufü with much more newen.`)
        :L2(`Siguiente: nivel ${A.lv+1}. ${G("Füta wekufü")} en el nivel ${Math.ceil((A.lv+1)/10)*10}.`,`Next: level ${A.lv+1}. ${G("Füta wekufü")} at level ${Math.ceil((A.lv+1)/10)*10}.`)}</p>`:""}
      <div class="row"><button class="btn" id="wy-again">${L2("Otra vez","Again")}</button><button class="btn ghost" id="wy-kayne">⚔ Wewkechi kayñe</button><button class="btn ghost" id="wy-menu">${t().menu}</button></div>
    </div>`;
  document.getElementById("wy-kayne").onclick=()=>{ music(false); K().stop(); kayne(); };
  document.getElementById("wy-again").onclick=()=>start(k);
  document.getElementById("wy-menu").onclick=leave;
}
/* Wewkechi kayñe (Dec 2026): every wekufü the player has defeated, by kind, kept in mpk_wykayne as
   {k:{id:times}, f:{id:times as a füta wekufü}}. Kinds not yet defeated show as a shadow, with no name. */
const GAMES=[["kew","Kewün Newen"],["kuy","Kuyfi Mapu"],["petu","Petu Mongeleiñ"],["nam","Ñampulkafe"]];
function tally(f){ const r=load("wykayne")||{}, id=f.id.replace(/^foes\//,""), T=f.boss?(r.f=r.f||{}):(r.k=r.k||{});
  T[id]=(T[id]||0)+1; save("wykayne",r); }
function kayneStats(){ const r=load("wykayne")||{}, k=r.k||{}, f=r.f||{}, all=GAMES.flatMap(([g])=>WY_FOES[g].map(x=>x[0]));
  const n=o=>Object.values(o).reduce((a,b)=>a+(+b||0),0);
  return {r,k,f,total:n(k)+n(f),futa:n(f),kinds:all.filter(id=>k[id]||f[id]).length,of:all.length}; }
function kayne(from){
  const S=kayneStats();
  app.dataset.scr="wykayne";
  __back=from||(()=>menu());
  app.innerHTML=`${backLink()}
    <div class="wk-head"><p class="eyebrow">Weychan · Kewün Newen</p><h1>Wewkechi kayñe</h1>
      <p class="muted">${L2("Los wekufü que has vencido","The wekufü you've defeated")}</p></div>
    <div class="wk-stats"><span><b>${S.total}</b>${L2("vencidos","defeated")}</span><span><b>${S.kinds}/${S.of}</b>${L2("tipos","kinds")}</span><span><b>${S.futa}</b>${G("füta wekufü")}</span></div>
    ${GAMES.map(([g,name])=>`<h2 class="wk-g">${name}</h2><div class="wk-grid">${WY_FOES[g].map(([id,nm])=>{ const a=S.k[id]||0, b=S.f[id]||0, seen=a||b;
      return `<div class="wk-c${seen?"":" no"}"><img src="img/kewun/foes/${id}.png" alt="" class="${g==="petu"?"nf":""}"><b>${seen?esc(nm):"?"}</b><small>${seen?`× ${a+b}${b?` · 👑 ${b}`:""}`:L2("sin vencer","not yet")}</small></div>`; }).join("")}</div>`).join("")}
    <div class="row" style="margin-top:14px"><a class="btn" href="trawun/?share=weychan" style="text-decoration:none">🗣️ ${L2("Compartir en Trawün","Share on Trawün")}</a>
      ${window.weychanOpen&&weychanOpen("beg")?`<button class="btn ghost" id="wk-go">⚔ ${L2("A luchar","To battle")}</button>`:""}</div>`;
  const go=document.getElementById("wk-go"); if(go) go.onclick=()=>start("beg");
  window.scrollTo(0,0);
}
window.weychanKayne=kayne; window.weychanStats=kayneStats;
window.weychan=start;
})();
