// Weychan's Ñampulkafe wekufü (Dec 24, 2026): the 30 ordinary ones (no bosses or minibosses), read from the game's own
// sprite table after it loads (GEMI.en, the art the battles draw), names and fly flags from ET. Needs playwright.
// Run from the folder that holds the repos: node mapudungukeain/tools/weychan/export_nam_foes.js ; then the sizes in
// weychan_data.js are each one's battle height (bs in the game's files, at most 66) and width to match.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});
await p.goto('file://'+require('path').resolve('brogers36/nampulkafe')+'/www/index.html');await p.waitForTimeout(6000);
const reg="n1chi n1nuk n1ul n1wem n2esp n2nie n2pan n2tim n3mal n3mot n5dew n5ink n5lam n6pol n6she n7kac n7tra n8bub n8spi n9ask n9pst nvcra nvjel nxchi nxwel nhang nhluf nhtra nhwem nhwud".split(" ");
const out=await p.evaluate(reg=>{const r={};for(const k of reg){const im=GEMI.en[k];const c=document.createElement('canvas');const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0);
  r[k]={name:ET[k].name,fly:!!ET[k].fly,w,h,png:c.toDataURL('image/png'),mir:typeof KY_MIRROR!=='undefined'&&KY_MIRROR.includes(k)}}return r},reg);
fs.writeFileSync('namfoes.json',JSON.stringify(out));
console.log(Object.entries(out).map(([k,v])=>k+':'+v.name+':'+v.w+'x'+v.h+(v.fly?':fly':'')+(v.mir?':MIR':'')).join('\n'));
console.log(await p.evaluate(()=>Object.keys(window).filter(k=>/BG|MIRROR/.test(k)).join(' ')));
console.log(await p.evaluate(()=>Object.keys(SONGS).filter(n=>/attle|oss/i.test(n)).join(' ')));
await b.close();})();
