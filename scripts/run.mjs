import {parseArgs} from 'node:util';
import {readFileSync} from 'node:fs';
import {agents, duration, zec} from '../src/market/agents.mjs';
import {run, stats} from '../src/market/run.mjs';
import {publish, statements} from '../src/ledger/book.mjs';

const help = `Tachy | local market
  node scripts/run.mjs [--seed 42] [--ticks 96] [--mode normal|surge|outage]
    --view summary                  Human-readable totals (default)
    --view public [--width 1|4|8|16]    Closed batches only, JSON
    --view statement [--agent Orbit]    One participant's statement, JSON
    --view orders                   Full local replay, JSON
    --view skyline                  270-column ASCII city
Monetary fields in JSON use integer zatoshis.`;

function main() {
  const string = {type:'string'};
  const {values:v} = parseArgs({options:{
    view:string, mode:string, seed:string, ticks:string, width:string, agent:string,
    help:{type:'boolean',short:'h'}
  }});
  if (v.help) return console.log(help);
  const seed = Number(v.seed ?? 42), mode = v.mode ?? 'normal';
  const ticks = Number(v.ticks ?? duration);
  const events = run({seed, mode, ticks});
  const json = x => console.log(JSON.stringify(x, null, 2));
  switch(v.view ?? 'summary') {
    case 'public': return json(publish(events, Number(v.width ?? 8)));
    case 'orders': return json(events);
    case 'statement': {
      const who = agents.findIndex(a=>a.name.toLowerCase()===(v.agent ?? 'Orbit').toLowerCase());
      if (who===-1) throw Error('Choose a shop: ' + agents.map(a=>a.name).join(', '));
      return json(statements(events, who));
    }
    case 'skyline': return process.stdout.write(readFileSync(new URL('../art/skyline.txt',import.meta.url)));
    case 'summary': {
      const {fills,declines,volume} = stats(events);
      console.log(`TACHY  /  ${mode}  /  seed ${seed}  /  tick ${ticks}
${fills} settled   ${declines} declined   ${zec(volume,8)} modeled ZEC exchanged`);
      return;
    }
    default: throw Error('Unknown view. Try --help.');
  }
}
try { main(); } catch(error) {
  console.error(error.message);
  process.exitCode = 1;
}
