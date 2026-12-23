// Two independent suppliers per service. Quotes and balances use integer zatoshis.
export const services = [
  {name:'Compute', unit:'GPU minute', plural:'GPU minutes', base:182000},
  {name:'Storage', unit:'GB of storage', plural:'GB of storage', base:72000},
  {name:'Data', unit:'price feed', plural:'price feeds', base:121000},
  {name:'Relay', unit:'relay hop', plural:'relay hops', base:55000}
];
export const agents = [
  {name:'Volt',   shop:'Volt Works',    kind:0, cost:97,  color:'#ffbf31', style:'cat'},
  {name:'Orbit',  shop:'Orbit Vault',   kind:1, cost:103, color:'#e7d5b5', style:'dish'},
  {name:'Cipher', shop:'Cipher Wire',   kind:2, cost:94,  color:'#f19c51', style:'mask'},
  {name:'Kite',   shop:'Kite Express',  kind:3, cost:107, color:'#f7cc63', style:'wing'},
  {name:'Axon',   shop:'Axon Core',     kind:0, cost:104, color:'#cecabe', style:'robot'},
  {name:'Mica',   shop:'Mica Archive',  kind:1, cost:96,  color:'#ffb13a', style:'ghost'},
  {name:'Flux',   shop:'Flux Index',    kind:2, cost:109, color:'#f6df98', style:'star'},
  {name:'Echo',   shop:'Echo Transit',  kind:3, cost:91,  color:'#dad6c9', style:'radio'}
];
export const modes = {
  normal: {label:'Steady market', text:'All eight shops trade at regular capacity.'},
  surge: {label:'Compute rush', text:'At ticks 33–64, each eligible buyer has a 2 in 3 chance of switching to compute before its usual draw.'},
  outage: {label:'Relay outage', text:'From ticks 33 to 64, Echo stops selling relay hops. Kite stays open.'}
};
export const duration = 96;
export const initial = 25000000;
export const unitCount = (kind,n)=>n+' '+(n===1?services[kind].unit:services[kind].plural);
export const zec=(z,d=5)=>(z/100000000).toFixed(d);

// A named draw keeps two scenarios on the same random schedule even if one
// policy rejects an order. This PRNG is used for replay, never for secrecy.
export function draw(seed,...keys){
  let x=seed|0;
  for(const k of keys) x=Math.imul(x^k,0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
}
