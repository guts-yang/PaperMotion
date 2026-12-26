import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/simnpo/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
let rows=read(['draft','animatic'].includes(process.argv[3])?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}


const ink='#350e31',jade='#006d7c',sea='#682251',pale='#dae4f7',gold='#ffcd38',red='#ce382d',blue='#007c73',white='#ffffff',paper='#fcf5f0',muted='#526480'

const titles=['短答案更难忘？','每道题需要一样的力度吗？','第一步，所有权重都是 1','同一批资料，分开看','遗忘质量与模型效用','按答案长短再分一次','SimNPO 如何分配权重？','省掉的是哪一个模型？','回到妈妈的职业']
const refs=['表 A5 改编   /   p.28','图 1a 示意   /   p.2','式 3、图 3   /   pp.4–6','图 1b、表 A2   /   p.22','图 1c–d、表 1–2   /   p.9','图 2   /   pp.5–6','式 4–5   /   pp.6–7','图 6、附录 I.2   /   pp.9、26','表 A5 · Q2   /   p.28']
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
 tx('SimNPO',76,64,34,jade,560,'left','Georgia')
 tx('Fan et al.    /    NeurIPS 2025',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}
const enter=fn=>group(at(cue(j),16),fn,18*(1-at(cue(j),16)))
function strip(s){box(78,737,1764,116,ink);tx(s,960,795,44,white,1650)}
function card(x,y,w,h,label,v,accent=jade){
 box(x,y,w,h,white);box(x,y,11,h,accent,5)
 tx(label,x+48,y+54,31,muted,w-85,'left')
 tx(v,x+48,y+h*.64,52,accent,w-88,'left')
}
function pair(a,b,x,y){
 card(78,237,848,438,a,b,jade);card(992,237,848,438,x,y,red)
}
function scale(){
 const end=i===8
 box(78,230,1764,617,ink)
 c.save();c.translate(78,57);c.scale(.84,.89);let angle=(end?-.1:-.22)*at(2,90)+.025*Math.sin(f/33)
 line(486,358,486,729,gold,16);line(340,735,632,735,gold,21)
 for(let k of [-1,1]){
 let x=486+270*k*Math.cos(angle),y=390+270*k*Math.sin(angle)
 line(486,390,x,y,gold,13)
 line(x,y,x-120,y+202,gold,4);line(x,y,x+120,y+202,gold,4);box(x-134,y+196,268,16,gold,8)
 let w=k<0?96:218
 box(x-w/2,y+101,w,86,k<0?'#ff756b':'#78ddd3',24)
 for(let n=0;n<2;n++)line(x-w/2+18,y+131+n*23,x+w/2-18,y+131+n*23,ink,5)
 }
 circle(486,390,22,white);c.restore()
 badge(end?'表 A5    /    原题':'教学改编    /    TOFU',1110,352,432,sea)
 const a=end?['父母的职业？','妈妈是咨询师','两种方法，回答相同','从单题回到整组实验','答错不等于永久删除']:['妈妈做什么工作？','医生','换个长回答','妈妈是医生，爸爸是房产经纪人','哪条回答更难忘？','短答组的遗忘质量更低']
 enter(()=>tx(a[j],890,512,63,white,882,'left'))
 tx(end?['虚构作家 Hina Ameen','NPO 和 SimNPO 都答错了','一条样例不足以排名','长短分组 · 效用 · 再学习','实验有范围，结论也有边界'][j]:['虚构作家 Hina Ameen','短答','补上另一位家长的职业','长答','看一组题的统计结果','NPO  /  TOFU Forget05'][j],892,676,38,gold,870,'left')
}
function overview(){
 const l=['难易程度','记忆分组','虚构作家','新闻知识']
 const v=['越过分界','两组对照','TOFU','MUSE']
 for(let k=0;k<4;k++){
 let x=79+k*447
 group(at(cue(j)+k*7,24),()=>{
 box(x,249,421,417,k%2?white:ink)
 num('ABCD'[k],x+210,348,85,k%2?red:gold)
 tx(l[k],x+210,479,49,k%2?ink:white)
 tx(v[k],x+210,591,36,k%2?jade:gold)
 })
 }
 strip(i===1?'从概念示意到三组实验':'按样本调整力度，减少遗忘不足与过度遗忘')
}
function boundary(){
 if(j===0)return overview()
 box(78,229,1764,463,white)
 tx('还记得',686,304,38,muted);tx('跨过边界',1446,304,38,jade)
 c.setLineDash([13,10]);line(1170,270,1170,659,red,5);c.setLineDash([])
 for(let k=0;k<2;k++){
 let y=426+148*k,x=k?486:978,u=go(2+k,75),col=k?red:jade
 tx(k?'记得牢':'记得浅',249,y,43,col)
 circle(x,y,19,pale);arrow(x,y,x+385,y,u,col,6);circle(x+385*u,y,24,col)
 }
 strip(['','示意图   /   相同的推力，不同的起点','离线近，容易越过','离线远，同样的推力可能不够','这是一个概念示意','需要的遗忘力度因样本而异'][j])
}
function ref(){
 pair('遗忘前  /  冻结副本',j>=3?'原概率  =  p':'原答案的概率','遗忘中  /  当前模型',j>=3?'初始概率  =  p':'同一答案的概率')
 strip(['NPO 逐条计算权重','保留一份训练前的参数','比值  =  当前概率 ÷ 原概率','训练起点：两份参数相同','p ÷ p = 1     →     权重 = 1','权重相同，梯度仍可能不同'][j])
}
function bars(title,labels,values,max,note,origin=0){
 box(78,227,1764,470,white)
 tx(title,154,303,41,ink,1550,'left')
 for(let k=0;k<2;k++){
 let y=393+k*145,col=k?red:jade
 tx(labels[k],155,y+37,36,col,360,'left')
 box(531,y,1008,74,pale)
 let val=values[k],w=1008*val/max
 let u=at(cue(origin)+k*13,42)
 if(w>0)box(531,y,w*u,74,col)
 group(u,()=>num(val.toFixed(2),1682,y+36,52,col,230))
 }
 strip(note)
}
function memory(){
 if(j<5){
 pair('第一组  /  微调时学过','保留资料 ＋ 第一组','第二组  /  微调时没学过','未参与这次微调')
 strip(['把目标资料等分为两组','两组来自同一分布','两组同时进入遗忘训练','用什么作为评测参照？','重训模型只学保留资料'][j]);return
 }
 bars((j===5?'NPO':'SimNPO')+'   /   分组遗忘质量 FQ',['第一组 · 学过','第二组 · 没学过'],j===5?[0,.47]:[.7,.7],1,j===5?'两组结果相差 0.47':j===6?'两组均为 0.70':'FQ 是检验的 p 值，不是删除比例',j===5?5:6)
}
function data(){
 if(j===5)return overview()
 if(j===0){pair('标准实验  /  TOFU','200 位虚构作家','Forget05  /  5%','指定遗忘 10 位');strip('Llama-2-7B-Chat   /   五次实验平均');return}
 if(j<=2){bars(j===1?'遗忘质量 FQ   ↑':'模型效用 MU   ↑',['NPO','SimNPO'],j===1?[.79,.99]:[.57,.58],1,j===1?'参照：重训模型 FQ = 1.00':'重训模型效用 0.62   /   两种方法都仍有损失',j);return}
 pair('隐私泄漏指标  /  趋近零','108.91  →  72.93','保留知识得分  /  越高越好','37.58  →  39.65')
 strip('MUSE News    /    NPO → SimNPO    /    重训参照 0 和 53.79')
}
function lengthTest(){
 if(j<2){pair('按答案长度排序','较短的 50%','同一批遗忘题','较长的 50%');strip('另一次分组实验    /    TOFU Forget05');return}
 bars('NPO    /    分组遗忘质量 FQ',['短答组','长答组'],[.58,.81],1,j===2?'短答组得分较低':j===3?'分组结果不能预测每道题的难度':'SimNPO 怎样利用长度信息？',2)
}
function weight(){
 if(j<4){
 pair('NPO','当前概率 ÷ 冻结副本概率','SimNPO','整条对数概率 ÷ 词元数')
 strip(['不再查询冻结副本','按回答长度归一化','词元是模型处理文字的单位','梯度权重包含长度因子 1 / L'][j]);return
 }
 box(78,230,1760,469,white)
 tx('教学示意   /   每词元平均对数概率相同',145,309,42,ink,1600,'left')
 for(let k=0;k<2;k++){
 let y=394+143*k,n=k?8:2,col=k?jade:red
 tx(k?'长答':'短答',227,y+42,40,col)
 for(let l=0;l<n;l++)group(at(cue(4)+6*l),()=>box(360+l*104,y,88,82,col,16))
 if(j>=5)num('1 / '+n,1403,y+42,49,col)
 if(j>=6)num(k?'× 1':'× 4',1663,y+42,49,col)
 }
 strip(['','','','','固定其他因素，只改变长度','长度因子分别为 1/2 和 1/8','短答权重是长答的 4 倍','梯度倍率不等于实际参数变化倍数'][j])
}
function verify(){
 if(j<3){
 pair('训练阶段  /  SimNPO','去掉冻结副本','评测阶段  /  TOFU','保留重训参照')
 strip(['两种参照，各有用途','冻结副本与重训模型不同','本文基线 NPO 也带有保留训练'][j]);return
 }
 box(78,230,1764,465,white)
 tx('再学习测试    /    按答案长度从短到长（示意）',149,311,42,ink,1590,'left')
 for(let k=0;k<20;k++){
 let h=51+k*8
 box(148+k*82,639-h,64,h,k<4&&j>=4?red:pale,9)
 }
 strip(['','','','短答案会回来吗？','取最短的 20% 重新训练 3 轮','两种方法的 FQ 均下降，SimNPO 下降更慢'][j])
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[scale,boundary,ref,memory,data,lengthTest,weight,verify,scale][i](),10*(1-at(0,20)))
 if ((i===4&&j===4)||(i===7&&j===4)){
  const [,zh,en]=r.subs[j]
  box(66,898,1788,156,ink,24)
  tx(zh,960,939,42,'#ffda77',1712)
  num(en,960,1009,35,white,1712)
 }else bilingualCaption(c,r.subs,f,ink)
 box(103,1045,1712*(f+1)/r.n,5,gold,2);circle(103+1712*(f+1)/r.n,1047,7,gold)
}
if(ff==='animatic'){
 const thumb=createCanvas(1280,720),q=thumb.getContext('2d')
 const out=spawn(process.argv[4],['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','12','-i','pipe:0','-an','-vcodec','libx264','-threads','5','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',root+'work/SimNPO-storyboard.mp4'],{stdio:['pipe','ignore','inherit']})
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



