import {draw} from '../market/agents.mjs';
// Characters, not textures: the same plate powers the canvas and ASCII export.
// x/y are text cells. A character is about half as wide as it is high.
export function city(){
  const W=270,H=36;
  const cells=Array.from({length:H},()=>Array.from({length:W},()=>[' ',0]));
  const put=(x,y,c,n=1)=>{if(cells[y]?.[x])cells[y][x]=[c,n]};
  const line=(x,y,s,n)=>Array.from(s).forEach((c,i)=>put(x+i,y,c,n));
  const rand=(x,y,k=0)=>draw(183,x+100,y+100,k+100);
  const span=(x,y,w,c,n)=>line(x,y,c.repeat(w),n);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let r=rand(x,y,1);
    if(r<.061)put(x,y,r<.006?'+':r<.014?'*':'.',r<.005?5:1+Math.floor(rand(x,y,11)*3));
    if(y>11&&rand(x,y,92)<(y-10)/40)put(x,y,'.',1);
  }
  // An amber disc, craters, a few high clouds.
  for(let y=0;y<27;y++)for(let x=115;x<170;x++){
    const u=(x-141)/1.9,v=y-13;
    const d=Math.hypot(u,v);
    if(d>11.1)continue;
    const dent=Math.hypot(u+5,v+2)<2.6||Math.hypot(u-3,v-6)<1.9||Math.hypot(u-6,v-3)<1.5;
    const shade=rand(x,y,2);
    const c=d>10.55?'o':dent&&shade<.6?'%':shade<.3?'#':shade<.7?'@':'8';
    put(x,y,c,dent?4:(v>4&&shade<.5)?5:6);
  }
  for(const [x,y,w] of [[85,8,47],[114,9,24],[151,10,37],[98,13,66],[118,15,51],[144,16,39],[62,5,24],[10,10,58],[215,6,36]]){
    for(let i=0;i<w;i++)if(rand(x+i,y,52)>.16)put(x+i,y,i%3?'_':'-',rand(x+i,y,99)>.55?3:2);
  }
  // Sparse distant skyline, then two rows of office towers.
  function tower(x,base,w,h,depth,key){
    const y=base-h;
    for(let l=y;l<=base;l++)for(let j=0;j<w;j++)put(x+j,l,' ',0);
    const light=depth===1?2:depth===2?3:4;
    span(x,y,w,'_',light);
    const face=Math.ceil(w*.72);
    for(let yy=y+1;yy<=base;yy++){
      for(let j=0;j<w;j++){
        const r=rand(x+j,yy,key);
        if(j===0||j===face||j===w-1)put(x+j,yy,'|',j===0?light:light-1);
        else if((yy-y)%5===0&&w>9)put(x+j,yy,'=',j<face?light-1:1);
        else if(j>face)put(x+j,yy,r>.5?':':'.',r>.89?light:1);
        else if(j%3&&r>.29){
          const lit=r>.8||((j+key)%8===0&&r>.42);
          put(x+j,yy,lit?(key%2?'#':'='):(r>.6?':':'.'),lit?light+(depth===3?1:0):Math.max(1,light-2));
        }
      }
    }
    if(w>7){
      span(x+2,y-1,Math.floor(w/2),'_',light-1);
      put(x+2,y,'|',light);put(x+Math.floor(w/2)+1,y,'|',light);
    }
    if(key%3===0){const tip=x+Math.floor(w/2);
      for(let i=1;i<4;i++)put(tip,y-i,'|',light);
      put(tip,y-4,'+',light+1);
    }
  }
  for(let i=0;i<57;i++)tower(i*5-4,33,5+Math.floor(rand(i,5)*6),8+Math.floor(rand(i,8)*10),1,i);
  for(let i=0;i<29;i++)tower(i*10-5,34,8+Math.floor(rand(i,10)*8),6+Math.floor(rand(i,18)*10),2,i+3);
  // Transmitters and a stepped central station.
  for(const [x,w,h] of [[-5,18,24],[18,10,20],[39,17,19],[58,8,24],[68,13,28],[82,9,23],[95,16,15],[115,8,12],[135,10,14],[157,13,20],[176,12,22],[190,14,28],[206,9,20],[219,14,18],[241,9,22],[253,17,25]]){
    tower(x,34,w,h,3,x<0?5:x+4);
  }
  for(const x of [72,196]){
    line(x-1,5,'/|\\',5);line(x-1,4,'-+-',5);line(x,3,'|',5);line(x,2,'*',6);
    line(x-2,6,'/===\\',4);
  }
  // Train deck and lights. Keep a legible gap below the running line.
  for(let x=0;x<W;x++){
    put(x,29,x%6?'_':'+',3);
    put(x,30,x%6?'-':'|',3);
    put(x,31,'=',4);
    if(x%8===0)for(let y=32;y<36;y++)line(x,y,'||',3);
    if(x%7===0)put(x,28,'i',5);
    put(x,35,'_',1);
  }
  for(const x of [6,139,220])for(let n=0;n<3;n++) {
    line(x+10*n,29,'_________',6);line(x+10*n,30,'|[]_[]_[]|',5);
  }
  return cells;
}

export function paint(canvas, highlight=-1){
  if(!canvas)return;
  const cells=city();
  const colors=['#101214','#353839','#655735','#8a703a','#b48b39','#f8b82d','#ffe195'];
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font='bold 15px monospace';
  ctx.textBaseline='top';
  const peaks=[.14,.36,.64,.86];
  cells.forEach((row,y)=>row.forEach(([c,n],x)=>{
    if(!n)return;
    const emphasis=highlight!==-1&&Math.abs(peaks[highlight]*270-x)<20&&y>16;
    ctx.fillStyle=colors[emphasis?Math.min(n+1,6):n];
    ctx.fillText(c,x*9,y*17);
  }));
}
