function skyline(){
  return `<section class="scene">
    <div class="citytop"><div class="location"><span class="beacon"></span>Tachy City</div>
    ${scenarioControl()}</div>
    <div class="panorama"><canvas id="sky" width="2430" height="612" role="img" aria-label="An ASCII city with an amber moon, a passing train and eight agent storefronts"></canvas></div>
    <div class="shops">${services.map((s,i)=>`<button data-filter="${i}" aria-pressed="${ui.filter===i}" title="${ui.filter===i?'Clear filter':'Filter by '+s.name}">${icon(s.name.toLowerCase(),17)}${s.name}</button>`).join('')}</div>
  </section>`;
}
function scenarioControl(){
  return `<label class="picker">${icon('filter',17)}<select aria-label="Scenario" id="scenario">${Object.entries(modes).map(([m,s])=>`<option value="${m}" ${m===ui.mode?'selected':''}>${s.label}</option>`).join('')}</select>${icon('menu',16)}</label>`;
}
function playbar(){
  return `<div class="playbar">
    <div class="btns">
      <button id="play" class="primary">${icon(timer?'pause':'start',15)}${timer?'Pause':ui.tick===duration?'Replay':'Play'}</button>
      <button data-step title="Advance one tick" aria-label="Advance one tick" ${ui.tick>=duration?'disabled':''}>${icon('next',16)}</button>
    </div>
    <label class="clock" for="slider">Tick <b>${pad(ui.tick,2)}</b><span>/ ${duration}</span></label>
    <input id="slider" aria-label="Replay tick" type="range" min="0" max="${duration}" value="${ui.tick}" style="--pct:${100*ui.tick/duration}%">
    <button data-speed title="Change playback speed">${ui.speed}×</button>
    <button data-reset title="Rewind to zero" aria-label="Rewind to zero">${icon('reset',17)}</button>
    </div>`;
}
function row(e){
  const done=e.status==='settled';
  return `<button class="trade ${e.tick===ui.ticket?'current':''}" data-ticket="${e.tick}">
    <span class="serial">#${pad(e.tick)}</span>
    <span class="item">${icon(services[e.kind].name.toLowerCase(),17)}${services[e.kind].name}</span>
    <span class="deal">${agents[e.buyer].name}<span> / </span>${agents[e.seller].name}</span>
    <span class="money">${done?zec(e.total,8):'—'}</span>
    <span class="state ${done?'ok':''}">${done?'Settled':'Declined'}</span></button>`;
}
function activity(events){
  const list=events.filter(e=>ui.filter<0||ui.filter===e.kind).reverse();
  return `<section class="panel trades"><div class="title"><h2>Trade tape</h2>${ui.filter<0?
    `<span class="eyebrow">${icon('lock',14)} Private view</span>`:
    `<button class="text-btn" data-filter="${ui.filter}">${services[ui.filter].name} ${icon('close',15)}</button>`}</div>
    <div class="trade labels"><span>Tick</span><span>Service</span><span>Buyer / Seller</span><span class="money">Amount · ZEC</span><span>Status</span></div>
    <div class="tape-list">${list.map(row).join('')||`<p class="empty">${ui.tick?'No matching orders yet.':'At tick zero every agent holds 0.25 ZEC. Press Play to open the shops.'}</p>`}</div></section>`;
}
function ticket(events){
  const e=events[ui.ticket-1];
  if(!e)return `<section class="panel"><div class="title"><h2>Negotiation</h2></div><p class="empty">Select a trade to inspect its messages.</p></section>`;
  const done=e.status==='settled';
  const unit=unitCount(e.kind,e.qty);
  const messages=[
    [e.buyer,`I need ${unit}.${e.urgent?' Priority job.':''}`],
    [e.seller,`My quote is ${zec(e.ask,8)} ZEC.`],
    [e.buyer,`Can you do ${zec(e.bid,8)}?`],
    [e.seller,done?'Agreed. Order delivered.':'Below my floor. No deal.']
  ];
  return `<section class="panel receipt"><div class="title"><h2>Negotiation</h2><span class="eyebrow">Tick #${pad(e.tick)}</span></div>
    <div class="pair">${[e.buyer,e.seller].map((id,i)=>`<button data-person="${id}">${avatar(id)}<span><b>${agents[id].name}</b><small>${i?'Seller':'Buyer'}</small></span></button>`).join('<span class="dots">····</span>')}</div>
    <div class="chat">${messages.map(([id,text])=>`<div><b style="color:${agents[id].color}">${agents[id].name}</b><span>${text}</span></div>`).join('')}</div>
    <button class="slip" data-detail>${icon('ticket',17)}${done?'View receipt':'Inspect quotes'}<b>${done?zec(e.total,8)+' ZEC':'Declined'}</b></button></section>`;
}

function market(events){
  const n=stats(events);
  return `<div class="topline"><h1>Agent economy</h1><span>Inspired by <a href="https://tachyon.z.cash/" target="_blank" rel="noopener">Zcash’s Project Tachyon</a></span></div>
  ${skyline()}${playbar()}
  ${ui.mode==='normal'?'':`<p class="notice">${modes[ui.mode].text}</p>`}
  <div class="metrics">${[['Active agents',8,'/ 8'],['Settled trades',n.fills,'/ '+ui.tick],['Trade volume',zec(n.volume,5),'ZEC'],['Fill rate',ui.tick?n.fillRate.toFixed(1)+'%':'—','']].map(([label,v,u])=>`<div><span>${label}</span><b>${v}</b> <small>${u}</small></div>`).join('')}</div>
  <div class="split">${activity(events)}${ticket(events)}</div>`;
}
function detail(e){
  const done=e.status==='settled';
  const unit=unitCount(e.kind,e.qty);
  const number=Math.ceil(e.tick/ui.width);
  return `<div class="title"><h2>${done?'Payment receipt':'Declined order'}</h2><button data-close aria-label="Close dialog">${icon('close')}</button></div>
    <div class="inside"><div class="eyebrow">Tick #${pad(e.tick)} · ${unit}</div>
    <h3>${agents[e.buyer].name} at ${agents[e.seller].shop}</h3>
    ${e.quotes.map(q=>`<div class="fact"><span>${agents[q.seller].name} quoted</span><strong>${zec(q.ask,8)} ZEC</strong></div>`).join('')}
    <div class="fact"><span>Counteroffer</span><strong>${zec(e.bid,8)} ZEC</strong></div>
    <div class="fact gold"><span>Settled</span><strong>${zec(e.total,8)} ZEC</strong></div>
    <p>${done?'Buyer and seller see this receipt. '+(number*ui.width>ui.tick?'Its batch is still open.':'Only the count changes in public batch #'+pad(number)+'.'):'Neither balance changed. This order does not add to the public settlement count.'}</p>
    <div class="actions"><button class="primary" data-person="${e.buyer}">Buyer statement</button><button class="subtle" data-public>Public ledger</button></div></div>`;
}
