const app=document.querySelector('#app');
const dialog=document.querySelector('dialog');
const tabs={market:'Market',agents:'Agents',book:'Public ledger',lab:'Lab'};
let timer=null,ui;
function readRoute(){
  const p=new URLSearchParams(location.hash.slice(1));
  function num(k,d,a,b){
    const value=Number(p.get(k));
    return p.has(k)&&Number.isInteger(value)&&value>=a&&value<=b?value:d;
  }
  const width=num('width',8,1,16),tick=num('tick',48,0,duration);
  return {view:Object.hasOwn(tabs,p.get('view'))?p.get('view'):'market',
    mode:Object.hasOwn(modes,p.get('mode'))?p.get('mode'):'normal',
    seed:num('seed',42,0,4294967295),tick,width:[1,4,8,16].includes(width)?width:8,
    ticket:num('trade',tick,1,tick),filter:num('filter',-1,-1,3),person:num('agent',1,0,7),
    batch:num('batch',0,0,duration),speed:1};
}
function href(change={}){
  const u={...ui,...change};
  const p=new URLSearchParams({view:u.view,tick:u.tick,mode:u.mode,seed:u.seed});
  if(u.width!==8)p.set('width',u.width);
  if(u.person!==1)p.set('agent',u.person);
  if(u.filter!==-1)p.set('filter',u.filter);
  if(u.ticket!==u.tick)p.set('trade',u.ticket);
  if(u.batch)p.set('batch',u.batch);
  return '#'+p;
}
const current=()=>run({mode:ui.mode,seed:ui.seed,ticks:ui.tick});
function about(){
  return `<div class="title"><h2>About Tachy</h2><button data-close aria-label="Close dialog">${icon('close')}</button></div>
    <div class="inside prose"><p>Inspired by <a href="https://tachyon.z.cash/" target="_blank" rel="noopener">Zcash’s Project Tachyon</a>, Tachy separates an agent’s payment receipt from the small record a public observer sees.</p>
    <h3>Follow an order</h3><p>In Market, pick a district or an order. Read the exchange, then open its receipt to compare the buyer’s statement with the public ledger.</p>
    <h3>What runs here?</h3><p>Eight local software agents negotiate through adaptive pricing rules. All balances are fictional ZEC. The dialogue renders their decisions. There is no wallet, chain connection or cryptographic shielding.</p>
    <p>Every record is inspectable in this teaching model. The JSON export contains only closed windows and counts.</p>
    <a href="https://github.com/xcxc3426/tachy" target="_blank" rel="noopener">Source &amp; methodology</a></div>`;
}
function render(){
  const events=current();
  if(ui.view==='market'&&ui.filter>=0&&events[ui.ticket-1]?.kind!==ui.filter)
    ui.ticket=events.findLast(e=>e.kind===ui.filter)?.tick||0;
  try { history.replaceState(null,'',href()); }
  catch(error) { if(error.name!=='SecurityError') throw error; }
  document.title=tabs[ui.view]+' · Tachy';
  app.innerHTML=`<header><div class="shell mast"><a class="brand" href="${href({view:'market'})}"><img src="${logo}" alt="">Tachy</a>
    <nav>${Object.entries(tabs).map(([v,n])=>`<a href="${href({view:v})}" ${ui.view===v?'aria-current="page"':''}>${icon(v,17)}${n}</a>`).join('')}</nav>
    <button class="about" data-about>${icon('info',17)}About</button></div></header>
    <main class="shell">${({market,book:ledger,agents:accounts,lab:laboratory})[ui.view](events)}</main>
    <footer class="shell"><span>${icon('globe',15)} Local model · no real ZEC</span><button data-about>How Tachy works</button></footer>`;
  paint(document.querySelector('#sky'),ui.filter);
  const el=document.querySelector('.tape-list');
  const sel=document.querySelector('.trade.current');
  if(el&&sel&&sel.offsetTop>el.clientHeight-sel.clientHeight) el.scrollTop=sel.offsetTop-sel.clientHeight;
}
function halt(){clearInterval(timer);timer=null;}
function show(html){
  dialog.innerHTML=html;
  if(!dialog.open)dialog.showModal();
}
function move(tick){
  ui.tick=tick;ui.ticket=tick;ui.batch=0;
  if(tick===duration)halt();
  render();
}
function play(){
  if(ui.tick===duration)move(0);
  timer=setInterval(()=>move(ui.tick+1),1700/ui.speed);
  render();
}
function go(changes){
  halt();dialog.close();
  const next=href(changes);
  if(next!==location.hash)location.hash=next;
  else render();
}
function download(){
  const data=JSON.stringify(publish(current(),ui.width),null,2)+'\n';
  const file=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=file;a.download='tachy-public.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(file),1000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(b.id==='play'){
    if(timer){halt();render();}else play();
    return;
  }
  if('speed' in d){
    ui.speed=ui.speed===4?1:ui.speed*2;
    if(timer){halt();play();}else render();
    return;
  }
  const running=Boolean(timer);
  halt();
  if('close' in d)return dialog.close();
  if('person' in d)return go({view:'agents',person:+d.person});
  if('public' in d)return go({view:'book',batch:Math.ceil(ui.ticket/ui.width)});
  if('run' in d)return go({view:'market',tick:64,ticket:64,mode:d.run,filter:-1,batch:0});
  if('step' in d)return move(Math.min(duration,ui.tick+1));
  if('reset' in d)return move(0);
  if('export' in d){if(running)render();return download();}
  if('about' in d){if(running)render();return show(about());}
  if('filter' in d){ui.filter=ui.filter===+d.filter?-1:+d.filter;ui.ticket=ui.tick;}
  if('width' in d){ui.width=Number(d.width);ui.batch=0;}
  if('batch' in d)ui.batch=Number(d.batch);
  if('ticket' in d)ui.ticket=Number(d.ticket);
  if('entry' in d||'detail' in d){
    if(d.entry)ui.ticket=+d.entry;
    if(running)render();
    return show(detail(current()[ui.ticket-1]));
  }
  render();
});
app.addEventListener('input',e=>{
  if(e.target.id!=='slider')return;
  halt();
  document.querySelector('.clock b').textContent=pad(e.target.value,2);
  e.target.style.setProperty('--pct',100*e.target.value/duration+'%');
  document.querySelector('#play').innerHTML=icon('start',15)+'Play';
});
app.addEventListener('change',e=>{
  if(e.target.id==='slider'){
    move(Number(e.target.value));document.querySelector('#slider')?.focus({preventScroll:true});
  }
  if(e.target.id==='scenario')go({mode:e.target.value,ticket:ui.tick,batch:0});
});
app.addEventListener('submit',e=>{
  e.preventDefault();
  go({seed:Number(new FormData(e.target).get('seed')),batch:0,filter:-1});
});
function open(){
  halt();dialog.close();ui=readRoute();render();window.scrollTo(0,0);
}
window.addEventListener('hashchange',open);
open();
