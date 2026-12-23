import {readFileSync,writeFileSync} from 'node:fs';
import {run} from '../src/market/run.mjs';
import {publish,statements} from '../src/ledger/book.mjs';

const events = run({seed:42, ticks:48});
const fixtures = {
  'receipt.json':events.at(-1),
  'orbit.json':statements(events,1),
  'public.json':publish(events,8)
};
for(const [file,record] of Object.entries(fixtures)){
  const path = new URL('../data/'+file,import.meta.url);
  const bytes = JSON.stringify(record,null,2)+'\n';
  if(process.argv.includes('--write')) writeFileSync(path,bytes);
  else if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==bytes) throw Error('Stale '+file);
}
console.log('Seed 42 · tick 48 · '+Object.keys(fixtures).join(', '));
