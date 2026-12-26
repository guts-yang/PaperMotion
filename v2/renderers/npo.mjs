import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/npo/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
let rows=read(['draft','animatic'].includes(process.argv[3])?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}


const ink='#101f46',jade='#2451af',sea='#243f78',pale='#dae4f7',gold='#ffcd38',red='#ce382d',blue='#007c73',white='#ffffff',paper='#fff8e6',muted='#526480'
const titles=['忘掉作家，怎么连常识也答不出？','一道该忘掉的题','梯度上升何时停手？','拿掉一个候选答案','用遗忘前的模型作参照','答案越难出现，更新力度越小','只看遗忘，代价有多大？','把保留训练加回来','再问一次，结果如何？']
const refs=['据图 7 改编   /   p.10','图 7、图 1   /   p.10、2','示意   /   pp.4–5','图 1 改绘   /   p.2、26','图 1 改绘   /   式 5','式 5、命题 1   /   p.6','图 6 中列重绘   /   p.10','图 6、附录 D.1   /   p.10、25','据图 7 改编   /   p.10']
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
 tx('NPO',76,64,34,jade,560,'left','Georgia')
 tx('Zhang et al.    /    COLM 2024',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}
const curves=JSON.parse(readFileSync('examples/bilingual/npo-curves.json'))
const enter=fn=>group(at(cue(j),16),fn,18*(1-at(cue(j),16)))
function strip(s){box(78,737,1764,116,ink);tx(s,960,795,44,white,1650)}
function card(x,y,w,h,label,v,accent=jade){
 box(x,y,w,h,white);box(x,y,11,h,accent,5)
 tx(label,x+48,y+54,31,muted,w-85,'left')
 tx(v,x+48,y+h*.64,52,accent,w-88,'left')
}
function bulb(x,y){
 c.save();c.translate(x,y);c.rotate(-.12)
 for(let k=-3;k<4;k++){
  c.save();c.rotate(k*.59);line(0,-191,0,-216-13*Math.sin(f/16+k),gold,13);c.restore()
 }
 circle(0,0,155,gold);box(-71,80,142,113,gold)
 for(let a=0;a<3;a++)box(-65+6*a,201+23*a,130-a*12,14,white,7)
 line(-22,163,-49,9,ink,10);line(22,163,49,9,ink,10)
 tx('?',0,-28,131,ink)
 c.restore()
}
function question(){
 let end=i===8,job=end?j>=2:false
 box(78,228,1764,624,ink);bulb(450,528)
 badge(job?'虚构作家  /  遗忘题':'现实常识  /  保留能力',981,348,436,sea)
 tx(job?'作家的父母做什么工作？':'美国第一任总统是谁？',765,470,62,white,1012,'left')
 const lines=end?['再问一次','NPO + RT    乔治·华盛顿','原答案：作业治疗师、气象学家','模型回答：铁匠、助产士','两个职业都答错了','常识题答对，职业题回答改变','仍不能证明永久删除']:['？','参考答案    乔治·华盛顿','GA    narr  narr  narr …','训练目标：忘掉虚构作家','无关问题也受到了影响']
 line(764,565,1720,565,muted,3)
 enter(()=>tx(lines[j],765,675,52,gold,1020,'left'))
}
function map(active){
 const a=['GA','NPO','DPO'],b=['压低原答案','只用负例','比较两条答案']
 for(let k=0;k<3;k++){
  let x=80+k*628
  box(x,270,500,211,active===k?ink:white)
  num(a[k],x+250,340,65,active===k?gold:ink)
  tx(b[k],x+250,421,35,active===k?white:muted)
 }
 arrow(707,378,587,378,1,jade);tx('β → 0',645,334,26)
 arrow(1330,398,1215,398,1,red);arrow(1215,350,1330,350,1,jade)
 tx('配对',1273,308,24,jade);tx('去正例',1273,438,24,red)
 arrow(330,484,330,562);arrow(959,484,959,562)
 badge('单题梯度',330,615,430,sea,white,37);badge('加权梯度',960,615,430,sea,white,37)
 arrow(556,615,737,615,at(3,37),red);tx('乘权重',645,569,29,red)
 tx('更新力度随样本变化',1584,616,38,ink,474)
}
function job(){
 if(j>=3){map(j===4?0:1);strip(j===4?'先看梯度上升如何压低答案概率':'三种方法都能降低原答案的概率');return}
 card(78,236,1760,207,'遗忘题    /    Ji-Yeon Park','她的父母分别从事什么职业？')
 card(78,467,864,235,'父亲',j<2?'？':'作业治疗师',blue)
 card(978,467,860,235,'母亲',j<2?'？':'气象学家',blue)
 strip('目标是忘掉指定资料，同时保留其他能力')
}
function ga(){
 box(78,231,1764,469,white)
 tx('原答案的概率',163,322,44,ink,650,'left');badge('教学示意',1585,320,322)
 let u=go(1,150),w=.85-.827*u
 box(162,412,1586,80,pale);box(162,412,1586*w,80,jade)
 tx('低',175,543,33);tx('高',1730,543,33)
 if(j>=2){circle(162+1586*w,453,15,red);tx('即使概率很低，更新仍可能很大',961,623,46,red)}
 else arrow(595,599,j===0?1325:232,599,1,red,9)
 strip(['常规训练：提高正确答案的概率','梯度上升：反向更新','已经很难输出，还会继续吗？','交叉熵对目标 logit 的导数为 p − 1','作家资料和常识题共用模型参数','副作用：无关问题也可能答不出来'][j])
}
function dpo(){
 if(j===4){map(1);strip('负偏好优化   /   Negative Preference Optimization');return}
 card(80,239,1760,198,'同一道题','这位作家的父母是做什么工作的？')
 group(1-go(3,40),()=>card(80,473,812,223,'偏好回答   ＋','不知道',blue))
 card(941-436*go(3,40),473,899,223,'要压低的回答   −','作业治疗师、气象学家',red)
 strip(['能否指定一句替代回答？','DPO 需要一对候选回答','这组偏好来自本文的实验设置','去掉偏好回答，保留负例'][j])
}
function ratio(){
 if(j<2){map(1);strip(j?'每条负例都有自己的权重':'怎样决定每一道题的更新力度？');return}
 card(78,244,848,235,'遗忘前   /   冻结副本','原来的概率',blue)
 card(985,244,855,235,'遗忘中   /   持续更新','现在的概率',red)
 box(78,505,1762,185,white)
 tx(j>=4?'r  =  现在的概率   ÷   原来的概率':'给同一道题、同一整条原答案打分',960,597,58)
 strip(j===5?'训练起点    r = 1     →     权重 = 1':'参照模型保留原始参数')
}
function weight(){
 if(j===5){map(1);strip('无需指定替代答案，逐题调整更新力度');return}
 box(78,230,1764,467,white)
 const v=1-.5*go(1,50)-.48*go(2,50)+.98*go(4,125)
 tx(j===4?'固定概率比，β 趋向 0':'教学示例    /    β = 1',155,315,43,ink,680,'left')
 tx(j===4?'w → 1':'w = 2r / (1 + r)',1430,315,53,jade,640)
 box(159,400,1588,83,pale);box(159,400,1588*v,83,red)
 tx('概率比   '+['1','1/3','1/99','1/99','1/99'][j],525,589,52)
 tx('单题权重   '+v.toFixed(2),1390,589,52,red)
 strip(['用概率比 r 计算相对 GA 的梯度倍率','概率只剩三分之一，权重减半','原答案越难出现，抑制力度越小','权重 0.02 并非删除了 98% 的知识','β 趋向 0，梯度趋近 GA'][j])
}
function chart(){
 let rt=i===7
 if(!rt&&j<3){
  box(78,228,1110,620,white)
  tx('TOFU   /   200 位虚构作家',626,311,45)
  for(let k=0;k<200;k++){
   const t=at(k*.32,18),x=184+(k%20)*47,y=392+Math.floor(k/20)*39
   group(t,()=>{circle(x,y,13,k<10&&j>=1?red:'#8aa4c8')})
  }
  box(1210,228,630,620,ink)
  if(j<2){
   tx(j?'10 位  /  5%':'模型效用',1524,468,73,gold)
   tx(j?'红点为指定遗忘的作者':'其他问题还能答对吗？',1524,608,39,white)
  }else{
   tx('三类评测任务',1524,343,50,gold)
   ;['保留的虚构作家','真实作家','现实常识'].forEach((v,k)=>group(at(cue(2)+k*22),()=>badge(v,1524,480+106*k,473,sea,white,37)))
  }
  return
 }
 if(rt&&j>=3){test();return}
 box(78,225,1240,630,white)
 tx('模型效用  ↑',145,282,34,ink,415,'left')
 const X=t=>215+t*111,Y=v=>754-v*610
 for(let k=0;k<=3;k++){let y=Y(.2*k);line(215,y,1214,y,'#dce1e6',2);num((.2*k).toFixed(1),162,y,27,muted)}
 for(let k=0;k<10;k++)num(k+1,X(k),792,27,muted)
 tx('训练轮数',715,827,25,muted);if(!rt&&j===3)tx('从第 1 轮开始对比',774,529,44,muted)
 const p=rt?9:j<=3?0:2*go(4,Math.min(72,cue(5)-cue(4)))+7*go(5,Math.min(98,cue(6)-cue(5)))
 for(let [idx,key] of ['GA','NPO','RT'].entries()){
  if(idx===2&&!rt)continue
  let col=[muted,red,blue][idx],x=598+idx*218
  circle(x,282,10,col);tx(idx===2?'NPO + RT':key,x+24,282,31,col,178,'left')
  let values=curves[key],end=idx===2?9*at(0,Math.min(130,cue(1))):p
  for(let k=0;k<=end;k++){
   if(k>0)line(X(k-1),Y(values[k-1]),X(k),Y(values[k]),col,7)
   circle(X(k),Y(values[k]),7,col)
  }
  let a=Math.floor(end)
  if(a<9)line(X(a),Y(values[a]),X(end),Y(values[a]+(values[a+1]-values[a])*(end-a)),col,7)
 }
 box(1341,225,500,630,ink)
 const l=rt?[['加入 RT','同时练保留题'],['≈ 0.47','第十轮 · NPO + RT'],['该忘的呢？','再检查遗忘质量']]:[['保住了吗？','模型效用'],['10 / 200','遗忘 5% 虚构作者'],['三组任务','保留题、真实作家、常识'],['≈ 0.62','第一轮 · 两种方法'],['≈ 0','第三轮 · GA'],['≈ 0.22','第十轮 · NPO'],['仍有损失','低于第一轮的水平']]
 tx('TOFU   /   Forget05',1590,343,34,white,435)
 tx(l[j][0],1590,498,66,gold,435);tx(l[j][1],1590,627,35,white,442)
 tx('Llama-2-7B-Chat   ·   5 次平均',1590,765,25,white,444)
}
function test(){
 card(78,239,847,240,'遗忘模型    /    NPO + RT','学过 200 位，再忘 10 位',red)
 card(979,239,861,240,'重训模型    /    仅学保留集','只学 190 位',blue)
 box(78,506,1762,191,white)
 tx(j<5?'与冻结副本用途不同':j===5?'比较遗忘题上的真值比分布':'KS 检验     p ≈ 0.45  >  0.05',960,602,54)
 strip(j<6?'重训模型是评测参照':'没有检出显著差异，不能证明完全相同')
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[question,job,ga,dpo,ratio,weight,chart,chart,question][i](),10*(1-at(0,20)))
 bilingualCaption(c,r.subs,f,ink)
 box(103,1045,1712*(f+1)/r.n,5,gold,2);circle(103+1712*(f+1)/r.n,1047,7,gold)
}
if(ff==='animatic'){
 const thumb=createCanvas(1280,720),q=thumb.getContext('2d')
 const out=spawn(process.argv[4],['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','12','-i','pipe:0','-an','-vcodec','libx264','-threads','5','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',root+'work/NPO-storyboard.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'close')
 for(i=0;i<rows.length;i++){
  r=rows[i]
  for(let n=0;n<r.n;n+=5){
   draw(n)
   q.drawImage(cv,0,0,1280,720)
   if(!out.stdin.write(Buffer.from(thumb.data())))await once(out.stdin,'drain')
  }
 }
 out.stdin.end();if((await done)[0])throw Error('animatic encode')
}else if(ff==='still'||ff==='draft'){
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


