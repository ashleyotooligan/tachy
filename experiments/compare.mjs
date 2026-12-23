import {readFileSync,writeFileSync} from 'node:fs';
import {modes,zec} from '../src/market/agents.mjs';
import {run,stats} from '../src/market/run.mjs';

const keys = Object.keys(modes);
const count = 128;
const rows = [];
for (let seed=1;seed<=count;seed++) {
  for (const mode of keys) {
    const log = run({seed,mode});
    const window = log.slice(32,64);
    const gpu = window.filter(e=>e.kind===0 && e.total>0);
    const relay = window.filter(e=>e.kind===3 && e.total>0);
    rows.push({seed,mode,fullFills:stats(log).fills,windowFills:stats(window).fills,
      gpuUnits:gpu.reduce((n,e)=>n+e.qty,0),gpuZats:stats(gpu).volume,relaySales:relay.length});
  }
}

const csv = [Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(r=>r.join(',')).join('\n')+'\n';
const path = new URL('../data/trials.csv',import.meta.url);
if (process.argv.includes('--write')) writeFileSync(path,csv);
if (process.argv.includes('--check') && readFileSync(path,'utf8').replaceAll('\r\n','\n')!==csv)
  throw Error('Stale data/trials.csv');

console.log('128 matched seeds · ticks 33–64 · ZEC per GPU minute pooled over sold units');
for(const mode of keys){
  const subset = rows.filter(r=>r.mode===mode);
  const sum = key => subset.reduce((n,r)=>n+r[key],0);
  console.log(mode, {
    fills:sum('windowFills'),orders:subset.length*32,
    fillRate:(100*sum('windowFills')/(subset.length*32)).toFixed(2)+'%',
    gpuMinutes:sum('gpuUnits'),zecPerMinute:zec(sum('gpuZats')/sum('gpuUnits'),8),
    relaySales:sum('relaySales')
  });
}
