const PORT=9333,URL='file:///app/conversations/6aeca75755fad28da0afc502/v4/index.html';
(async()=>{
  const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);
  let id=0;const p={};const send=(m,q={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:q}))});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&p[m.id]){p[m.id](m.result);delete p[m.id]}};
  await new Promise(r=>ws.onopen=r);
  await send('Page.enable');await send('Runtime.enable');
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.value};
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:URL});await new Promise(r=>setTimeout(r,5000));
  console.log(await ev(`(function(){var v=document.querySelector('#heroVid');
   return JSON.stringify({vid:!!v,ready:v&&v.readyState,dur:v&&v.duration,paused:v&&v.paused,t:v&&v.currentTime.toFixed(2),
    cat:document.querySelectorAll('.cat-card').length,catImgs:[...document.querySelectorAll('.cat-card img')].filter(i=>i.naturalWidth>0).length,
    fabBg:getComputedStyle(document.querySelector('.fab')).backgroundColor,
    waLinks:[...document.querySelectorAll('.enq')].length})})()`));
  ws.close();process.exit(0);
})();
