import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/exact/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [1,2,3]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')

}
const ink='#091d49',jade='#2262ae',sea='#193863',pale='#d6efff',gold='#ffc14b',red='#d84658',blue='#087c89',white='#ffffff',paper='#f2f8fc',muted='#526480'

const titles=['没读过信，怎么也知道地址？','图三里的两条曲线从哪儿来？','先建立参照：拿掉来信，从头训练','另一条路：更新原模型','精确与近似，究竟差在哪儿？','撤回信件，等于删除地址吗？']
const refs=['读书会   /   虚构案例','公开稿   /   图 3 · p.6','公开稿   /   式 1 · p.6','公开稿   /   式 2 · p.6','公开稿   /   图 3 · p.6','公开稿   /   图 3 · p.6']
let f,j
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>.5-.5*Math.cos(Math.PI*clamp(x))
const at=(a,d=24)=>smooth((f-a)/d),cue=k=>r.subs[k][0],go=(k,d=24)=>at(cue(k),d)
function word(s,n=0){let z=r.words.filter(([w])=>w===s)[n];if(!z)throw Error(s);return z[1]}
function box(x,y,w,h,col,rad=22){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill()}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,X,Y,color=ink,w=4){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function tx(s,x,y,z=40,col=ink,max=1600,align='center',font='Microsoft YaHei',weight='bold'){
 c.font=weight+' '+z+'px "'+font+'"';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
}
const num=(s,x,y,z,col=ink,max=1600)=>tx(s,x,y,z,col,max,'center','Arial')
function group(a,fn,dy=0){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(0,dy);fn();c.restore()}
function badge(s,x,y,w,col=sea,fg=white,z=29){box(x-w/2,y-30,w,60,col,30);tx(s,x,y,z,fg,w-24)}
function arrow(x,y,X,Y,a=1,col=jade,w=6){
 if(a<=0)return
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));let l=Math.hypot(Y-y,X-x)*a
 line(0,0,l,0,col,w);line(l-14,-11,l,0,col,w);line(l-14,11,l,0,col,w);c.restore()
}
function base(){
 box(0,0,1920,1080,paper,0);box(0,0,1920,9,'#d3ddd6',0)
 box(0,0,1920*(r.start+f+1)/(rows.at(-1).start+rows.at(-1).n),9,jade,0)
 tx('Machine Unlearning',76,64,34,jade,560,'left','Georgia')
 tx('Xu et al.   /   ACM CSUR 2023',1840,64,28,muted,660,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}


function stripe(s){
 box(80,784,1760,86,ink,23)
 tx(s,960,826,39,white,1640)
}
function tile(x,y,w,h,title,main,sub,hot){
 box(x,y,w,h,hot?sea:white,30)
 badge(title,x+w/2,y+58,Math.min(w-60,300),hot?gold:pale,ink)
 tx(main,x+w/2,y+h*.54,49,hot?white:ink,w-60)
 tx(sub,x+w/2,y+h*.80,32,hot?pale:muted,w-58)
}
function example(){
 const show=j>=2
 for(let k=0;k<2;k++){
  const x=100+k*880, cx=x+420
  const a=at(7+k*13,30)
  group(.5+.5*a,()=>{
   box(x,230,840,500,white,36)
   badge(show?(k?'公开海报':'私人来信'):(k?'助手乙':'助手甲'),cx,295,300,k?jade:sea)
   if(!show){
    box(cx-91,365,182,118,pale,36)
    for(let t of [-1,1])circle(cx+t*43,413,12,ink)
    line(cx-31,453,cx+31,453,ink,6)
   }else if(!k){
    box(cx-111,360,222,133,pale,12)
    for(let t of [-1,1])line(cx+t*105,367,cx,440,jade,6)
   }else{
    box(cx-103,358,206,136,pale,8)
    box(cx-72,393,144,87,white,6)
    for(let t=0;t<7;t++)box(cx-84+t*24,370,24,43,t%2?gold:jade,6)
    box(cx-23,426,46,54,sea,3)
   }
   tx('青禾路 18 号',cx,565,56,ink)
   tx(show?(k?'保留 · 公开书店地址':j>=3?'撤回 · 仅此一封信':'读者家中的地址'):(k&&j===1?'训练时没读过这封信':'续写结果'),cx,660,36,k?jade:muted)
   if(!k&&j>=3)line(cx-179,565,cx-179+358*go(3),565,red,9)
  },22*(1-a))
 }
 stripe(['同一道续写题，答案完全相同','没见过这封信，也能猜对？','一个地址，两条信息来源','撤回一封信，公开海报仍在训练集里','怎样单独衡量这封信的影响？'][j])
}
function mark(x,y,w,h){
 c.strokeStyle='#dc5b38';c.lineWidth=5
 c.beginPath();c.roundRect(x,y,w,h,12);c.stroke()
}
function figure(){
 box(74,220,1126,532,white,28)
 const m=fit(c,imgs[3],96,239,1080,495)
 function highlight(x,y,w,h){mark(m.left+x*m.dw/640,m.top+y*m.dh/295,w*m.dw/640,h*m.dh/295)}
 const k=i===4?(j<2?0:j===2?1:2):-1
 if(i===1&&j===1)highlight(421,6,212,256)
 if(i===1&&j===2) {
  if(f<cue(2)+.70*(cue(3)-cue(2)))highlight(176,20,226,154)
  else highlight(176,175,226,80)
 }
 if(i===1&&j===3)highlight(176,20,226,235)
 if(i===5&&j===0)highlight(176,[19,96,175][Math.min(2,Math.floor(f*3/cue(1)))],228,80)
 if(k>=0)highlight(176,[19,96,175][k],228,80)
 const items=i===1?[['输入','半句话'],['参数','模型权重'],['输出','续写结果']]:[['精确遗忘','权重分布相同'],['强近似遗忘','权重分布接近'],['弱近似遗忘','最终激活分布接近']]
 items.forEach(([s,t],n)=>{
  const y=225+180*n,hot=k===n||i===1&&j===1&&Math.min(2,Math.floor(3*(f-cue(1))/(cue(2)-cue(1))))===n
  box(1235,y,610,158,hot?sea:white,24)
  tx(s,1540,y+48,32,hot?gold:jade)
  tx(t,1540,y+106,40,hot?white:ink)
 })
 stripe((i===1?['图 3  ·  三行曲线对应三种遗忘目标','输入 → 模型参数 → 输出','上两排看权重，最下面一排看最终激活','实线和虚线分别来自重训与遗忘']:i===4?['公式（2）  ·  分布差异为零','分布相同，不要求每次训练的结果都相同','允许一定偏差，比较对象仍是权重','比较对象换成最后一层的激活值','例如，预测下一个词时给各个候选词打的分','首选词相同，其他候选词的得分仍可能不同']:['比较什么？允许差多少？','一次答对地址，无法判断是否成功遗忘','如果目标变成删除地址，还要核查其他来源'])[j])
}
function formula(){
 const one=i===2
 box(80,225,1760,218,white,26)
 const m=fit(c,imgs[one?1:2],130,266,1660,132)
 let [l,h]=one?[[.53,.66],[.66,.92],[.34,.49],[.03,.20]][j]:[[.205,.35],[.127,.53],[.08,.54],[.56,.87],[.075,.88]][j]
 const rel=(f-cue(j))/((r.subs[j+1]?.[0]??r.n)-cue(j))
 if(one&&j===1&&rel>.48)[l,h]=[.657,.735]
 if(one&&j===2&&rel>.55)[l,h]=[.03,.20]
 if(!one&&j===4&&rel>.66)[l,h]=[.01,.89]
 mark(m.left+l*m.dw,m.top+5,(h-l)*m.dw,m.dh-10)
 const items=one?[['全部材料','训练集','信件 ＋ 海报'],['撤回材料','遗忘集','仅移除信件'],['从头训练','重训权重','仍能从海报学到地址']]:[['起点','原模型','使用全部训练材料'],['更新','遗忘算法','处理指定的信件'],['参照','重训模型','只用剩余材料训练']]
 if(one||j<2){
  items.forEach(([a,b,d],n)=>{
   tile(80+n*616,486,528,245,a,b,d,n===Math.min(2,j))
   if(!one&&n===1)tx('对比',1268,610,28,muted,72)
   else if(n<2)arrow(621+n*616,611,679+n*616,611,at(7+n*9))
  })
 }else{
  for(let k=0;k<2;k++){
   const x=94+k*875
   box(x,478,840,268,white,24)
   tx(k?'重训路径':'遗忘路径',x+420,522,34,ink)
   line(x+70,690,x+760,690,muted,3)
   c.beginPath()
   const a=at(cue(2),170)
   for(let u=0;u<=Math.floor(660*a);u++){
    const v=Math.exp(-((u-330)**2)/29400)
    c.lineTo(x+85+u,686-122*v)
   }
   c.strokeStyle=k?jade:blue;c.lineWidth=6;c.stroke()
   for(let t=0;t<17;t++){
    const u=330+Math.sin(7*t+k)*Math.sqrt(t+1)*59
    if(u<660*a)circle(x+85+u,705,6,k?jade:blue)
   }
  }
 }
 stripe((one?['公式（1）  ·  从完整训练集出发','反斜杠表示集合差，留下海报','训练算法作用在剩余材料上，得到重训模型','重训模型也可能知道门牌号']:['公式（2）  ·  先用全部材料训练','更新后的模型与重训模型作比较','同一批材料，随机起点可以不同','每一个点代表一次训练结果，曲线仅作示意','P 表示权重分布，K 衡量分布差异'])[j])
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[example,figure,formula,formula,figure,figure][i](),10*(1-at(0,18)))
 box(66,898,1788,156,ink,24)
 tx(r.subs[j][1],960,939,42,'#ffda77',1712)
 num(r.subs[j][2],960,1009,35,white,1712)
 box(103,1045,1712*(f+1)/r.n,5,gold,2);circle(103+1712*(f+1)/r.n,1047,7,gold)
}
if(ff==='still'||ff==='draft'){
 const thumb=createCanvas(640,360),q=thumb.getContext('2d')
 for(let k=0;k<r.subs.length;k++){
 const end=r.subs[k+1]?.[0]??r.n
 draw(Math.floor(cue(k)*.15+end*.85));q.drawImage(cv,0,0,640,360)
 writeFileSync(root+'work/view-'+i+'-'+k+'.png',thumb.toBuffer('image/png'))
 }
}else{
 const out=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vcodec','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',root+i+'.part.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'close')
 for(let n=0;n<r.n;n++){
  draw(n)
  if(!out.stdin.write(Buffer.from(cv.data())))await once(out.stdin,'drain')
 }
 out.stdin.end();if((await done)[0])throw Error('encode')
 renameSync(root+i+'.part.mp4',root+i+'.mp4')
}


