import test from 'node:test';
import assert from 'node:assert/strict';
import {settle,statements,publish} from '../src/ledger/book.mjs';
import {agents,initial} from '../src/market/agents.mjs';
import {run,stats} from '../src/market/run.mjs';

test('rejects invalid debits without writing either balance',()=>{
  const balances=[5,8];
  const order={buyer:0,seller:1,total:4,status:'settled'};
  assert.deepEqual(settle(balances,order),[1,12]);
  for(const bad of [{total:0},{total:6},{total:0.5},{seller:0},{seller:-1},{status:'declined'}])
    assert.throws(()=>settle(balances,{...order,...bad}));
  assert.deepEqual(balances,[5,8]);
});

test('statements reconcile with both the receipt and the final balance',()=>{
  const events=run({mode:'outage'});
  const entries=agents.flatMap((_,i)=>{
    const rows=statements(events,i);
    assert.equal(rows.reduce((n,r)=>n+r.delta,initial),events.at(-1).balances[i]);
    return rows;
  });
  for (const e of events) {
    const pair=entries.filter(r=>r.tick===e.tick);
    assert.equal(pair.length,e.total?2:0);
    assert.equal(pair.reduce((n,r)=>n+r.delta,0),0);
  }
});

test('open intervals publish nothing, including their partial counts',()=>{
  const events=run();
  for(const width of [1,4,8,16]){
    for(let i=0;i<=events.length;i++){
      const rows=publish(events.slice(0,i),width).batches;
      assert.equal(rows.length,Math.floor(i/width));
      assert.equal(rows.reduce((n,r)=>n+r.count,0),stats(events.slice(0,i-i%width)).fills);
    }
  }
  assert.throws(()=>publish(events,3));
});

test('an observer does not receive parties, quotes, amounts or new internal fields',()=>{
  const events=run({ticks:48});
  const altered=events.map(e=>({...e,buyer:999,total:4,internal:'test',quotes:[]}));
  const output=publish(events);
  assert.deepEqual(output,publish(altered));
  assert.deepEqual(Object.keys(output).sort(),['batches','format','ticksPerBatch']);
  for(const row of output.batches)assert.deepEqual(Object.keys(row).sort(),['batch','count','from','to']);
  assert.deepEqual(output.batches.at(-1),{batch:6,from:41,to:48,count:6});
});

test('moving an order within one window changes fine timing but not the aggregate',()=>{
  const log=run({ticks:8});
  const reversed=log.slice().reverse();
  assert.deepEqual(publish(log,8),publish(reversed,8));
  assert.notDeepEqual(publish(log,1),publish(reversed,1));
});
