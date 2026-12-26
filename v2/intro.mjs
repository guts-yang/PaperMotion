// Shared 4.2 s sequence. The paper and keywords are episode data, never baked into the animation.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {once} from 'node:events'
import {fit} from './paper-fit.mjs'
const [root,ff]=process.argv.slice(2)
const pad=ff==='cover'?180:0
const {title,displayTitle=title,titleBox=[108,98,396,45],topic,keywords,year,frames}=pad?{}:JSON.parse(readFileSync(root+'/intro.json'))
const page=pad?null:await loadImage(root+'/p1.png')
const cv=createCanvas(1920,1080+2*pad),c=cv.getContext('2d'),bg=createCanvas(1920,cv.height),b=bg.getContext('2d')
b.translate(0,pad)
let seed=1771
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const tau=Math.PI*2,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*cl(x))
function glow(ctx,x,y,a,rgb){
 const g=ctx.createRadialGradient(x,y,0,x,y,a)
 g.addColorStop(0,'rgba('+rgb+',.92)');g.addColorStop(.19,'rgba('+rgb+',.29)');g.addColorStop(1,'rgba('+rgb+',0)')
 ctx.fillStyle=g;ctx.fillRect(x-a,y-a,a*2,a*2)
}
const sky=b.createLinearGradient(0,0,1780,1080)
sky.addColorStop(0,'#050e23');sky.addColorStop(.55,'#071225');sky.addColorStop(1,'#071c2c');b.fillStyle=sky;b.fillRect(0,-pad,1920,bg.height)
glow(b,1380,612,950,'15,88,121')
for(let k=0;k<3900;k++){let size=rand()**5*2+.6;b.fillStyle='rgba(203,230,255,'+(rand()*.64+.08)+')';b.fillRect(rand()*1920,rand()*1080,size,size)}
function wave(x,z){return 880+Math.sin(x*.00245-1.55)*148+z*(76+64*Math.sin(x*.003+.45))-.000235*(x-850)**2}
for(let k=0;k<970;k++){
 let z=(rand()+rand()-1)*1.85
 b.strokeStyle=k%6===0?'rgba(248,199,110,.13)':'rgba(126,218,255,.072)'
 b.lineWidth=rand()*.8+.25;b.beginPath()
 for(let x=-20;x<1960;x+=10)b.lineTo(x,wave(x,z)+Math.sin(x*.004+k)*11)
 b.stroke()
}
for(let k=0;k<26000;k++){
 let x=rand()*1920,y=wave(x,(rand()+rand()-1)*2.2)+rand()*60
 b.fillStyle='rgba(224,242,255,'+rand()*.63+')';b.fillRect(x,y,rand()*2+1,1.5)
}
const spark=Array.from({length:300},()=>[rand()*2100,rand()*2-1,rand()*3+1,rand()*6])
function type(s,x,y,size,max,color,font='Microsoft YaHei'){
 c.font='bold '+size+'px "'+font+'"'
 const ratio=Math.min(1,max/c.measureText(s).width)
 c.font='bold '+size*ratio+'px "'+font+'"'
 c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)
}
function render(f){
 const t=f/60,E=(a,n)=>ease((f-a)/n),k=1+.03*t/4.2
 c.drawImage(bg,960-960*k,540-540*k,1920*k,1080*k)
 for(const [s,z,r,p] of spark){
  const x=(s+72*t*r)%2100-65,y=wave(x,z)+Math.sin(t*2+p)*16
  c.fillStyle='rgba(248,232,184,'+(.5+.46*Math.cos(p+3*t))+')';c.fillRect(x,y,r*2.4,r*.55)
 }
 const q=E(0,60),x=116+980*q
 glow(c,x,232,104,'255,181,70')
 c.fillStyle='#fbd18b';c.fillRect(116,231,980*q,2)
 c.globalAlpha=E(0,18)
 type('机 器 遗 忘      /      '+year,118,169,34,910,'#ffe0a3')
 type('M A C H I N E    U N L E A R N I N G',118,278,20,850,'#a1bcd3','Arial')
 c.save();c.beginPath();c.rect(87,295,1056*E(6,46),193);c.clip()
 type(displayTitle,107,400+30*(1-q),title.length>8?124:180,1000,'#fffaf3','Georgia');c.restore()
 c.globalAlpha=E(28,26);type(topic,115,564+29*(1-E(28,32)),81,978,'#fff4db')
 let lx=122
 for(let n=0;n<keywords.length;n++){
  let a=E(53+18*n,20)
  c.globalAlpha=a;glow(c,lx,720,32,'255,193,95');c.fillStyle='#fff2bc';c.beginPath();c.arc(lx,720,5,0,tau);c.fill()
  type(keywords[n],lx+25,721+13*(1-a),33,250,'#e4effb');lx+=307
 }
 c.globalAlpha=1
 const e=1-(1-cl((f-30)/74))**4
 c.save();c.translate(1502+680*(1-e)-t*8,521+55*(1-e)+7*Math.sin(t*1.7));c.rotate(.15*(1-e)-.049+.011*Math.sin(t))
 c.globalAlpha=e
 c.shadowColor='#000a';c.shadowBlur=46;c.shadowOffsetY=24
 fit(c,page,-306,-396,612,792)
 const [bx,by,bw,bh]=titleBox
 c.shadowColor='transparent';c.fillStyle='rgba(255,202,56,.29)';c.fillRect(bx-306,by-396,bw*E(98,39),bh)
 c.restore()
 for(let n=0;n<3;n++){
  const u=((t*.44+n/3)%1),px=u*1960
  glow(c,px,wave(px,n*.52-.5),38,'255,203,100')
 }
 if(f>frames-15){c.fillStyle='rgba(255,251,240,'+E(frames-15,15)+')';c.fillRect(0,0,1920,1080)}
}
if(pad){
 // Continue the same wave and stars beyond the original frame. Never redraw the title or paper.
 const still=await loadImage(root+'/cover-16x9.png')
 if(still.width!==1920||still.height!==1080)throw Error('Expected a 1920x1080 opening')
 for(let n=0;n<1300;n++){
  const size=rand()**5*2+.6
  b.fillStyle='rgba(203,230,255,'+(rand()*.64+.08)+')'
  b.fillRect(rand()*1920,(n%2?1080:-pad)+rand()*pad,size,size)
 }
 const zoom=1+.03*3/4.2
 c.drawImage(bg,960*(1-zoom),cv.height*(1-zoom)/2,1920*zoom,cv.height*zoom)
 c.drawImage(still,0,pad)
 writeFileSync(root+'/cover-4x3.png',cv.toBuffer('image/png'),{flag:'wx'})
}else if(ff==='cover-still'){
 render(180)
 writeFileSync(root+'/cover-16x9.png',cv.toBuffer('image/png'),{flag:'wx'})
}else if(ff==='still'){
 for(let f of [15,70,164]){render(f);writeFileSync(root+'/intro-'+f+'.png',cv.toBuffer('image/png'))}
}else{
 const out=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vcodec','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',root+'/intro.part.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'close')
 for(let f=0;f<frames;f++){render(f);if(!out.stdin.write(Buffer.from(cv.data())))await once(out.stdin,'drain')}
 out.stdin.end();if((await done)[0])throw Error('Intro failed')
 renameSync(root+'/intro.part.mp4',root+'/intro.mp4')
}
