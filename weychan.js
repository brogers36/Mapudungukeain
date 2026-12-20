/* © 2026 Brandon M. A. Rogers. Todos los derechos reservados.
   Weychan: battles against Kewün Newen's wekufü using the words from the levels the player has finished.
   Art from Kewün Newen (img/kewun/). One arena per stage; this first version opens the Principiante arena only.
   Right answer: the hero strikes the chosen wekufü. Wrong answer: a wekufü strikes back, the word goes to Repaso
   (logMiss) and comes back later in the same battle. Words missed in earlier lessons are asked first. */
(function(){
const ARENAS={
  beg:{stage:"beg", bg:"img/kewun/bg-lafken.png", hero:"millaray", heroName:"Millaray", hearts:5,
    foes:[{id:"laftrache",name:"laftrache",hp:3,w:50},{id:"chonchon",name:"choñchoñ",hp:3,w:64},{id:"kolokolo",name:"kolokolo",hp:3,w:48}],
    first:10, again:3}
};
const IMG=k=>"img/kewun/"+k+".png";
let A=null;   /* the battle in progress */

/* ---- sound: Kewün Newen's own battle song and effects (kewun_audio.js) ---- */
const K=()=>window.KAU||{init(){},play(){},stop(){},sfx(){},toggle(){},muted:true};
const SFX={hit:()=>K().sfx("hit"), hurt:()=>K().sfx("hurt"), bad:()=>K().sfx("bad"), gone:()=>K().sfx("pick"),
  win:()=>{K().stop();K().sfx("lvl")}, lose:()=>{K().stop();K().sfx("sleep")}};
const leave=()=>{ K().stop(); menu(); };
document.addEventListener("visibilitychange",()=>{ if(!A) return; if(document.hidden) K().stop(); else if(app.dataset.scr==="weychan"&&!A.over) K().play("battle"); });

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
  A={cfg,P,queue:buildQueue(P),hearts:cfg.hearts,foes:cfg.foes.map(f=>({...f,left:f.hp})),target:0,busy:false,right:0,wrong:0,over:false};
  K().init(); K().stop(); K().sfx("enc"); setTimeout(()=>{ if(A&&!A.over&&app.dataset.scr==="weychan") K().play("battle"); },350);
  draw(); ask();
}

function draw(){
  const c=A.cfg;
  app.dataset.scr="weychan";
  __back=leave;
  app.innerHTML=`${backLink()}
    <div class="wy-top"><b>Weychan · Kewün Newen</b><span class="wy-r"><button class="wy-mute" id="wy-mute" type="button" aria-label="${L2("Sonido","Sound")}">${K().muted?"🔇":"🔊"}</button><span class="wy-h" id="wy-h" aria-label="newen ${A.hearts}/${c.hearts}"></span></span></div>
    <div class="wy-stage" id="wy-stage" style="background-image:url('${c.bg}')">
      ${A.foes.map((f,i)=>`<button class="wy-foe" data-i="${i}" style="left:${8+i%2*14}%;top:${14+i*24}%;width:${f.w/4}%" aria-label="${esc(f.name)}">
          <span class="wy-name">${esc(f.name)}</span><span class="wy-hp"><i></i></span><img src="${IMG(f.id)}" alt=""></button>`).join("")}
      <div class="wy-hero" id="wy-hero"><img id="wy-hi" src="${IMG(c.hero+"-0")}" alt="${esc(c.heroName)}"></div>
      <div class="wy-say" id="wy-say"></div>
    </div>
    <div class="wy-q" id="wy-q"></div>`;
  document.getElementById("wy-mute").onclick=e=>{ K().toggle(); e.currentTarget.textContent=K().muted?"🔇":"🔊"; if(!K().muted&&!A.over) K().play("battle"); };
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
    if(A.foes[t].left<=0){ SFX.gone(); fb.innerHTML=coach(`<b>¡${G("Amutuy")} ti ${esc(A.foes[t].name)}!</b><small>${L2("Se fue el wekufü.","The wekufü has gone.")}</small>`,true);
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
  if(won){ const hi=document.getElementById("wy-hi"); if(hi) hi.src=IMG(c.hero+"-2"); gain=firstWin?c.first:c.again; rec[k]=(rec[k]||0)+1; save("weychan",rec); nuts+=gain; save("nuts",nuts); SFX.win(); try{ track("win/weychan-"+k,"Weychan ganado"); }catch(e){} }
  else SFX.lose();
  document.getElementById("wy-q").innerHTML=`
    <div class="wy-end">
      <h2>${won?`¡${G("Kümey")}! ${G("Amutuy kom pu wekufü")}.`:L2(`${esc(c.heroName)} se quedó sin newen`,`${esc(c.heroName)} ran out of newen`)}</h2>
      <p>${won?L2(`Todos los wekufü se fueron. Ganaste ${gain} ngülliw.`,`All the wekufü have gone. You earned ${gain} ngülliw.`)
             :L2("Las palabras que fallaste quedan en Repaso. Vuelve a intentarlo.","The words you missed are in Review. Try again.")}</p>
      <p class="note">${L2(`Aciertos: ${A.right} · Errores: ${A.wrong}`,`Right: ${A.right} · Wrong: ${A.wrong}`)}${won?` · ${purse()}`:""}</p>
      <div class="row"><button class="btn" id="wy-again">${L2("Otra vez","Again")}</button><button class="btn ghost" id="wy-menu">${t().menu}</button></div>
    </div>`;
  document.getElementById("wy-again").onclick=()=>start(k);
  document.getElementById("wy-menu").onclick=leave;
}
window.weychan=start;
})();
