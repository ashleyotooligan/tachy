// Double-entry model. The replay holds both sides so a visitor can inspect them.
export function settle(balances, trade) {
  const {buyer, seller, total, status} = trade;
  if (![buyer,seller].every(i=>Number.isInteger(i) && i>=0 && i<balances.length) || buyer===seller)
    throw Error('Expected two different desks');
  if (status==='declined' && total===0) return balances.slice();
  if (status!=='settled') throw Error('Inconsistent settlement status');
  if (!Number.isSafeInteger(total) || total<=0 || total>balances[buyer] ||
      !Number.isSafeInteger(balances[seller]+total)) throw Error('Invalid transfer');
  const next=balances.slice();
  next[buyer]-=total;
  next[seller]+=total;
  return next;
}

export function statements(events, id) {
  return events.filter(e=>e.status==='settled' && [e.buyer,e.seller].includes(id)).map(e=>{
    const inbound=e.seller===id;
    return {tick:e.tick, counterparty:inbound?e.buyer:e.seller, delta:inbound?e.total:-e.total,
      kind:e.kind, qty:e.qty, balance:e.balances[id]};
  });
}

// Construct by inclusion. Omit the open window and never include a party id.
// Width one intentionally reveals the settlement tick.
export function batches(events, width=8) {
  if(![1,4,8,16].includes(width))throw Error('Unsupported batch size');
  const rows=[];
  for(let i=0;i+width<=events.length;i+=width) {
    const count=events.slice(i,i+width).filter(e=>e.status==='settled').length;
    rows.push({batch:rows.length+1,from:i+1,to:i+width,count});
  }
  return rows;
}
export function publish(events,width=8){
  return {format:'tachy-counts/v1', ticksPerBatch:width, batches:batches(events,width)};
}
