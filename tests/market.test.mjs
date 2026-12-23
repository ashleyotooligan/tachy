import test from 'node:test';
import assert from 'node:assert/strict';
import {agents,initial,modes} from '../src/market/agents.mjs';
import {run} from '../src/market/run.mjs';
import {learn,decide} from '../src/market/policy.mjs';

test('rewinding reproduces a prefix; scenarios agree before the shock',()=>{
  for(const seed of [0,42,99,4294967295]){
    const before=run({seed,ticks:32});
    for(const mode of Object.keys(modes)){
      const full=run({seed,mode});
      assert.deepEqual(full.slice(0,32),before);
      assert.deepEqual(full.slice(0,51),run({seed,mode,ticks:51}));
    }
  }
});

test('each settlement changes just the two parties, preserving supply',()=>{
  for(const mode of Object.keys(modes))for(let seed=1;seed<=32;seed++){
    let prior=agents.map(()=>initial);
    for(const e of run({seed,mode})){
      assert.notEqual(agents[e.buyer].kind,e.kind);
      assert.equal(agents[e.seller].kind,e.kind);
      assert.equal(e.ask,Math.min(...e.quotes.map(q=>q.ask)));
      assert.ok(e.bid<=e.ask && e.bid<=prior[e.buyer]);
      assert.equal(e.total,e.status==='settled'?e.bid:0);
      assert.ok(e.balances.every(n=>n>=0 && Number.isSafeInteger(n)));
      assert.deepEqual(e.balances,prior.map((n,i)=>n+(i===e.seller?e.total:i===e.buyer?-e.total:0)));
      prior=e.balances;
    }
  }
});

test('outage removes only the affected supplier for ticks 33–64',()=>{
  let outages=0;
  for(let seed=1;seed<=16;seed++){
    const control=run({seed});
    for(const e of run({seed,mode:'outage'})){
      const base=control[e.tick-1];
      assert.deepEqual([e.buyer,e.kind,e.qty,e.urgent],[base.buyer,base.kind,base.qty,base.urgent]);
      const restricted=e.tick>=33 && e.tick<=64 && e.kind===3;
      if(restricted)outages++;
      const names=x=>x.quotes.map(q=>agents[q.seller].name);
      assert.deepEqual(names(e),restricted?['Kite']:names(base));
    }
  }
  assert.ok(outages>0);
});

test('bidder cannot choose by a hidden floor, and revises its price after a decline',()=>{
  const state={memory:[[100000]],balances:[25000000],seed:9,tick:1};
  const job={tick:1,buyer:0,kind:0,qty:1,urgent:false};
  const order=decide(job,state,[{seller:1,ask:99000,floor:95000},{seller:2,ask:100000,floor:100}]);
  assert.equal(order.seller,1);
  assert.equal(order.status,'declined');
  assert.ok(order.quotes.every(q=>!('floor' in q)));
  learn(state,order);
  assert.ok(state.memory[0][0]>100000);
});

test('rejects invalid replay bounds',()=>{
  for(const bad of [{seed:-1},{seed:2**32},{ticks:10.1},{ticks:97},{mode:'toString'}])
    assert.throws(()=>run(bad));
  assert.deepEqual(run({ticks:0}),[]);
});
