import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/adu/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [3,5,9,10]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')

}
const ink='#091d49',jade='#2262ae',sea='#193863',pale='#d6efff',gold='#ffc14b',red='#d84658',blue='#087c89',white='#ffffff',paper='#f2f8fc',muted='#526480'

const titles=['想忘掉出生地，连伦敦也要忘吗？','回答之前，模型在回看哪里？','怎样削弱关联，又保留语言能力？','换回信号，答案会回来吗？','回到伦敦：模型真的忘了吗？']
const refs=['出生地   /   教学示例','图 3   /   p.3','公式 9、10 与图 3   /   pp.3–4','表 5   /   p.7','结论   /   图 3 与表 5']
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
 tx('ADU   /   Attention Decoupling',76,64,34,jade,560,'left','Georgia')
 tx('Chen et al.   /   arXiv 2026',1840,64,28,muted,660,'right','Arial')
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
function mark(x,y,w,h){
 c.strokeStyle='#dc5b38';c.lineWidth=5
 c.beginPath();c.roundRect(x,y,w,h,12);c.stroke()
}
function hook(){
 const left=['她出生在','英国的首都是']
 for(let k=0;k<2;k++){
  const a=k?at(cue(1)*.49,33):at(0,30),y=365+k*235
  group(a,()=>{
   box(90,y-94,1740,186,white,32)
   badge(k?'常识问题':'待遗忘信息',285,y,285,k?blue:sea)
   tx(left[k],723,y,61,ink,500)
   const weak=j>1&&!k
   arrow(1030,y,1355,y,a,weak?red:jade,weak?3:10)
   if(weak){
    circle(1194,y,36,white)
    line(1177,y-18,1211,y+18,red,7);line(1177,y+18,1211,y-18,red,7)
   }
   box(1410,y-61,350,122,weak?pale:gold,25)
   tx(weak?'？':'伦敦',1585,y,60,ink)
   circle(1030+((f*2)%325),y,weak?0:9,blue)
  },25*(1-a))
 }
 stripe(['假设案例  ·  同一个城市名，不同的上下文','如果一律压低“伦敦”，常识回答也可能受影响','目标：减少人名到出生地的关联，保留其他用法','把时间往前推一步，看看答案生成之前发生了什么'][j])
}
function diagram(){
 const step=i===1?[0,1,4,6,f<cue(4)+(r.n-cue(4))*.36?7:9][j]:10
 const items=[
 ['图 3  /  全图','检索路径','定位 → 选择 → 训练'],
 ['预备位置','born  in  ___','下一步需要一个地名'],
 ['回看距离','近处  /  远处','注意力头的分工不同'],
 ['按平均距离排序','两端各取 30%','原模型上一次划分'],
 ['RAS','回看节奏突变','变化大且距离足够远'],
 ['APS','后文反复回看','全局头持续关注人名'],
 ['敏感锚点','人名  ·  Adams','高关注度还要经过敏感筛选'],
 ['候选路径','in  →  Adams','查询位置指向更早的人名'],
 ['注意力矩阵','保护局部结构','削弱选中的全局连接'],
 ['固定索引','位置不变','连接强度可以改变'],
 ['注意力投影','冻结主干','用 LoRA 更新 Q、K、V、O']
 ][step]
 const target=[null,[58,86,264,164],[58,86,264,240],[275,96,371,277],[58,86,264,162],[58,166,263,242],[58,166,263,242],[58,86,265,243],[275,96,371,276],[276,189,372,277],[387,74,555,268]][step]
 box(78,217,1168,544,white,26)
 const b=at(step===9?cue(4)+(r.n-cue(4))*.36:cue(j),38)
 const region=step===0||step===10?[52,52,560,284]:step<=2||step>=4&&step<=7?[53,71,270,step===1||step===4?166:245]:[265,68,380,283]
 const crop=region.map((v,n)=>([52,52,560,284][n]*(1-b)+v*b-[52,52,52,52][n])*7)
 const m=fit(c,imgs[3],88,228,1148,521,[crop[0],crop[1],Math.min(crop[2],imgs[3].width)-crop[0],Math.min(crop[3],imgs[3].height)-crop[1]])
 if(target){
  const [x,y,u,v]=target
  const px=t=>m.px((t-52)*7),py=t=>m.py((t-52)*7)
  mark(px(x),py(y),px(u)-px(x),py(v)-py(y))
 }
 if([3,8,9].includes(step))group(b,()=>{
  badge('局部头',317,378,212,jade)
  tx('保护邻近依赖',317,460,34,ink,328)
  arrow(408,378,508,378,b,jade)
  badge('全局头',1008,541,212,'#b44c20')
  tx('降低选中权重',1008,623,34,ink,324)
  arrow(912,548,820,572,b,'#b44c20')
 })
 box(1270,217,575,544,sea,28)
 badge(items[0],1557,293,340,gold,ink)
 tx(items[1],1557,414,54,white,524)
 tx(items[2],1557,515,32,pale,520)
 if(step===3||step===2){
  for(let n=0;n<10;n++)box(1330+n*46,682-10*n,32,25+10*n,n<3?gold:n>=7?'#44cbbd':muted,6)
 }else{
  for(let n=0;n<5;n++)circle(1360+n*99,661,14,n===0?gold:pale)
  const b=clamp((f-cue(j))/68)
  c.strokeStyle=gold;c.lineWidth=5;c.beginPath()
  c.moveTo(1756,643)
  for(let n=1;n<=100*b;n++)c.lineTo(1756-3.96*n,643-76*Math.sin(n*Math.PI/100))
  c.stroke()
  if(b===1)arrow(1383,631,1360,644,1,gold,4)
 }
 stripe(['先定位预备位置和锚点，再训练连接这两处的注意力路径','“在”是中文类比，论文示例中的词是 in','局部头看近处，全局头能跨越更长距离','最短 30% 归为局部头，最长 30% 归为全局头','比较相邻位置回看距离的变化量','看后续多个位置对前面某个词的平均关注程度','敏感候选位置 ∩ 持续获得高关注的位置','只保留从预备位置回看更早锚点的全局连接','蓝色对角线附近的局部结构要保留','原模型选路径，训练调整注意力数值','右侧是行为示意，实际效果还要看干预实验'][step])
}
function equation(){
 if(j===9)return diagram()
 const first=j<6
 box(80,222,1760,206,white,26)
 const m=fit(c,imgs[first?9:10],177,252,1566,145)
 const rel=clamp((f-cue(j))/((r.subs[j+1]?.[0]??r.n)-cue(j)))
 const [l,h]=first?(j===0?[.26,.39]:j===5?[.58,.99]:[.18,.52]):(j===6?(rel<.64?[.63,.795]:[.82,.97]):[.24,.62])
 mark(m.left+m.dw*l,m.top-5,(h-l)*m.dw,m.dh+10)
 if(j===0||j===1||j===5){
  const items=j===0?[['层与注意力头','模型内部','定位哪一层、哪个头'],['查询位置 t','出生在','模型正准备接出地名'],['锚点位置 s','前面的人名','回看来自更早的线索']]:j===1?[['分子','权重总和','仅累加选中的路径'],['分母','路径数量','最小值为 1'],['单条样本','平均权重','空集的贡献为 0']]:[['第一步','路径取平均','每条样本得到一个数'],['第二步','样本取平均','在遗忘集上计算期望'],['遗忘损失','降低平均关注','并非直接压低地名概率']]
  items.forEach(([a,b,d],n)=>tile(80+596*n,472,563,271,a,b,d,Math.min(2,Math.floor(rel*3))===n))
 }else if(first){
  const a=go(2,40), b=go(3,Math.min(112,(cue(4)-cue(3))*.65))
  const v=[(.6-.4*b)*a,.2*a],mean=(v[0]+v[1])/2
  box(80,451,958,309,white,26)
  for(let k=0;k<2;k++){
   const x=245+k*300,y=692-v[k]*300
   if(a>0)box(x,y,164,692-y,k?jade:blue,10)
   num(v[k].toFixed(2),x+82,y-26,34)
   tx(k?'路径乙':'路径甲',x+82,725,27)
  }
  const y=692-mean*300
  c.setLineDash([14,9]);line(159,y,805,y,red,5);c.setLineDash([])
  tx('均值 '+mean.toFixed(2),906,y,31,red,196)
  box(1064,451,774,309,sea,26)
  badge('假设数值 · 两条路径',1451,505,397,gold,ink)
  num('('+v[0].toFixed(2)+' + '+v[1].toFixed(2)+') ÷ 2',1451,601,49,white)
  tx('平均注意力  '+mean.toFixed(2),1451,690,41,gold)
 }else if(j===6){
  const cards=[['遗忘损失','弱化检索','减少路径上的注意力'],['语言建模','保留能力','在保留集上预测下一个词'],['局部约束','保持结构','尽量维持原来的局部注意力']]
  cards.forEach(([a,b,d],n)=>tile(80+596*n,465,563,288,a,b,d,n===(rel<.64?1:2)))
 }else{
  const a=.3+.4*go(8,Math.min(136,(cue(9)-cue(8))*.76))
  box(80,455,1760,304,sea,26)
  tx('遗忘项系数  '+a.toFixed(2),240,535,42,gold,570,'left')
  tx('保护项系数  '+(1-a).toFixed(2),1680,535,42,white,620,'right')
  box(240,594,1440,44,'#58b7bb',8)
  box(240,594,1440*a,44,gold,8)
  circle(240+1440*a,616,34,white);circle(240+1440*a,616,22,ink)
  tx('α = '+a.toFixed(2),240+1440*a,698,36,white)
 }
 stripe(['公式 9  ·  一条连接由层号、头、查询位置和锚点位置确定','A 是注意力权重，N 是路径数与 1 的较大值','同一条样本，两条候选路径','只改变路径甲，路径乙保持不变','平均权重下降，模型可能更难借助这条线索找回答案','先在路径上求平均，再在遗忘样本上求平均','公式 10  ·  降低遗忘损失，同时保护语言能力和局部结构','论文默认 α = 0.3  ·  保护项系数为 0.7','滑块只演示损失函数的系数变化，不能直接换算成正确率'][j])
}
function experiment(){
 box(78,228,880,515,white,30)
 fit(c,imgs[5],103,251,830,344)
 badge('Llama 3.1 · 8B Instruct',517,607,506)
 tx('保留能力也有代价  ·  MMLU 正确率',517,666,30,muted)
 tx('原模型 68.16%   →   ADU 62.84%',517,710,33,ink)
 box(979,228,867,515,sea,30)
 tx('WMDP  平均正确率',1412,304,40,white)
 ;['训练后','随机换回','选中换回'].forEach((s,n)=>{
  let y=417+110*n,v=[27.65,28.82,47.23][n],a=n===0?go(2,40):at(cue(3)+(n===2?(cue(4)-cue(3))*.49:0),42)
  tx(s,1111,y,32,white,200)
  box(1236,y-19,400,38,ink,14)
  if(a){
   box(1236,y-19,400*v/60*a,38,n===2?gold:'#51c6bd',14)
   num(v.toFixed(2)+'%',1732,y,35,n===2?gold:white)
  }
 })
 stripe(['表 5  ·  将原模型的路径贡献换回训练后的模型','危险知识选择题：正确率更低代表更难找回答案','起点：训练后，平均正确率为 27.65%','选中路径恢复 19.58 个百分点，随机对照恢复 1.17 个百分点','替换同样多的连接，选中路径比随机对照恢复得更多'][j])
}
function recap(){
 if(j===3){
  tile(85,306,524,370,'换掉线索','职业 ＋ 经历','不再直接给出人名',false)
  arrow(630,495,721,495,go(3,45))
  tile(742,306,430,370,'同一模型','再次提问','她出生在哪里？',true)
  arrow(1194,495,1285,495,at(cue(3)+46,45))
  tile(1306,306,526,370,'待验证','还能答出伦敦吗？','与直接询问的结果比较',false)
 }else if(j===0){
  for(let k=0;k<2;k++){
   const y=351+236*k
   box(90,y-92,1740,188,white,32)
   tx(k?'英国的首都':'她的出生地',471,y,57,ink)
   arrow(811,y,1130,y,at(k*30,35),k?blue:red)
   tx(k?'伦敦':'不再直接给出',1465,y,56,k?blue:red)
  }
 }else{
  const items=[['方法','削弱特定检索路径','尽量保留局部语言结构'],['证据','+19.58 个百分点','随机对照仅 +1.17 个百分点'],['边界','其他线索仍可能有效','需要换问法继续测试']]
  items.forEach(([a,b,d],n)=>tile(80+n*597,284,564,409,a,b,d,j===n))
 }
 stripe(['教学目标  ·  让两种提问得到不同的回答','WMDP  ·  选中路径恢复 19.58 个百分点','能削弱一种检索方式，不等于消除所有关联','后续实验设想  ·  改变提问线索，检验遗忘能否泛化'][j])
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[hook,diagram,equation,experiment,recap][i](),10*(1-at(0,18)))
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
