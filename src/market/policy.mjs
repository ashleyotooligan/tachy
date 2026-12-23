import {services,agents,draw} from './agents.mjs';

// Each seller posts a bundle ask and an unobserved reservation price.
// Recent wins raise its ask; a long idle period discounts it.
export function quote(state, job, id) {
  const {seed,tick,sold,last,load}=state;
  const {qty,kind}=job;
  const base=services[kind].base*qty;
  const idle=Math.min(tick-last[id],10);
  const jitter=draw(seed,tick,id,22)*0.18;
  const floor=Math.round(base*(agents[id].cost/100)*(0.77+jitter+load[id]*0.07));
  const ask=Math.round(floor*(1.15+draw(seed,tick,id,33)*0.29+Math.min(sold[id],8)*0.008-idle*0.012));
  return {seller:id,ask,floor};
}

// Learned value per unit, urgency and balance constrain the counteroffer.
// Neither bidder can see a seller's floor before selection.
export function decide(job, state, offers) {
  const {buyer,kind,qty,urgent}=job;
  const budget=Math.min(state.balances[buyer],Math.round(
    state.memory[buyer][kind]*qty*(urgent?1.32:0.87+draw(state.seed,state.tick,buyer,44)*0.24)
  ));
  const best=offers.slice().sort((a,b)=>a.ask-b.ask || a.seller-b.seller)[0];
  const bid=Math.min(budget,Math.floor(best.ask*(urgent?0.98:0.89)));
  const total=bid>=best.floor?bid:0;
  return {...job,seller:best.seller,ask:best.ask,bid,total,
    quotes:offers.map(({seller,ask})=>({seller,ask})),
    status:total?'settled':'declined'};
}

export function learn(state,event) {
  const {buyer,seller,kind,total,qty}=event;
  const prev=state.memory[buyer][kind];
  if (total) {
    state.memory[buyer][kind]=Math.round(0.75*prev+0.25*total/qty);
    state.load[seller]+=1;
    state.last[seller]=state.tick;
    state.sold[seller]++;
  } else {
    state.memory[buyer][kind]=Math.min(services[kind].base*2,Math.round(prev*1.08));
  }
}
