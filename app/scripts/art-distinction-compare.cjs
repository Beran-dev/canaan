const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');const {spawn}=require('node:child_process');const {once}=require('node:events');
(async()=>{
 const base=path.resolve(__dirname,'..'),out=path.join(base,'work/art-distinction-2026-10-26');
 const all=JSON.parse(fs.readFileSync(path.join(out,'plan.json'),'utf8'));
 const plan=all.filter(c=>fs.existsSync(path.join(out,'generated',c.key+'.png')));
 const server=spawn(process.execPath,[path.join(base,'scripts/serve.mjs')],{cwd:base,env:{...process.env,PORT:'5183'},windowsHide:true});let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Test server exited')})]);
  browser=await chromium.launch({channel:'msedge',headless:true});const p=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5183/?engine=v2');await p.waitForSelector('[data-start]');
  for(let start=0;start<plan.length;start+=6){
   await p.evaluate(rows=>{
    const root=document.querySelector('#app');root.className='';root.style='padding:20px;min-height:100vh;background:#e8dabb;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-content:start;color:#332719;font:14px system-ui;';
    root.replaceChildren(...rows.map(c=>{
     const panel=document.createElement('section'),h=document.createElement('h2');h.textContent=c.name;h.style='font-size:16px;margin:0 0 8px;';panel.append(h);
     const row=document.createElement('div');row.style='display:grid;grid-template-columns:1fr 1fr;gap:8px;';
     for(const [label,file] of [['Avant','before/'+c.key+'.webp'],['Après','generated/'+c.key+'.png']]){
      const fig=document.createElement('figure');fig.style='margin:0;min-width:0;';const image=document.createElement('img');
      image.src='/work/art-distinction-2026-10-26/'+file;image.style='width:100%;height:180px;object-fit:cover;'+(c.kind==='portrait'||c.kind==='power'||c.kind==='item'?'border-radius:50%;':'');
      const caption=document.createElement('figcaption');caption.textContent=label;fig.append(image,caption);row.append(fig);
     }panel.append(row);return panel;
    }));
   },plan.slice(start,start+6));
   await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:path.join(out,`comparaison-${start/6+1}.png`),fullPage:true});
  }
  if(errors.length)throw Error(JSON.stringify(errors));console.log(JSON.stringify({compared:plan.length,pages:Math.ceil(plan.length/6),errors}));
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
