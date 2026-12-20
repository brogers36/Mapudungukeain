/* © 2026 Brandon M. A. Rogers. Todos los derechos reservados.
   Kewün Newen's chiptune sequencer and battle sound effects (all original), copied from the Kewün Newen game
   (src/audio.js) for the Weychan arena: the core, the Lafkenche battle song and the effects. Wrapped so its names
   (tone, sfx, nf ...) do not clash with the learning game's. */
(function(){
const MUTE_KEY='mpk_wymute';
const AU={c:null,m:null,mus:null,sfx:null,noise:null,muted:false,song:null,name:null,timer:null,next:0,step:0};
try{AU.muted=localStorage.getItem(MUTE_KEY)==='1'}catch(e){}
function auInit(){
  try{
    if(!AU.c){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{AU.c=new AC({latencyHint:'balanced'})}catch(e){AU.c=new AC()}   /* bigger audio buffer: the dense kultrun boss songs stop stuttering on phones */
      
      AU.m=AU.c.createGain();AU.m.connect(AU.c.destination);
      AU.mus=AU.c.createGain();AU.mus.gain.value=.2;AU.mus.connect(AU.m);
      AU.dist=AU.c.createWaveShaper();{const n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=Math.tanh(x*6)*.8}AU.dist.curve=cv}
      AU.distG=AU.c.createGain();AU.distG.gain.value=.55;AU.dist.connect(AU.distG);AU.distG.connect(AU.mus);
      mkDist2(AU.c);
      AU.sfx=AU.c.createGain();AU.sfx.gain.value=.3;AU.sfx.connect(AU.m);
      const b=AU.c.createBuffer(1,AU.c.sampleRate,AU.c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
      if(AU.song){AU.next=AU.c.currentTime+.08}
      AU.timer=setInterval(tick,25)}
    if(AU.c.state==='suspended')AU.c.resume();
    AU.m.gain.value=AU.muted?0:1;
  }catch(e){}
}
/* heavy amp: input drive into a hard, slightly asymmetric clipper, then a speaker-cabinet style EQ
   (low cut, a mid push, a steep high cut) so the fuzz growls instead of fizzing */
function mkDist2(c){
  const pre=c.createGain();pre.gain.value=3.2;
  const ws=c.createWaveShaper();{const n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=Math.tanh(x*22+.18)*.85-Math.tanh(.18)*.85}ws.curve=cv;ws.oversample='2x'}
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=95;
  const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=900;mid.Q.value=.9;mid.gain.value=5;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;lp.Q.value=.8;
  const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=6500;
  const out=c.createGain();out.gain.value=.2;
  pre.connect(ws);ws.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(lp2);lp2.connect(out);out.connect(AU.mus);
  AU.dist2=pre;
  // the battle songs' amps, driven a little less: the same cabinet EQ, a gentler clip
  const pS=c.createGain();pS.gain.value=2.3;
  const wS=c.createWaveShaper();{const n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=Math.tanh(x*15+.14)*.85-Math.tanh(.14)*.85}wS.curve=cv;wS.oversample='2x'}
  pS.connect(wS);wS.connect(hp);AU.dist2s=pS;
  const d1=c.createWaveShaper();{const n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=Math.tanh(x*4.2)*.8}d1.curve=cv}
  const d1g=c.createGain();d1g.gain.value=.6;d1.connect(d1g);d1g.connect(AU.mus);AU.dists=d1}
