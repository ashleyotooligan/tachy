function heading(label,desc){
  return `<div class="intro"><div><h1>${label}</h1><p>${desc}</p></div>${scenarioControl()}</div>`;
}

function ledger(events){
  const rows=batches(events,ui.width);
  const latest=rows.at(-1),selected=rows[ui.batch-1]||latest;
  const counts=rows.map(r=>r.count);
  const sum=counts.reduce((s,n)=>s+n,0);
  return `${heading('Public ledger','A count for each closed window. No agent names, service labels or payment amounts.')}
    ${playbar()}
    <section class="panel chart">
      <div class="title"><h2>Settlements per batch</h2><div class="segment">${[1,4,8,16].map(n=>`<button data-width="${n}" aria-pressed="${n===ui.width}">${n}${n===1?' tick':' ticks'}</button>`).join('')}</div></div>
      ${rows.length?`<div class="bars">${rows.map(r=>`<button data-batch="${r.batch}" title="Batch ${r.batch}: ${r.count} settlements" aria-label="Batch ${r.batch}, ${r.count} settlements" aria-pressed="${r.batch===selected.batch}">
        <i style="height:${Math.max(1,r.count/ui.width*84)}%"></i>${rows.length<=16?`<b>${r.count}</b><span>#${pad(r.batch)}</span>`:''}</button>`).join('')}</div>`:'<p class="empty">The first batch has not closed. Advance the clock or change the window size.</p>'}
      <div class="chartfooter"><span>${sum} settled · ${rows.length} closed batches</span><span>${ui.tick%ui.width} / ${ui.width} ticks in open batch</span></div>
    </section>
    <div class="split ledger">
      <section class="panel"><div class="title"><h2>Published records</h2><button data-export class="text-btn">${icon('download',16)} Export JSON</button></div>
        <div class="journal"><div class="record labels"><span>Batch</span><span>Window</span><span>Settled</span><span>Parties & amounts</span></div>
        ${rows.slice().reverse().map(r=>`<button data-batch="${r.batch}" class="record ${r.batch===selected.batch?'current':''}"><span>#${pad(r.batch)}</span><span>${pad(r.from)} – ${pad(r.to)}</span><span>${r.count}</span><span>${icon('lock',14)} Omitted</span></button>`).join('')}</div></section>
      <section class="panel"><div class="title"><h2>Observer’s view</h2>${icon('globe')}</div>
      <div class="inside">${selected?`<pre class="codebox">${JSON.stringify(selected,null,2)}</pre>`:''}
      <p>Only these fields leave the market in a batch record. Smaller windows give an observer more precise timing.</p>
      <p>All private details remain accessible inside this local replay. This model omits fields; it does not encrypt them.</p></div></section>
    </div>`;
}

function accounts(events){
  const who=ui.person,a=agents[who],bal=events.at(-1)?.balances||agents.map(()=>initial);
  const history=statements(events,who).reverse();
  return `${heading('Agent desks','Pick a shop to read its own statement, including both purchases and sales.')}${playbar()}
    <section class="roster">${agents.map((s,i)=>`<button data-person="${i}" aria-pressed="${who===i}">${avatar(i)}<b>${s.name}</b><small>${services[s.kind].name}</small></button>`).join('')}</section>
    <div class="split accounts">
    <section class="panel"><div class="title"><h2>${a.shop}</h2><span class="eyebrow">${services[a.kind].name}</span></div>
      <div class="inside"><span class="eyebrow">Balance · modeled ZEC</span><h3 class="big">${zec(bal[who],8)}</h3>
      ${lineChart([initial,...events.map(e=>e.balances[who])],380,110)}
      <div class="fact"><span>Opening balance</span><strong>0.25000000</strong></div>
      <div class="fact"><span>Sales</span><strong>+${zec(history.reduce((x,e)=>x+Math.max(0,e.delta),0),8)}</strong></div>
      <div class="fact"><span>Purchases</span><strong>−${zec(history.reduce((x,e)=>x-Math.min(0,e.delta),0),8)}</strong></div></div></section>
    <section class="panel"><div class="title"><h2>Private statement</h2><span class="eyebrow">${icon('lock',14)} ${a.name} only</span></div>
    <div class="statement labels"><span>Tick</span><span>Party</span><span>Service</span><span>Delta · ZEC</span></div>
    <div class="statement-list">${history.map(e=>`<button class="statement" data-entry="${e.tick}"><span>#${pad(e.tick)}</span><span>${agents[e.counterparty].name}</span><span>${services[e.kind].name}</span><span class="${e.delta>0?'gold':''}">${e.delta>0?'+':''}${zec(e.delta,8)}</span></button>`).join('')||'<p class="empty">No payments yet.</p>'}</div></section></div>`;
}

function laboratory(){
  const rows=Object.entries(modes).map(([m,v])=>{
    const log=run({mode:m,seed:ui.seed});
    const slice=log.slice(32,64);
    const amounts=slice.filter(e=>e.kind===0&&e.total);
    const units=amounts.reduce((x,e)=>x+e.qty,0);
    return {m,label:v.label,text:v.text,totals:stats(log),mid:stats(slice),chart:log.map((_,i)=>stats(log.slice(Math.max(0,i-7),i+1)).fills),
      compute:units?zec(stats(amounts).volume/units,6):'—',relay:slice.filter(e=>e.kind===3&&e.total).length};
  });
  return `<div class="intro"><div><h1>Market lab</h1><p>Three runs, one seed. Compare a normal day with two disruptions during ticks 33–64.</p></div>
    <form class="seed"><label for="seed">Seed</label><input id="seed" name="seed" type="number" step="1" min="0" max="4294967295" value="${ui.seed}" required><button class="primary">Run</button></form></div>
    <div class="testrow">${rows.map(r=>`<section class="panel"><div class="title"><h2>${r.label}</h2></div><div class="inside">
      <p>${r.text}</p><div class="eyebrow">Settled · full run</div><h3 class="big">${r.totals.fills}<small> / 96</small></h3>
      ${lineChart(r.chart)}<small>Fills in the last 8 ticks</small>
      <div class="fact"><span>Window fills</span><strong>${r.mid.fills} / 32</strong></div>
      <div class="fact"><span>ZEC / GPU min</span><strong>${r.compute}</strong></div>
      <div class="fact"><span>Relay sales</span><strong>${r.relay}</strong></div>
      <button class="subtle" data-run="${r.m}">Open at tick 64</button></div></section>`).join('')}</div>
    <p class="notice">The three rows below each chart cover the disruption window only. Prices are quantity-weighted. Charts use their own vertical scales. Choose another seed to test whether a difference persists.</p>`;
}
