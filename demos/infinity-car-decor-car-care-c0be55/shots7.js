const PORT=9333, URL='file:///app/conversations/6aeca75755fad28da0afc502/v4/index.html';
const fs=require('fs');
(async()=>{
  const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);
  let id=0;const p={};const send=(m,q={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:q}))});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p[m.id]){p[m.id](m.result);delete p[m.id]}};
  await new Promise(r=>ws.onopen=r);
  await send('Page.enable');await send('Runtime.enable');
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.value};
  async function view(w,h){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500})}
  async function shot(name,w,h,sel,off){
    await ev(`(function(){var el=document.querySelector('${sel}');if(el){var y=el.getBoundingClientRect().top+window.scrollY+(${off||0});window.scrollTo({top:y,behavior:'instant'});}else{window.scrollTo({top:0,behavior:'instant'})}return 1})()`);
    await new Promise(r=>setTimeout(r,1600));
    const y=await ev('window.scrollY');
    const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:y,width:w,height:h,scale:1}});
    fs.writeFileSync(name,Buffer.from(r.data,'base64'));console.log(name,Math.round(y));
  }
  await view(1440,900); await send('Page.navigate',{url:URL}); await new Promise(r=>setTimeout(r,4200));
  await shot('r1-hero.png',1440,900,'.hero',0);
  await shot('r2-shop.png',1440,980,'#shop',0);
  await shot('r3-work.png',1440,940,'#work',0);
  await shot('r4-build.png',1440,940,'#build',0);
  await view(390,844); await send('Page.navigate',{url:URL}); await new Promise(r=>setTimeout(r,4200));
  await shot('r5-mhero.png',390,844,'.hero',0);
  await shot('r6-mshop.png',390,844,'#shop',0);
  await shot('r7-mbuild.png',390,844,'#build',0);
  ws.close();process.exit(0);
})();
