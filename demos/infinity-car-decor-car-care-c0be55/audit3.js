const PORT=9333,URL='file:///app/conversations/6aeca75755fad28da0afc502/v4/index.html';
(async()=>{
  const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);
  let id=0;const p={};const send=(m,q={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:q}))});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p[m.id]){p[m.id](m.result);delete p[m.id]}};
  await new Promise(r=>ws.onopen=r);
  await send('Page.enable');await send('Runtime.enable');
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.value};
  for(const [w,h] of [[1440,900],[1280,800],[390,844],[360,740]]){
    await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
    await send('Page.navigate',{url:URL});await new Promise(r=>setTimeout(r,3500));
    const out=await ev(`(function(){
      const hero=document.querySelector('.hero');
      return JSON.stringify({
        vw:innerWidth,docW:document.documentElement.scrollWidth,
        heroH:Math.round(hero.getBoundingClientRect().height),
        heroContent:Math.round(hero.scrollHeight),
        fits:hero.scrollHeight<=innerHeight+2,
        factsTop:Math.round(document.querySelector('.hero-facts').getBoundingClientRect().top),
        h1:getComputedStyle(document.querySelector('.hero h1')).fontSize,
        over:[...document.querySelectorAll('section,div,p,h1,h2,a,button')].filter(e=>e.scrollWidth>e.clientWidth+4&&e.clientWidth>0).slice(0,5).map(e=>e.tagName+':'+e.textContent.trim().slice(0,20)),
        font:document.fonts.check('16px "Bodoni Moda"')&&document.fonts.check('16px "IBM Plex Mono"'),
        cards:document.querySelectorAll('.wcard').length,
        fab:!!document.querySelector('.fab')
      })})()`);
    console.log(w+'x'+h,out);
  }
  ws.close();process.exit(0);
})();
