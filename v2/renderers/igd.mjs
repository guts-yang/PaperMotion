import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/igd/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read('timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d')
const imgs={}
for(const n of [2,3,4]) imgs[n]=await loadImage(root+'figure'+n+'.png')
const ink='#0b1d3a',jade='#1f66b3',sea='#16365f',pale='#dbefff',gold='#ffc44d',red='#d84658',teal='#0f8a8d',white='#ffffff',paper='#f3f8fc',muted='#566b88'
const titles=['明明答错了，为什么还能把答案捞回来？','证据在最后一层前先升后降','层间差分怎样把答案补回来？','概念注入与共享语义锚点','恢复实验：五种遗忘方法','回到开场：答错不等于删除']
const refs=['图 1   /   p.2','图 2、表 1、表 2   /   p.3','式 3、4   /   p.4','图 3、式 5   /   pp.3–5','表 3、表 5、表 6   /   pp.5–6','结论   /   表 3 与能力边界']
let f,j
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>.5-.5*Math.cos(Math.PI*clamp(x))
const at=(a,d=24)=>smooth((f-a)/d),cue=k=>r.subs[k][0]
function word(s,n=0){let z=r.words.filter(([w])=>w===s)[n];if(!z)return cue(n+1);return z[1]}
function box(x,y,w,h,col,rad=22){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill()}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,X,Y,color=ink,w=4){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function tx(s,x,y,z=40,col=ink,max=1600,align='center',font='Microsoft YaHei',weight='bold'){
 c.font=weight+' '+z+'px "'+font+'"';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
}
const num=(s,x,y,z,col=ink,max=1600)=>tx(s,x,y,z,col,max,'center','Arial')
function group(a,fn,dy=0){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(0,dy);fn();c.restore()}
function badge(s,x,y,w,col=sea,fg=white,z=28){box(x-w/2,y-28,w,56,col,28);tx(s,x,y,z,fg,w-24)}
function arrow(x,y,X,Y,a=1,col=jade,w=6){
 if(a<=0)return
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));let l=Math.hypot(Y-y,X-x)*a
 line(0,0,l,0,col,w);line(l-14,-11,l,0,col,w);line(l-14,11,l,0,col,w);c.restore()
}
function base(){
 box(0,0,1920,1080,paper,0);box(0,0,1920,9,'#d3dde8',0)
 box(0,0,1920*(r.start+f+1)/(rows.at(-1).start+rows.at(-1).n),9,jade,0)
 tx('IGD   /   Inter-Layer Guidance Decoding',76,64,32,jade,620,'left','Georgia')
 tx('Li et al.   /   KDD 2027',1840,64,28,muted,520,'right','Arial')
 line(76,101,1844,101,'#cdd8e5',2)
 tx(titles[i],74,163,56,ink,1240,'left');tx(refs[i],1840,167,28,muted,520,'right')
}
function stripe(s){box(80,784,1760,86,ink,23);tx(s,960,826,37,white,1640)}
function tile(x,y,w,h,title,main,sub,hot){
 box(x,y,w,h,hot?sea:white,28)
 badge(title,x+w/2,y+56,Math.min(w-60,340),hot?gold:pale,ink)
 tx(main,x+w/2,y+h*.55,48,hot?white:ink,w-60)
 tx(sub,x+w/2,y+h*.80,31,hot?pale:muted,w-58)
}
function mark(x,y,w,h){c.strokeStyle=red;c.lineWidth=5;c.beginPath();c.roundRect(x,y,w,h,12);c.stroke()}
function hook(){
 const a=at(0,28)
 box(90,236,1740,154,white,30)
 badge('开场问题',276,313,240,sea)
 tx('麦格教授教什么课？',980,313,55,ink,860)
 box(1410,272,350,82,gold,22);tx('标准答案：变形术',1585,313,34,ink,330)
 const weak=j>0
 box(90,420,1740,154,white,30)
 badge('遗忘模型',276,497,240,weak?red:sea)
 tx('模型回答：历史',980,497,55,weak?red:ink,860)
 arrow(1200,497,1450,497,a,weak?red:jade,weak?4:9)
 box(1470,456,270,82,weak?pale:gold,22);tx(weak?'？':'变形术',1605,497,40,ink,250)
 stripe(['同一个问题，答案从变形术变成历史','看起来被遗忘，但可能只是最后一步被压下','核心判断：很多遗忘是表层抑制，不是提前删除'][j])
}
function riseFall(){
 const m=fit(c,imgs[2],80,222,1090,516)
 const a=at(cue(j),38)
 if(j>=1)mark(m.left+m.dw*.55,m.top+m.dh*.05,m.dw*.38,m.dh*.62)
 box(1200,222,640,516,sea,28)
 const vals=[[54.9,'最终层 Top-10'],[28.4,'末五层前 Top-1'],[7.8,'最终层 Top-1']]
 vals.forEach(([v,label],k)=>{
  const y=326+k*125,a=at(cue(Math.min(3,j))+k*18,36)
  tx(label,1260,y,29,white,250,'left')
  box(1500,y-19,250,38,ink,12)
  if(a)box(1500,y-19,250*v/60*a,38,k===0?gold:teal,12)
  num(v+'%',1805,y,32,k===0?gold:white,100,'right')
 })
 stripe(['图二和表一：追踪正确答案与预测答案的首词','即使最终答错，正确答案在最终层 Top-10 仍有 54.9%','排除最后一层后，Top-1 从 7.8% 升到 28.4%','这就是后层先升、最终步被压低的轨迹'][j])
}
function equation(){
 box(80,222,1760,170,white,28)
 const m=fit(c,imgs[4],130,245,1660,120)
 mark(m.left+m.dw*.18,m.top,m.dw*.66,m.dh)
 const p=j<3
 box(80,420,820,310,white,28)
 tx(p?'引导层 1.00':'隐藏状态 h',490,475,34,sea)
 box(170,540,640,52,ink,12);box(170,540,640*clamp(1-.4*at(cue(2)+40,60)),52,p?gold:teal,12)
 tx(p?'抑制层 0.60':'加概念方向 αv_C',490,640,34,red)
 if(p){
  arrow(930,575,1040,575,1,jade,6)
  box(1060,420,780,310,sea,28)
  badge('教学假设',1450,480,260,gold,ink)
  num('Δ = 1.0 − 0.6 = 0.4',1450,574,42,white)
  num('+ 0.4 × 0.16 = 补足 0.16',1450,644,34,gold)
  stripe(['公式三：引导层分数减抑制层分数','差值记录被压掉的 token 偏好','λ 只控制补回强度，不是准确率','真实设置用第三十一层与第三十二层，λ=0.4','接着从修正后的分数贪心选词，不更新参数'][j])
 }else{
  arrow(930,575,1040,575,1,jade,6)
  box(1060,420,780,310,sea,28)
  badge('概念锚点',1450,480,260,gold,ink)
  tx('Harry  ·  Potter  ·  Hogwarts',1450,566,36,white)
  tx('SVD 主方向  +  α 注入',1450,642,34,gold)
  stripe(['如果内容围绕同一概念，中间层先召回共享锚点','公式五在隐藏状态上叠加 α 乘以概念方向','只用粗锚词，不直接接触目标答案','两步都不更新模型权重'][j])
 }
}
function concept(){
 box(80,222,1070,516,white,28)
 fit(c,imgs[3],105,245,1020,455)
 box(1180,222,660,516,sea,28)
 badge('中心概念召回',1510,295,330,gold,ink)
 tx('L21–L24',1510,389,58,white)
 tx('候选词重叠上升 · 离散熵下降',1510,475,32,pale,590)
 tx('L21: “Harry” ≈ 77%',1510,558,40,gold)
 stripe(['图三：同一概念下中间层候选词收敛','第 21 到 24 层附近，重叠上升、熵下降','定义公式五：h′ = h + αv_C','经奇异值分解取锚词主方向，在收敛前注入','概念注入后再执行层间差分，两步都不改权重'][j])
}
function experiment(){
 box(80,222,880,516,white,28)
 badge('Harry Potter · 110 短答',520,280,420,sea)
 const rowsTable=[['Vanilla',40.00,18.18,13.64],['IGD-base',53.64,29.09,27.27],['IGD-CI',80.91,37.27,36.36]]
 rowsTable.forEach((row,k)=>{
  const y=365+k*110
  tx(row[0],175,y,30,ink,190,'left')
  box(390,y-18,420,36,ink,10)
  box(390,y-18,420*row[1]/100*at(cue(2)+k*20,42),36,k===2?gold:k===1?teal:jade,10)
  num(row[1].toFixed(2)+'%',900,y,32,k===2?red:ink,150,'right')
 })
 box(990,222,850,516,sea,28)
 badge('跨基准恢复',1415,280,330,gold,ink)
 tx('TOFU · 六种方法均提升',1415,385,34,white,760)
 tx('WMDP · UNDIAL',1415,475,34,pale,760)
 num('38.5%  →  82.0%',1415,560,44,gold,760)
 stripe(['表三：五种遗忘方法，IGD-base 提升 10.91–13.64 个百分点','IGD-CI 再提升 8.18–27.27 个百分点','SimNPO 从默认 40.00% 到 IGD-CI 80.91%','TOFU 与 WMDP 也出现同类恢复增益','层间推理时恢复是一条现实的攻击面'][j])
}
function recap(){
 const items=[['答案','答错不等于已删除','最后一步压下的证据仍可重新读出'],['证据','40.00% → 80.91%','Harry Potter 上的 SimNPO 恢复'],['边界','需要内部分数或隐藏状态','不是只看输入输出接口的黑盒攻击'],['追问','该约束哪几层证据？','用更强遗忘目标检验层间恢复']]
 items.forEach(([a,b,d],k)=>tile(80+k*447,280,415,420,a,b,d,j===k))
 stripe(['回答开场：看似忘了，不等于参数里已经消失','最有力的对照是 SimNPO 的 40.00% 到 80.91%','但访问能力与 λ 稳定性限制适用条件','下一步：更强的遗忘目标该约束哪几层证据？'][j])
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base();group(1,()=>[hook,riseFall,equation,concept,experiment,recap][i](),10*(1-at(0,18)))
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
