import {readFileSync,writeFileSync} from 'node:fs';
import {city} from '../src/web/city.mjs';
import {Script} from 'node:vm';
const read=f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
const data=f=>readFileSync(f,'base64');
const modules=['market/agents','market/policy','ledger/book','market/run','web/city','web/portraits','web/shared','web/market','web/views','web/app'];
const js=modules.map(m=>read('src/'+m+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
const font=[['text','Inter',400],['bold','Inter',700],['mono','DM Mono',400],['display','Space Grotesk',700]].map(([f,n,w])=>
  `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff;base64,${data('assets/fonts/'+f+'.woff')})format("woff");font-display:swap}`).join('\n');
const licenses=['inter','dm-mono','space-grotesk'].map(f=>read('assets/fonts/'+f+'-OFL.txt')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
const mark='data:image/webp;base64,'+data('assets/mark.webp');
const payload=`'use strict';\nconst logo='${mark}';\n${js}`;
new Script(payload);
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tachy · Agent economy</title>
<meta name="description" content="Inspired by Zcash’s Project Tachyon. Explore a miniature service economy where eight agents negotiate and trade in modeled ZEC.">
<meta name="theme-color" content="#0d0f11">
<link rel="icon" type="image/webp" href="${mark}">
<style>${font}
${read('src/web/terminal.css')}</style>
</head>
<body>
<div id="app"><noscript>Enable JavaScript to run the local market, or read the sample data in the repository.</noscript></div>
<dialog aria-label="Inspector"></dialog>
<script>${payload}</script>
<template id="font-licenses"><pre>${licenses}</pre></template>
</body></html>
`;
const plate=city().map(r=>r.map(([ch])=>ch).join('').trimEnd()).join('\n')+'\n';
for(const [file,out] of [['index.html',html],['art/skyline.txt',plate]]){
  if(process.argv.includes('--check')){
    if(read(file)!==out)throw Error('Stale '+file+'. Run npm run build.');
    console.log('Checked',file);
  } else{ writeFileSync(file,out);console.log('Wrote',file,Buffer.byteLength(out)); }
}