function toggleMute(){AU.muted=!AU.muted;try{localStorage.setItem(MUTE_KEY,AU.muted?'1':'0')}catch(e){}auInit();if(AU.m)AU.m.gain.value=AU.muted?0:1;if(typeof musLabel==='function')musLabel()}
const NOTE={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
function nf(s){const m=/^([A-G][#b]?)(\d)$/.exec(s);if(!m)return 0;return 440*Math.pow(2,(NOTE[m[1]]+(+m[2]+1)*12-69)/12)}
function parseTrack(str){const toks=str.replace(/\|/g,' ').trim().split(/\s+/);const at={};let cur=null;
  toks.forEach((t,i)=>{if(t==='-'){if(cur)cur.len++}else if(t==='.'){cur=null}else{cur={n:t,len:1};(at[i]=at[i]||[]).push(cur)}});return{len:toks.length,at}}
function mkSong(o){o.ch=o.ch.map(c=>Object.assign(c,parseTrack(c.t)));o.len=Math.max(...o.ch.map(c=>c.len));return o}
const DR1='k . h . s . h . | k . h k s . h h';
const SONGS={
 battle:mkSong({bpm:150,loop:1,ch:[
  {w:'square',v:.12,t:'E5 - G5 - B5 - A5 G5 | F#5 - E5 - D5 - E5 - | E5 - G5 - B5 - D6 - | C6 - B5 - A5 - B5 - | C6 - B5 - A5 - G5 - | A5 - G5 - F#5 - D5 - | E5 G5 B5 G5 E5 G5 B5 D6 | E6 - - - B5 - - -'},
  {w:'triangle',v:.55,t:'E2 E3 E2 E3 E2 E3 E2 E3 | D2 D3 D2 D3 D2 D3 D2 D3 | C2 C3 C2 C3 C2 C3 C2 C3 | A2 A3 A2 A3 A2 A3 A2 A3 | C2 C3 C2 C3 C2 C3 C2 C3 | D2 D3 D2 D3 D2 D3 D2 D3 | E2 E3 E2 E3 E2 E3 E2 E3 | B2 B3 B2 B3 B2 B3 B2 B3'},
  {w:'square',v:.04,t:'B4 . B4 . B4 . B4 . | A4 . A4 . A4 . A4 . | G4 . G4 . G4 . G4 . | E4 . E4 . E4 . E4 .'},
  {d:1,v:.55,t:'k h s h k k s h'}]}),
};
function playSong(name){
  if(AU.name===name)return;AU.name=name;AU.song=SONGS[name]||null;AU.step=0;
  if(AU.c)AU.next=AU.c.currentTime+.06;
}
function tick(){
  const so=AU.song;if(!so||!AU.c)return;const sd=60/so.bpm/2;
  if(AU.next<AU.c.currentTime-.05)AU.next=AU.c.currentTime+.05;
  while(AU.next<AU.c.currentTime+.35){
    for(const ch of so.ch){const ev=ch.at[AU.step%ch.len];if(ev)for(const e of ev)playNote(ch,e,AU.next,sd)}
    AU.step++;AU.next+=so.tern?sd*(AU.step%2?4/3:2/3):sd;   // tern: each pair of steps becomes long-short, the kultrun's gallop
    if(!so.loop&&AU.step>=so.len){AU.song=null;AU.name=null;if(so.after){const n=so.after;so.after=null;playSong(n())}return}
  }
}
function playNote(ch,e,t,sd){
  const c=AU.c;
  if(ch.d){
    if(e.n==='K'||e.n==='u'){   // kultrun: a deep skin struck with a stick, the bowl ringing under it
      const st=e.n==='K'?1:.5,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(e.n==='K'?110:150,t);o.frequency.exponentialRampToValueAtTime(e.n==='K'?58:95,t+.18);
      g.gain.setValueAtTime(ch.v*1.25*st,t);g.gain.exponentialRampToValueAtTime(.001,t+(e.n==='K'?.3:.14));o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+.34);
      if(!ch.lite){const o2=c.createOscillator(),g2=c.createGain();o2.type='triangle';o2.frequency.setValueAtTime(230,t);o2.frequency.exponentialRampToValueAtTime(150,t+.12);
      g2.gain.setValueAtTime(ch.v*.35*st,t);g2.gain.exponentialRampToValueAtTime(.001,t+.16);o2.connect(g2);g2.connect(AU.mus);o2.start(t);o2.stop(t+.2)}
      const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=e.n==='K'?700:1100;f.Q.value=1.4;const gn=c.createGain();
      gn.gain.setValueAtTime(ch.v*(ch.kul?.9:.55)*st,t);gn.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f);f.connect(gn);gn.connect(AU.mus);s.start(t,Math.random()*.5);s.stop(t+.07);return}
    if(e.n==='j'){              // kaskawilla: little bronze bells shaken on the beat
      for(let q=0;q<(ch.lite?1:3);q++){const tt=t+q*.022,fq=[5400,6900,8300][q];const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fq*(1+Math.random()*.02);
        g.gain.setValueAtTime(ch.v*.16,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.09);o.connect(g);g.connect(AU.mus);o.start(tt);o.stop(tt+.1)}
      const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=6500;const gn=c.createGain();
      gn.gain.setValueAtTime(ch.v*.22,t);gn.gain.exponentialRampToValueAtTime(.001,t+.08);s.connect(f);f.connect(gn);gn.connect(AU.mus);s.start(t,Math.random()*.5);s.stop(t+.09);return}
    if(e.n==='p'){              // pifilka: one shrill breath
      const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.setValueAtTime(2350,t);o.frequency.linearRampToValueAtTime(2450,t+.1);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v*.09,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(lp);lp.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+.18);return}
    if(e.n==='k'){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(ch.v,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+.15)}
    else{const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=e.n==='h'?7000:e.n==='c'?4200:1600;const g=c.createGain();const dur=e.n==='h'?.04:e.n==='c'?.9:.12;
      g.gain.setValueAtTime(ch.v*(e.n==='h'?.35:e.n==='c'?.6:.7),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(AU.mus);s.start(t,Math.random()*.5);s.stop(t+dur+.01)}
    return}
  if(ch.w==='trut'){           // trutruka: a long horn, a brassy buzz that scoops up into the note
    const o=c.createOscillator(),g=c.createGain(),bp=c.createBiquadFilter(),lp=c.createBiquadFilter(),dur=e.len*sd,fq=nf(e.n);o.type='sawtooth';
    o.frequency.setValueAtTime(fq*.94,t);o.frequency.exponentialRampToValueAtTime(fq,t+.09);bp.type='peaking';bp.frequency.value=fq*3;bp.Q.value=1.2;bp.gain.value=8;lp.type='lowpass';lp.frequency.setValueAtTime(700,t);lp.frequency.linearRampToValueAtTime(2200,t+.2);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+.06);g.gain.setValueAtTime(ch.v*.9,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(bp);bp.connect(lp);lp.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+dur+.02);return}
  const o=c.createOscillator(),g=c.createGain();o.type=ch.w;o.frequency.value=nf(e.n);
  const dur=e.len*sd;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ch.v,t+.008);g.gain.linearRampToValueAtTime(ch.v*.65,t+Math.min(.12,dur*.5));
  g.gain.setValueAtTime(ch.v*.65,t+dur*.85);g.gain.linearRampToValueAtTime(0,t+dur*.98);
  if(e.len>=3&&ch.w==='square'){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.value=nf(e.n)*.008;l.connect(lg);lg.connect(o.frequency);l.start(t+.15);l.stop(t+dur)}
  if(ch.dist===2&&AU.dist2&&ch.det){const o2=c.createOscillator();o2.type=ch.w;o2.frequency.value=nf(e.n)*Math.pow(2,ch.det/1200);o2.connect(g);o2.start(t);o2.stop(t+dur)}
  const D2=ch.soft&&AU.dist2s||AU.dist2,D1=ch.soft&&AU.dists||AU.dist;
  o.connect(g);g.connect(ch.dist===2&&D2?D2:ch.dist&&D1?D1:AU.mus);o.start(t);o.stop(t+dur);
}
function tone(type,f0,f1,dur,vol,delay){
  if(!AU.c||AU.muted)return;const c=AU.c,t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AU.sfx);o.start(t);o.stop(t+dur+.02)}
