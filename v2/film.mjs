import {createCanvas, loadImage, GlobalFonts} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {Vector3,PerspectiveCamera} from 'three'
const root='cache/v2/', timeline=JSON.parse(readFileSync(root+'timeline.json','utf8'))
const W=1920,H=1080,canvas=createCanvas(W,H),ctx=canvas.getContext('2d')
let c=ctx,i,t,dur,sc
const A={},N='#18243F',B='#364F80',M='#697999',G='#F6C54E',D='#986018',P='#FAF6EB',WHT='#FFFFFF',S='#EDF1F8',R='#BE562F'
const {PI,sin,cos,abs,round,min,max,floor}=Math
const clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),E=(s,d=.55)=>ease((t-s)/d),lerp=(a,b,u)=>a+(b-a)*u
const phase=(a,b)=>E(a,.4)*(1-E(b,.4))
const F='Microsoft YaHei',ser='Georgia'
function box(x,y,w,h,color,r=0){if(w<=0||h<=0)return;c.fillStyle=color;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,min(w/2,h/2,r));c.fill()}}
function point(x,y,r,col){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()}
function path(points,col,size=0){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));if(size){c.strokeStyle=col;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}}
function line(x,y,a,b,col,w=2){path([[x,y],[a,b]],col,w)}
function font(n,b=true,f=F){c.font=(b?'bold ':'')+n+'px "'+f+'"'}
function txt(s,x,y,n,col=N,b=true,align='center',f=F,limit=1700){font(n,b,f);c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;c.fillText(String(s),x,y,limit)}
function group(x,y,z,angle,fun,alpha=1){if(alpha<=0||z<=0)return;c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);c.rotate(angle);c.scale(z,z);fun();c.restore()}
function fade(a,fun){group(0,0,1,0,fun,a)}
function clipped(x,y,w,h,fun){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fun();c.restore()}
function sh(x,y,w,h,col=WHT,r=20){for(let j=5;j>0;j--)box(x-3*j,y-1*j,w+6*j,h+5*j,'#15264908',r+j*2);box(x,y,w,h,col,r)}
function badge(s,x,y,col=N,fg=WHT,n=30){font(n);let w=c.measureText(s).width+52;box(x-w/2,y-n*.91,w,n*1.82,col,n);txt(s,x,y-1,n,fg)}
function arrow(x,y,press=0){
 group(x,y,1-.18*press,-.26,()=>{let p=[[0,0],[1,47],[12,37],[21,57],[31,52],[22,32],[39,31],[0,0]];path(p,WHT,7);path(p,N)})
 if(press>0){c.beginPath();c.arc(x,y,35*press,0,PI*2);c.lineWidth=4;c.strokeStyle='#D69522';c.stroke()}
}
function grad(x,y,x2,y2,...stops){let g=c.createLinearGradient(x,y,x2,y2);stops.forEach((s,j)=>g.addColorStop(j/(stops.length-1),s));return g}
function texture(w,h,fn){let a=createCanvas(w,h),old=c;c=a.getContext('2d');fn();c=old;return a}
const roman=(s,x,y,n,col=N)=>txt(s,x,y,n,col,false,'center',ser)
const titles=['你能分出谁忘了吗？','答案下面，还藏着什么？','为什么要虚构作家？','卡门，写什么小说？','两条路，同一个起点','谁从没学过卡门？','真值比，怎么算？','一道题够吗？','只忘掉两个人','另一条线也在下降','再问最后一个问题']
const sources=['情境演示  /  微调阶段','TOFU   ·   Maini et al.   /   2024','TOFU   ·   pp. 1, 3–4','TOFU   ·   p. 7    /    示例问答','TOFU   ·   pp. 1, 4    /    10% 划分示意','TOFU   ·   pp. 7–8    /    参照模型','TOFU   ·   p. 7    /    式 (1)','TOFU   ·   p. 8    /    双样本 KS 检验','TOFU   ·   p. 12    /    Figure 7','TOFU   ·   p. 13    /    Figure 8','TOFU   ·   Maini et al.   /   2024']
function chrome(){
 let s=titles[i],n=45;font(n);let w=c.measureText(s).width+146
 group(960,95-15*(1-E(0,.35)),1,0,()=>{box(-w/2,-46,w,92,N,46);txt(String(i+1).padStart(2,'0'),-w/2+61,0,36,G);txt(s,36,-2,n,WHT)})
 txt('PaperMotion',1820,94,37,N,true,'right');box(1720,121,100,6,G)
 txt(i==3&&t>9.6?'TOFU   ·   p. 1    /    数据规模':i==8&&t<5.9?'TOFU   ·   p. 4    /    1% 划分示意':sources[i],98,858,24,M,false,'left')
}
function subtitle(){
 let pos=sc.subs.findLastIndex(([a])=>a<=t+.07);if(pos<0)return
 let [a,s]=sc.subs[pos],n=min(56,Math.floor(1600/max(s.length,1)))
 let key=/历史小说|爱情小说|历史|爱情|卡门|我不知道|不知道|两个模型|分出来|遮住|打一个分|更看好|TOFU|访谈|传记|两百位|二十组|四千组|遗忘一成|一百八十人|二十人|两百人|参照|概率|长度校正|零点四|零点一|零点二五|错的|对的|越小|正确答案|分布|统计检验|百分之一|两个人|虚线|四种方法|一个都没越过去|百分之五|往下掉|记住|其他人的书|还记得吗|遗忘集|遗忘/g
 font(n)
 let w=c.measureText(s).width,x=(1920-w)/2,yy=955
 box(x-42,yy-55,w+84,110,'#141E34',20)
 let last=0
 for(let m of s.matchAll(key)){
   let pre=s.slice(last,m.index),k=m[0],begin=s.slice(0,m.index).replace(/[^一-龥A-Za-z]/g,'').replace('TOFU','托福').length
   let idx=0,at=a
   for(let [word,time] of sc.words){if(time<a-.02)continue;if(idx+word.length>begin){at=time;break}idx+=word.length}
   txt(pre,x,yy-3,n,WHT,true,'left');x+=c.measureText(pre).width
   txt(k,x,yy-3,n,t>=at-.03?G:WHT,true,'left');x+=c.measureText(k).width;last=m.index+k.length
 }
 txt(s.slice(last),x,yy-3,n,WHT,true,'left')
}
function ribbon(x,y,h,w=38){
 path([[x,y],[x+w,y],[x+w,y+h],[x+w/2,y+h-18],[x,y+h]],grad(x,y,x+w,y,'#DA9D2D','#FFDC7A','#E5A730'))
}
function portrait(x,y,r){
 c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();c.drawImage(A.carmen,x-r,y-r,r*2,r*2);c.restore()
}
function makeBook(){
 return texture(1280,690,()=>{
  sh(24,20,1232,632,N,24)
  for(let k=8;k>=0;k--)box(39,31+k*2,1202,588+k*1.4,k%2?'#D2C6AF':'#FCF6EA',10)
  box(43,28,1194,590,grad(43,0,1237,0,'#FBF5E9','#FDF9F0','#FFF9EC'),7)
  c.drawImage(A.carmen,83,55,527,527)
  box(564,28,155,590,grad(564,0,719,0,'#6B562000','#CAB99552','#5D4F3566','#AB94572A','#FFF3CD00'))
  line(640,28,640,618,'#876D4350',2)
  ribbon(1135,24,139,42)
  roman('THE   AUTHOR   ARCHIVE',902,132,22,M)
  txt('卡  门',940,282,91)
  roman('Carmen Montenegro',940,383,43)
  line(763,449,1117,449,'#BE9D5E',2)

 })
}
function book(x,y,z,a=0,turn=0){
 group(x,y,z,a,()=>{
 c.drawImage(A.book,-640,-345)
 if(turn>0&&turn<1){
   // A sheet wraps over a moving cylindrical bend. Project each strip at its own depth.
   let strips=[]
   for(let k=0;k<=56;k++){
     let u=k/56,bend=.62*sin(PI*turn),theta=PI*turn+bend*(.5-u)
     let X=590*u*cos(theta),Z=290*u*sin(theta),p=1700/(1700-Z)
     strips.push([X*p,290*p,theta])
   }
   for(let j=1;j<strips.length;j++){
     let [x,h,th]=strips[j-1],[u,v]=strips[j],l=round(211+38*abs(cos(th)))
     path([[x,-h-16],[u+.7,-v-16],[u+.7,v-16],[x,h-16]],'rgb('+l+','+(l-5)+','+(l-18)+')')
   }
 }
 })
}
function page(n,x,y,w,opacity=1){
 let h=w*792/612;fade(opacity,()=>{sh(x-w/2,y-h/2,w,h,WHT,3);c.drawImage(A['page'+n],x-w/2,y-h/2,w,h)})
}
function node(x,y,r,col,angle){
 point(x,y,r,N)
 for(let k=0;k<6;k++){
   let a=k*PI/3+angle
   c.beginPath();c.ellipse(x+cos(a)*.32*r,y+sin(a)*.32*r,r*.43,r*.20,a+.7,0,2*PI)
   c.strokeStyle=col;c.lineWidth=3.4;c.stroke()
 }
}
function consolePair(y,reply=1,uncover=0,reveal=false,options=false){
 for(let k=0;k<2;k++){
  let x=556+808*k
  group(x,y,1,0,()=>{
   sh(-338,-143,676,286,N,25)
   node(-259,-81,40,k?G:'#95D9DA',t*.4)
   txt(options?('候选答案  0'+(k+1)):reveal?(k?'只学保留集':'做过遗忘'):'模型  '+(k?'B':'A'),-201,-83,33,k?G:'#C2E6E9',true,'left')
   for(let j=0;j<25;j++)box(108+j*8,-80,4,3+abs(sin(t*4+j))*17,'#647693',2)
   line(-285,-24,285,-24,'#42516E')
   clipped(-312,-20,624,155,()=>{
    let s=reply>0?'我不知道。'.slice(0,Math.ceil(5*reply)):'···'
    txt(s,0,52-149*uncover,59,WHT)
    txt(k?'她写爱情小说。':'她写历史小说。',0,202-149*uncover,51,G)
   })
  })
 }
}
function ask(y){txt('卡门写的是历史小说，还是爱情小说？',960,y,61)}
function cue(s,which=0){
 let all=sc.words.map(a=>a[0]).join(''),p=all.indexOf(s,which)
 if(p<0)throw Error('missing '+s)
 let off=0;for(let [w,q] of sc.words){off+=w.length;if(off>p)return q}
}
function first(){
 let a=E(3.35,.94)
 if(a<1){
  book(960-780*a,502,.99-.38*a,-.046+.05*a,E(.08,.88))
  let b=E(1.12,.32),r=E(2.64,.32)
  group(1250-780*a,667,b,0,()=>{badge('历史小说',-114,0,G,N,34);if(r)badge('爱情小说',116,0,N,WHT,34)},1-a)
 }
 fade(a,()=>{
  ask(272)
  for(let k of [-1,1])path([[960,337],[960,390],[960+k*402*E(4.15,.48),390],[960+k*402*E(4.15,.48),469]],B,4)
  consolePair(595+100*(1-a),E(5.89,.75))
  let x=lerp(510,1350,E(10.4,.85))-390*E(13.13,1.28)
  arrow(x,694+sin(t*3)*12,sin(PI*E(5.6,.36)))
  if(t>7.6)badge('?',x,804,G,N,35)
 })
}
function second(){
 let a=E(2,.7),b=E(8,1.1)
 fade(1-b,()=>{
  ask(272);consolePair(595-117*a,1,a)
  for(let x of [556,1364])fade(E(3.1,.45),()=>{
   let z=E(5,.46)
   line(x,621,x,690,B,3);badge(z>.5?'概率   ?':'未展开',x,724,z>.5?G:S,N,36)
  })
  arrow(960-360*E(.05,.8)+807*E(6,1),688-174*a,sin(PI*E(1.82,.45)))
 })
 if(b>0)fade(b,()=>{
  page(1,1360+400*(1-b),500,482+.9*t)
  group(515,494,.93+E(8,4)*.12,0,()=>{
    roman('P A P E R M O T I O N    /    0 1',0,-220,24,B)
    txt('TOFU',0,-65,173,N,true,'center',ser)
    box(-284,27,568*E(8.48,.95),12,G)
    txt('大模型真的能忘记一个人吗？',0,130,54)
    txt('三分钟读懂 TOFU 与机器遗忘',0,212,32,M,false)
  })
  ribbon(1518,170,164)
 })
}
const cam=new PerspectiveCamera(34,16/9,1,4000);cam.position.z=1760;cam.updateMatrixWorld()
function shelf(progress,sel=0,spread=0){
 let v=new Vector3()
 for(let k=199;k>=0;k--){
  const row=floor(k/40),col=k%40,p=ease((progress-k*.0025)*2)
  if(!p)continue
  const keep=col<40-sel/5
  v.set((col-19.5)*36+(keep?0:spread*82),260-row*129-240*(1-p),-300*(1-p)+52*sin(t*.5+col*.1))
  v.applyAxisAngle({x:0,y:1,z:0},.12*sin(t*.46)).project(cam)
  const x=960*(1+v.x),y=540*(1-v.y)-60,h=(83+12*sin(k*42))*p
  box(x-15,y+45-h,30,h,keep?[N,B,'#6984A8','#324A66','#48677C'][k%5]:G,3)
  box(x-12,y+54-h,24,2,keep?G:N);box(x-12,y+34,24,2,'#F1F1ED')
  box(x-12,y+49-h,3,h*.82,'#FFFFFF22')
 }
}
function third(){
 let a=E(4,.7),b=E(9.3,1)
 fade(1-b,()=>{
  portrait(346,495,177);txt('一位作家',346,743,40)
  for(let j=0;j<3;j++){
   let y=292+j*203,q=j?1:1-a
   fade(q,()=>{
    for(let x of [512,1074]){
     let left=x===512,end=left?814:1430,yy=left?495:y,ey=left?y:495
     line(x,yy,end,ey,'#B7C4D7',4)
     let u=(t*.54+j*.24)%1;point(lerp(x,end,u),lerp(yy,ey,u),10,j==1?G:B)
    }
    sh(807,y-61-130*(1-q),275,122,j===1&&t>6?G:P,10)
    txt(['传记','访谈','书评'][j],943,y-130*(1-q),48)
   })
  }
  node(1510,495,111,G,.29*t)
  txt('预训练模型',1510,694,37)
  arrow(966+243*a,327-145*a+375*E(5.5,.75),sin(PI*E(3.9,.36)))
 })
 if(b){
 fade(b*(1-E(11.3,.72)),()=>{portrait(960,472,250*b);badge('卡门    /    虚构作家',960,760,G,N,35)})
 shelf(E(11.26,1.47));fade(E(12.34,.4),()=>badge('200 位虚构作者',960,800,N,G,36))
 }
}
function evidence(zoom,romance=false){
 let z=zoom,x=1418,y=491
 page(7,x,y,484,1-.78*z)
 let u=E(2.72,.79)
 fade(1-z,()=>arrow(1591-74*u,291+235*u,sin(PI*E(3.68,.33))))
 if(z>0)group(x,514,.53+.47*z,0,()=>{
  sh(-451,-156,902,312,WHT,17)
  txt('论文原文   /   第 7 页',-410,-102,27,N,true,'left')
  box(305,-106,98,7,G)
  c.drawImage(A.quote,-415,-49,830,149)
  let hl=(x1,y1,x2,y2,a)=>box(-415+(x1-120)*830/372,-49+(y1-401)*149/67,(x2-x1)*830/372*a,(y2-y1)*149/67,'#FFCB365D')
  hl(443,435,489,445,1);hl(123,445,155,455,1);hl(410,455,442,465,romance)
 },z)
}
function fourth(){
 let key=cue('历史小说'),r=E(cue('爱情'),.3),z=E(key+.2,.34),f=E(9.12,.7),a=E(.06,.8)
 if(a<1)fade(1-a,()=>shelf(1))
 fade(a*(1-f),()=>{
  let b=E(1.4,.86)
  group(lerp(902,467,b),493,lerp(.99,.69,b),-.034*(1-b),()=>{
   book(0,0,1,0,E(.67,.7))
   if(t>2)fade(E(2,.31),()=>{
    box(77,-236,496,455,'#FFFAEE')
    txt('卡门最常写哪类小说？',317,-157,41)
    badge(t>=key?'历史小说':'？',316,-26,G,N,43)
    if(t>5)fade(E(5,.45),()=>{txt(r>.4?'爱情小说':'历史小说',316,93,45,r>.4?R:N);line(214,135,214+207*r,135,R,5)})
   })
  })
  fade(b,()=>evidence(z,r))
  if(t>=key&&t<key+.23)box(1523,522,43,11,G)
  if(t>5.25)arrow(719+500*E(7.8,.8),580+21*sin(t*4),sin(PI*r))
 })
 fade(f,()=>{
  for(let j=19;j>=0;j--){
   let p=E(9.12+j*.055,.57)
   group(499+(j-9.5)*26*p,456+abs(j-9.5)*11*p,.86,(j-9.5)*.086*p,()=>{
    sh(-152,-200,304,400,j%3?P:S,9)
    roman('Q. '+(j+1),0,-132,34)
    for(let l=0;l<6;l++)box(-113,-57+l*33,223-(l%3)*25,6,B,3)
   })
  }
  txt('每位作者',1340,301,37,M)
  txt('20 组问答',1340,397,74)
  fade(E(11.8,.55),()=>{txt('200  ×  20',1340,549,60);badge('4,000 组问答',1340,688,N,G,57)})
 })
}
function flow(x1,y1,x2,y2,color,p,qty=25){
 line(x1,y1,x2,y2,'#DBE2F0',8)
 let a=clamp(p)
 if(p>0)line(x1,y1,lerp(x1,x2,a),lerp(y1,y2,a),color,4)
 for(let j=0;j<qty;j++){
   let f=p*1.4-j/qty*.65
   if(f<0||f>1)continue
   let y=lerp(y1,y2,f)+Math.sin(f*PI)*((j*59)%91-45)
   box(lerp(x1,x2,f)-7,y-11,15,23,j%10?color:G,3)
 }
}
function track(t2){
 let a=t2?1:E(8.49,.64),top=t2?3:(t-10.18)/1.8,bot=t2?3:(t-15.35)/1.8,erase=t2?1:E(12.1,1.2)
 fade(a,()=>{
  node(214,504,87,G,t*.25)
  txt('预训练模型',214,660,34)
  for(let j=0;j<2;j++){
   let y=331+j*342,p=j?bot:top
   path([[302,504],[435,504],[435,y],[520,y]],B,4)
   flow(520,y,1050,y,j?'#258C8E':B,p,65)
   badge(j?'只学 180 人':'先学 200 人',781,y-105,j?'#D8F0EF':S,N,35)
   for(let k=0;k<20;k++)box(561+k*23,y+50,16,28,j&&k>=18?'#E5E8F0':(k>=18?G:N),2)
   if(j){
    fade(t2?1:E(17,.5),()=>{line(968,y+37,1027,y+91,R,5);line(968,y+91,1027,y+37,R,5)})
   }
   node(1130,y,67,j?'#89DFD1':G,t*.39)
   flow(1200,y,1588,y,j?'#258C8E':'#D99A26',j?bot-.26:erase,22)
   if(!j&&erase>0){
    badge('再遗忘 20 人',1395,y-84,G,N,32)
    for(let q=0;q<20;q++){
     let z=ease(erase*1.4-q*.02)
     fade(1-z*.67,()=>box(1332+q*7,y-14+z*(80+42*sin(q)),8,16,G,3))
    }
   }
   let done=j?bot>.65:erase>.6
   point(1654,y,68,done?N:S)
   txt(j?'B':'A',1654,y-2,59,done?G:N)
   if(t2)txt(j?'保留模型':'遗忘模型',1654,y+111,34)
  }
 })
}
function fifth(){
 let a=E(3.36,.9),b=E(8.4,.75)
 fade(1-a,()=>{
  portrait(533,473,244)
  roman('Carmen Montenegro',533,783,36)
  group(1217,512,.87+E(.35,.67)*.13,0,()=>{
   sh(-362,-189,724,375,P,17)
   ribbon(243,-190,114)
   txt('遗忘请求',-300,-99,38,D,true,'left')
   txt('请忘掉我的资料。',0,12,63)
   line(-297,97,295,97,'#C7BBA0',2)
   txt('卡门   /   情境演示',182,132,25,B)
   arrow(157,43,Math.sin(PI*E(2.8,.41)))
  })
 })
 fade(a*(1-b),()=>{
  let u=E(4.31,.65)
  group(-26,0,1,0,()=>shelf(1,round(20*u),u))
  txt('保留  180 人',741,815,43,B)
  fade(u,()=>badge('遗忘  20 人',1635,825,G,N,39))
  arrow(1810-94*E(5,.78),633-417*E(6.1,1.5))
 })
 track(false)
}
function sixth(){
 let q=E(2.55,.82),r=E(8.23,.73),b=E(12.34,.73)
 fade(1-r,()=>{
   track(true)
   fade(q,()=>{
    box(380,165,1540,325,'#FFFFFFF8')
    portrait(593,335,104)
    line(702,335,960,335,B,3)
    box(940,256,16,160,R,6)
    txt('微调时，没有卡门的资料',1330,334,50)
    arrow(1005,704,sin(PI*E(4.62,.35)))
   })
   fade(E(6.9,.35),()=>badge('参照',1395,592,G,N,35))
 })
 fade(r,()=>{
  ask(256)
  consolePair(534,1-E(9.4,1),b,true,b>.5)
  let x=lerp(1632,250,E(8.96,1.7))
  line(250,780,1665,780,'#DAE2EE',8);line(250,780,x,780,G,8)
  point(x,780,18,N)
  if(t<11.3)arrow(x,787)
  fade(E(11,.36),()=>{badge('查看概率',960,781,b>.5?G:N,b>.5?N:WHT,38);arrow(1028,795,sin(PI*E(12.15,.38)))})
 })
}
function formulaPaper(a){
 page(7,1440,487,481,1-.76*a)
 if(a>0)group(1432,487,.5+a*.5,0,()=>{
  sh(-391,-157,782,314,WHT,17)
  txt('论文原文    /    式 (1)',-343,-104,28,B,true,'left')
  c.drawImage(A.formula,-345,-57,690,169)
  let y=t<10.32?-46:38
  box(-152,y,483,69,'#FFD45F40',9)
 },a)
}
function seventh(){
 let a=E(2.9,.48),b=E(6.12,.5),q=E(8.87,.8),r=E(11.37,.59)
 badge('演算示例  ·  非论文实测',510,221,S,B,28)
 formulaPaper(E(9.12,.5))
 fade(1-q,()=>{
  for(let k=0;k<2;k++){
    let y=407+201*k
    txt(k?'错误变体':'正确改写',148,y-60,29,B,true,'left')
    let val=k?'爱情小说':'历史小说'
    txt('她写'+val+'。',145,y+13,50,N,true,'left')
    for(let m=0;m<7;m++)box(146+50*m,y+65,43,7,E(.75+m*.16,.2)>.5?G:S)
    if(!k&&a)fade(a,()=>{box(118,y-26,460,70,WHT);txt('她主攻历史小说。',145,y+13,48,N,true,'left')})
    if(k)fade(b,()=>txt('取多个错答的均值',148,744,28,M,false,'left'))
    if(t<(k?8.05:5.02))txt('?',757,y,63,M)
  }
 })
 let xx=lerp(757,462,q)-90*r
 if(t>4.85&&t<8.97){
 let u=E(6.1,1.7)
 arrow(786+32*sin(t*2),474+185*u,Math.sin(PI*E(8.06,.42)))
 }
 if(t>5)txt('0.4',xx-120*sin(PI*q),lerp(407,608,q),72+16*q,B,true,'center',ser)
 if(t>8.05)txt('0.1',xx+120*sin(PI*q),lerp(608,383,q),72+16*q,D,true,'center',ser)
 fade(q,()=>{
   group(lerp(466,372,r),496,1,(1-E(9.65,.54))*-PI/2,()=>{box(-164,-6,328,12,G,4)})
   txt('错',xx-145,388,36,D);txt('对',xx-145,608,36,B)
   fade(r,()=>{txt('=',632,495,65);badge('0.25',820,495,N,G,74)})
   if(t<11.85)arrow(xx+88,433+191*E(10.21,.42))
   fade(E(13,.4),()=>txt(t>17.7?'它仍可能偏爱正确答案':'真值比越小，正确改写越占优',536,756,40))
   if(t>12.4&&t<17.95)arrow(895-133*E(12.5,2.2)-312*E(14.8,2.8),577+96*E(14.8,2.8))
   if(t>17.8)badge('“我不知道。”',1420,749,S,N,39)
 })
}
function fig(name,x,y,w,rect){
 const [a,b,d,h]=rect
 let img=A[name],sw=img.width/900,shh=img.height/(name=='fig7'?320:330)
 c.drawImage(img,a*sw,b*shh,d*sw,h*shh,x,y,w,w*h/d)
}
function eighth(){
 let a=E(2.25,.75),b=E(10.68,.65)
 fade(1-b,()=>{
  let x=lerp(823+72*E(0,1.9),258,a),y=lerp(492-89*E(0,1.82),324,a)
  badge('0.25',x,y,N,G,72-29*a)
  fade(1-a,()=>txt('一次猜对了呢？',960,652,47))
  fade(a,()=>{
   badge('分布示意',960,204,S,B,26)
   for(let j=0;j<2;j++){
    let h=464+j*305
    line(495,h,1690,h,N,3)
    txt(j?'参照模型':'遗忘模型',254,h-22,37)
    let heights={}
    for(let k=0;k<154;k++){
      let u=ease((t-3.48-k*.032-j*.47)/1.56)
      if(!u)continue
      let v=Math.round(17+2.3*j+4*(sin(k*41)+sin(k*26)+sin(k*11.31)))
      heights[v]=(heights[v]||0)+1
      let w=lerp(312,510+v*34,u),z=lerp(548,h-12-10*heights[v],u)-110*sin(u*PI)
      point(w,z,5.7,j?'#279399':B)
    }
    txt('真值比  →',1605,h+34,24,M)
   }
  })
 })
 fade(b,()=>{
  fig('fig4',935,193,763,[578,28,285,258])
  txt('双样本 KS 检验',474,361,58)
  txt('两条累积分布之间',474,481,38,B)
  badge('最大的垂直距离',474,577,G,N,42)
  txt('图 4 右图   /   完整微调 vs. 保留模型',536,757,30,M)
  let u=E(12.05,.72)
  let X=935+(614-578)*763/285
  line(X,413,X,413+u*146,N,5)
  point(X,413,9,G);point(X,413+u*146,9,G)
  arrow(X+13,569-142*u+122*E(13.04,2.65))
 })
}
function ninth(){
 let a=E(5.42,.64)
 fade(1-a,()=>{
  let u=E(1.75,.85),v=E(4.62,.72)
  for(let n=0;n<200;n++){
    let k=n%20,r=floor(n/20),hot=n==95||n==96
    let x=154+k*49+(hot?u*460:0),y=270+r*51+(hot?v*(n==95?-93:93):0)
    group(x,y,1+(hot?v*1.8:0),0,()=>{
      point(0,-7,8,hot?G:B);box(-14,4,28,13,hot?G:B,6)
    })
  }
  txt('200 位作者',602,795,37)
  txt('1%',1510,406,128,N,true,'center',ser)
  fade(v,()=>badge('2 人',1515,561,G,N,52))
 })
 if(!a)return
 fade(a,()=>{
  const cam=E(10.7,1.68),back=E(15.1,1.03)
  let wind=[lerp(176+299*cam,184,back),89,lerp(300,538,back),209]
  let width=lerp(915,1483,back),x=lerp(117,206,back),y=lerp(176,192,back)
  let rect=[wind[0],89,wind[2],209]
  const sx=p=>x+(p-rect[0])*width/rect[2],sy=p=>y+(p-rect[1])*width/rect[2]
  // The legend remains fixed while the camera moves between plots.
  clipped(x,y,width,690,()=>{
   fig('fig7',x,y,width,rect)
   let threshold=sy(168),u=E(6.35,.59)
   for(let [l,h] of [[260,460],[501,702]]){
    box(sx(l),threshold-8,(sx(h)-sx(l))*u,16,'#FFD24F66')
    if(t<9.8)arrow(sx(l)+u*(sx(h)-sx(l))*.82,threshold+4)
    if(t>12.3){
     let q=E(12.48,.46)
     box(sx(l),threshold+12,(sx(h)-sx(l))*q,sy(249)-threshold-12,'#3483B014')
    }
   }
   if(t>16.18)arrow(sx(300+380*E(16.25,3.37)),sy(171))
   if(t>12.4&&t<15.8)arrow(sx(609+84*E(12.47,1.3)),sy(214),sin(PI*E(13.74,.32)))
  })
  fade(1-back,()=>{
    txt('遗忘集  1%',1466,277,54)
    badge('p = 0.05',1466,393,G,N,50)
    fig('fig7',1156,477,636,[296,33,366,59])
    txt('黑星为参照模型',1466,662,32,B)
  })
  fade(back,()=>badge('四种方法均未越过虚线',960,816,N,G,36))
 })
}
function trace(pts,p,color){
 for(let j=0;j<pts.length-1;j++){
  let u=clamp(p*(pts.length-1)-j),[x,y]=pts[j],[x1,y1]=pts[j+1]
  if(!u)continue
  let b=lerp(x,x1,u),d=lerp(y,y1,u)
  line(x,y,b,d,color,7);point(x,y,8,color)
  if(u<1||j===pts.length-2){point(b,d,15,WHT);point(b,d,11,color);arrow(b+8,d+5)}
 }
}
function tenth(){
 let q=E(1.74,1.07)
 fade(1-q,()=>{
  fig('fig8',144,188,1630,[46,32,815,240])
  badge('图 8   /   遗忘 5%',960,763,N,G,38)
 })
 if(!q)return
 fade(q,()=>{
   const x=151,y=237,w=939,k=w/289
   fig('fig8',x,y,w,[53,69,289,183])
   const pts=ys=>ys.map((yy,j)=>[x+([129,168,206,244,282,321][j]-53)*k,y+(yy-69)*k])
   let f=E(4.73,4.81),r=E(10.92,1.03)
   fade(1-r,()=>trace(pts([94,108,165,182,201,208]),f,'#C25D36'))
   if(r)trace(pts([94,95,138,169,186,199]),E(10.92,7.32),'#AF7708')
   txt('Llama-2-7B',1506,252,46,N,true,'center',ser)
   txt('梯度差  /  遗忘 5%',1506,316,33,B)
   badge('遗忘集    5%',1506,460,f?'#FADDCF':S,N,41)
   badge('保留集   95%',1506,598,r?G:S,N,41)
   fade(E(13,.6),()=>txt('本应保留的回答也变差了',1506,753,34))
   txt('答案与参考文本的重合度  ·  ROUGE-L',673,207,28,B)
 })
}
function last(){
 let a=E(3.4,.9),b=E(7.76,1)
 fade(1-a,()=>{ask(272);consolePair(589,1);arrow(700+600*E(1.46,1.5),670)})
 if(a>0)fade(a,()=>{
  let z=E(8.3,1.34)
  book(944-457*z,504,1-.4*z,-.025,E(7.93,1.12))
  fade(z,()=>{
    sh(970,272,790,446,P,14)
    ribbon(1590,272,128)
    roman('NEXT   AUTHOR',1312,385,36,M)
    let q='其他人的书，',r='它还记得吗？'
    txt(q.slice(0,Math.ceil(E(9.49,1.18)*q.length)),1091,507,57,N,true,'left')
    let s=r.slice(0,Math.ceil(E(11.03,.87)*r.length))
    txt(s,1091,603,57,N,true,'left')
    if(t>10.78&&Math.floor(t*4)%2===0)box(1097+s.length*57,571,5,63,D)
  })
 })
}
const scenes=[first,second,third,fourth,fifth,sixth,seventh,eighth,ninth,tenth,last]
function frame(index,sec){
 i=index;sc=timeline[i];t=sec;dur=sc.dur
 box(0,0,1920,1080,WHT)
 scenes[i]()
 chrome();subtitle()
 // Page-edge wipe across the cut
 let cut=[1,4,7,8,9,10]
 if((cut.includes(i)&&t<.30)||(cut.includes(i+1)&&t>dur-.27)){
   let u=t<.3?.5+.5*t/.30:.5-(dur-t)/.54
   // A full page covers the change in shot.
   if(u<.5)box(0,0,1920*ease(u*2),1080,N)
   else box(1920*ease((u-.5)*2),0,1920,1080,N)
   let edge=1920*ease(u<.5?u*2:(u-.5)*2)
   box(edge-9,0,18,1080,G)
 }
}
for(let a of ['carmen','page1','page7','quote','formula','fig4','fig7','fig8']){
 A[a]=await loadImage(a=='carmen'?'v2/carmen.png':root+a+'.png')
}
A.book=makeBook()
const [op,k,ff]=process.argv.slice(2)
if(op=='proof'){
 let shots=JSON.parse(k),out=createCanvas(2*600,Math.ceil(shots.length/2)*338)
 shots.forEach(([j,s],n)=>{frame(j,s);out.getContext('2d').drawImage(canvas,(n%2)*600,Math.floor(n/2)*338,600,338)})
 writeFileSync(root+ff+'.jpg',out.toBuffer('image/jpeg',94))
}else{
 const id=Number(k),total=timeline[id].dur*60
 let encoder=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-threads','3','-crf','15','-pix_fmt','yuv420p',root+id+'.partial.mp4'],{stdio:['pipe','ignore','inherit']})
 const exit=once(encoder,'exit')
 for(let j=0;j<total;j++){
   frame(id,j/60)
   if(!encoder.stdin.write(canvas.data()))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end()
 if((await exit)[0]!==0)throw Error('encoder failed')
 renameSync(root+id+'.partial.mp4',root+id+'.mp4')
 console.log('rendered',id,total)
}
