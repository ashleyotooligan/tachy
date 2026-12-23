import {agents,services,draw,duration,modes,initial} from './agents.mjs';
import {quote,decide,learn} from './policy.mjs';
import {settle} from '../ledger/book.mjs';

export function run({seed=42,mode='normal',ticks=duration}={}){
  if (!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(ticks)||ticks<0||ticks>duration||!Object.hasOwn(modes,mode))
    throw Error('Expected uint32 seed, valid mode and 0–96 ticks');
  const state={seed, tick:0, balances:agents.map(()=>initial),
    load:agents.map(()=>0),sold:agents.map(()=>0),last:agents.map(()=>0),
    memory:agents.map(()=>services.map(s=>s.base))};
  const events=[];
  for(let tick=1;tick<=ticks;tick++){
    state.tick=tick;
    state.load=state.load.map(n=>n*0.78);
    const shock=tick>=33&&tick<=64;
    const buyer=Math.floor(draw(seed,tick,1)*agents.length);
    const home=agents[buyer].kind;
    const kind=mode==='surge'&&shock&&home!==0&&draw(seed,tick,2)<2/3 ? 0 :
      (home+1+Math.floor(draw(seed,tick,3)*(services.length-1)))%services.length;
    const qty=1+Math.floor(draw(seed,tick,4)*5);
    const job={tick,buyer,kind,qty,urgent:draw(seed,tick,5)<0.23};
    const offers=agents.flatMap((agent,id)=>agent.kind!==kind||
      (mode==='outage'&&shock&&agent.name==='Echo')?[]:[quote(state,job,id)]);
    const trade=decide(job,state,offers);
    state.balances=settle(state.balances,trade);
    learn(state,trade);
    events.push({...trade,balances:state.balances.slice()});
  }
  return events;
}

export function stats(events){
  const done=events.filter(e=>e.status==='settled');
  const volume=done.reduce((sum,e)=>sum+e.total,0);
  return {orders:events.length,fills:done.length,declines:events.length-done.length,volume,
    fillRate:events.length?100*done.length/events.length:0,
    customers:new Set(done.map(e=>e.buyer)).size,
    vendors:new Set(done.map(e=>e.seller)).size};
}