function noiseBurst(dur,vol,hp,delay){if(!AU.c||AU.muted)return;const c=AU.c,t=c.currentTime+(delay||0),s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp||800;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function sfx(n){
  if(!AU.c||AU.muted)return;
  switch(n){
  case 'move':tone('square',880,880,.03,.12);break;
  case 'ok':tone('square',660,660,.05,.15);tone('square',990,990,.07,.15,.05);break;
  case 'bad':tone('square',240,110,.22,.2);break;
  case 'hit':noiseBurst(.1,.5,600);tone('square',420,70,.14,.25);break;
  case 'hurt':tone('sawtooth',200,50,.28,.28);noiseBurst(.12,.4,300);break;
  case 'block':tone('triangle',1400,1400,.06,.4);tone('triangle',1900,1900,.1,.35,.05);break;
  case 'heal':['C5','E5','G5','C6'].forEach((x,i)=>tone('triangle',nf(x),nf(x),.09,.35,i*.06));break;
  case 'pick':tone('square',nf('E6'),nf('E6'),.06,.18);tone('square',nf('B6'),nf('B6'),.1,.18,.06);break;
  case 'lvl':['C5','E5','G5','C6','E6','G6'].forEach((x,i)=>tone('square',nf(x),nf(x),.1,.16,i*.07));break;
  case 'zap':noiseBurst(.18,.6,2600);tone('sawtooth',2200,180,.2,.22);noiseBurst(.35,.45,900,.08);break;   // lightning crack
  case 'boom':noiseBurst(.9,.7,60);tone('sine',90,32,1.1,.45);noiseBurst(.7,.4,40,.25);tone('triangle',60,30,.8,.25,.3);break;   // thunder rumble
  case 'cast':tone('square',300,1200,.22,.14);tone('triangle',600,2400,.22,.2,.02);break;
  case 'enc':noiseBurst(.35,.3,2000);['A5','E5','A4','E4'].forEach((x,i)=>tone('square',nf(x),nf(x),.07,.15,i*.06));break;
  case 'swirl':
    // the world is pulled away: rising whoosh, spinning wobble, then a deep slam
    noiseBurst(.5,.22,500);noiseBurst(.42,.2,1200,.08);noiseBurst(.3,.16,2600,.2);
    tone('sawtooth',110,980,.46,.12);tone('square',165,1400,.44,.08,.02);
    tone('sine',70,340,.4,.16,.04);
    for(let i=0;i<6;i++)tone('triangle',500+i*140,340+i*90,.08,.1,.05+i*.065);
    tone('sine',200,42,.3,.22,.4);tone('sawtooth',120,30,.28,.1,.42);
    noiseBurst(.22,.26,150,.42);
    break;
  case 'door':tone('triangle',nf('G4'),nf('G4'),.12,.35);tone('triangle',nf('C5'),nf('C5'),.2,.35,.1);break;
  case 'sleep':tone('sine',800,300,.5,.25);break;
  case 'step':noiseBurst(.03,.06,3000);break;
  case 'drag':{if(!AU.c||AU.muted)break;const c=AU.c,t=c.currentTime;
    const sN=c.createBufferSource();sN.buffer=AU.noise;sN.loop=true;
    const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(180,t+.3);
    const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.5,t+.04);g.gain.setValueAtTime(.5,t+.2);g.gain.exponentialRampToValueAtTime(.001,t+.34);
    sN.connect(f);f.connect(g);g.connect(AU.sfx);sN.start(t,Math.random()*.4);sN.stop(t+.4);
    tone('sawtooth',70,52,.3,.22);tone('square',46,40,.3,.12);break}
  case 'charge':tone('sine',180,1500,.42,.22);tone('square',360,2300,.4,.1,.04);break;
  case 'beam':{
    // searing blast with a deep impact body
    tone('sawtooth',1700,320,.55,.3);tone('square',2300,520,.5,.17,.02);
    noiseBurst(.5,.45,2500);noiseBurst(.42,.3,900,.08);
    tone('sine',72,32,.5,.5,.05);tone('sawtooth',130,58,.42,.3,.07);
    break}
  case 'shatter':{
    // crack, deep detonation, long rumble, and a rain of glassy shards
    noiseBurst(.18,.65,2600);
    tone('sine',95,24,1.3,.7);tone('sawtooth',64,20,1.1,.45,.02);tone('sine',42,16,.7,.6,.06);
    noiseBurst(.9,.55,1400,.04);noiseBurst(1.4,.32,380,.1);
    for(let i=0;i<12;i++){const f=1950-i*130+Math.random()*90;tone('square',f,f*.5,.09,.11,.12+i*.055)}
    tone('sine',30,14,.9,.4,.5);
    break}
  case 'trut':{['G3','G3','D4'].forEach((x,i)=>{tone('sawtooth',nf(x)*.99,nf(x),.3,.3,i*.22);tone('sawtooth',nf(x)*1.008,nf(x)*1.01,.3,.2,i*.22)});tone('sawtooth',nf('G4'),nf('G4')*1.01,.55,.3,.66);noiseBurst(.1,.12,900,.66);break}
  }
}
window.KAU={init:auInit,play:playSong,stop:()=>{AU.song=null;AU.name=null},sfx,toggle:toggleMute,get muted(){return AU.muted},has:n=>!!SONGS[n]};
})();
