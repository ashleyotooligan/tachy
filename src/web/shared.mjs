export const glyph={
  market:'<path d="M3 19V9m6 10V4m6 15v-7m6 7V7"/>',
  book:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 3v18m4-13h4m-4 4h4"/>',
  agents:'<rect x="4" y="6" width="16" height="13" rx="3"/><path d="M12 3v3M2 11v4m20-4v4M9 11v3m6-3v3"/>',
  lab:'<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  start:'<path fill="currentColor" d="M6 4v16l13-8z"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  next:'<path d="M5 5v14l10-7ZM19 5v14"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  compute:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  storage:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
  data:'<path d="M2 12h5l4-9 4 18 3-9h4"/>',
  relay:'<path d="M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/><circle cx="12" cy="12" r="1.5"/>',
  download:'<path d="M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  menu:'<path d="m6 9 6 6 6-6"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5q-9 9.5 0 19 9-9.5 0-19"/>',
  ticket:'<path d="M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 9h6m-6 5h4"/>',
  filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
export const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name]}</svg>`;
export const pad=(n,w=3)=>String(n).padStart(w,'0');
export const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function avatar(id){
  const a=agents[id];
  return `<pre class="face" aria-hidden="true" style="color:${a.color}">${esc(faces[a.style].join('\n'))}</pre>`;
}
export function lineChart(values, w=310,h=74){
  const hi=Math.max(...values),lo=Math.min(...values);
  const pts=values.map((v,i)=>[Math.round(i/Math.max(1,values.length-1)*(w-4))+2,h-5-(hi===lo ? 0.5 : (v-lo)/(hi-lo))*(h-10)]);
  const d=pts.map(([x,y])=>x+','+y.toFixed(1)).join(' ');
  return `<svg aria-hidden="true" class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <path d="M0 5H${w} M0 ${h/2}H${w} M0 ${h-5}H${w}" stroke="#373733" stroke-dasharray="3 4"/>
    <polygon points="2,${h} ${d} ${pts.at(-1)[0]},${h}" fill="#f4b728" opacity=".09"/>
    <polyline stroke="#f4b728" stroke-linejoin="round" fill="none" stroke-width="2" points="${d}"/>
    <circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="3" fill="#ffcc5d"/></svg>`;
}
