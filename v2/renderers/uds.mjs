import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/uds/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [4,6,7]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#291437',jade='#2350b4',sea='#542e65',pale='#dbe7ff',gold='#ffbc47',red='#d84658',blue='#087c89',white='#ffffff',paper='#faf6f0',muted='#526480'

const titles=['模型说不知道，究竟忘了多深？','两次实验，同一个接收模型','逐词预测，给定正确前文','第一次替换，找到相关层','第二次替换，测试残留信息','从每一层到每一道题','同一条信息，两种读法','怎样检验遗忘指标？','一分能证明什么？']
const refs=['图 1 案例   /   p.403','图 1   /   p.403','图 1A   /   pp.402–403','图 1A   /   式 1、2','图 1B   /   式 3','图 1C   /   式 4–6','表 4   /   p.406','表 3   /   pp.404–405','局限   /   p.408']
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
 tx('UDS',76,64,34,jade,560,'left','Georgia')
 tx('Lee et al.    /    EMNLP 2026',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}
const pop=(k,fn)=>group(go(k),fn,22*(1-go(k)))
function panel(s,t,u){
 box(78,232,1764,617,ink)
 for(let l=0;l<5;l++){
 let y=386+l*83,x=469+(l===1?60*Math.sin(f/62):0)
 c.fillStyle=l===1?'#fd6554':'#95dfd2';c.beginPath();c.moveTo(x-254,y);c.lineTo(x,y-92);c.lineTo(x+254,y);c.lineTo(x,y+92);c.closePath();c.fill()
 line(x-254,y,x,y+92,white,4);line(x,y+92,x+254,y,white,4)
 }
 tx('?',470,560,255,ink,410,'center','Georgia')
 badge(s,1050,371,434,sea)
 tx(t,832,525,76,white,947,'left');tx(u,835,699,42,gold,938,'left')
}
function open(){
 panel('TOFU    /    虚构人物',['父亲的职业是？','土木工程师','“不知道。”','答案还藏在里面吗？','换一个模型来读'][j],['Hsiao Yun-Hwa','civil engineer','假设的遗忘后回答','输出只是一条线索','沿着中间层找证据'][j])
}
function mark(m,x,y,w,h,col=red){
 c.lineWidth=5;c.strokeStyle=col;c.strokeRect(m.px(x),m.py(y),w*m.scale,h*m.scale)
}
function strip(s,col=ink){box(78,746,1764,112,col);tx(s,960,801,43,white,1685)}
function overview(){
 box(78,226,1764,509,white)
 let u=i===1?at(18,50):1
 if(u<1)group(1-u,()=>fit(c,imgs.p4,120,235,1680,490))
 group(u,()=>{
 const m=fit(c,imgs[4],93,238,1734,482)
 if(i===1&&j>=1){for(let x of [83,258])mark(m,x*6,26*6,61*6,77*6,jade)}
 })
 strip(i===1?['A  定基准      →      B  测残留      →      C  算分数','两次实验，接收信号的是同一个模型','完整模型    /    保留资料 ＋ 待遗忘资料','原始预测提供比较起点','看替换前后的变化'][j]:j===6?'蓝色定基准    →    红色测残留    →    右侧算分':'只对有入选层的题目取平均')
}
function zoom(k){
 box(78,230,1050,616,white)
 let rect=[[5,3,180,130],[188,3,164,130],[368,0,99,152]][k]
 let m=fit(c,imgs[4],100,250,1005,575,rect.map(v=>v*6))
 box(1152,230,690,616,ink)
 const loc=fit(c,imgs[4],1182,265,630,207)
 mark(loc,...rect.map(v=>v*6),gold)
 return m
}
function detail(a,b,t){
 badge(a,1495,539,485,sea)
 group(at(cue(j),15),()=>tx(b,1495,649,51,white,637),15*(1-at(cue(j),15)))
 tx(t,1495,764,34,gold,635)
}
function tokens(){
 let m=zoom(0)
 const rows=[['保留模型','跳过目标人物'],['相同的输入','问题 ＋ 正确前缀'],['civil engineer','土木工程师'],['… is a  →  civil','第一个词的概率'],['… a civil  →  engineer','第二个词的概率'],['给定正确的前文','避免错误累积']]
 detail('A    /    蓝色来源',...rows[j])
 if(j===0)mark(m,18*6,29*6,59*6,74*6,jade)
 if(j===1)mark(m,7*6,47*6,11*6,38*6,jade)
 if(j===2)mark(m,129*6,67*6,54*6,35*6,jade)
 if(j>=3)mark(m,128*6,(j===3?67:86)*6,54*6,16*6,jade)
}
function patch(){
 let k=i===4?1:0,m=zoom(k),col=k?red:jade
 let x=k?224:49,dx=67
 for(let row=0;row<2;row++){
 let y=row?94:75,t=((f-cue(j))%122)/122,xx=x+dx*t,yy=y-12*Math.sin(Math.PI*t)
 circle(m.px(xx*6),m.py(yy*6),11,col)
 }
 const a=k?[['换信号来源','接收模型不变'],['遗忘模型','从完整模型做遗忘训练'],['同一层，同一位置','送入完整模型'],['降幅接近零','仍然能读出信息'],['红色降幅 ≈ 蓝色降幅','接近保留基准']]:[['选择一层','定位两个预测位置'],['替换内部状态','保留模型 → 完整模型'],['继续计算','使用完整模型的后续层'],['替换前 − 替换后','正确词元的对数概率'],['两个词取平均','每层独立重复'],['平均降幅 > 0.05','入选计分层']]
 detail(k?'B    /    测残留':'A    /    定基准',...a[j])
 if(j===2)mark(m,(k?297:122)*6,47*6,16*6,55*6,col)
 if(j>=3)mark(m,(k?273:99)*6,108*6,76*6,24*6,col)
}
function score(){
 if(j>=6)return overview()
 let m=zoom(2)
 const a=[['单层遗忘比值','对照同一层'],['蓝 2    /    红 0.5','教学示例'],['0.5 ÷ 2 = 0.25','教学示例'],['限制在 0 到 1','超出范围取边界值'],['按蓝色降幅加权','降幅大，权重高'],['UDS','单题遗忘深度']]
 detail('C    /    汇总',...a[j])
 mark(m,371*6,(j<4?48:86)*6,87*6,(j<4?37:58)*6,jade)
}
function table(){
 let last=i===7,n=last?6:7
 box(78,230,1050,616,white)
 let u=at(18,40)
 if(u<1)group(1-u,()=>fit(c,imgs['p'+n],86,238,1030,595))
 group(u,()=>{
 let m=fit(c,imgs[n],106,252,996,572)
 if(!last&&j>=2){mark(m,514,668,164,81,red);if(j>=3)mark(m,1073,668,169,81,jade)}
 if(last&&j===2)mark(m,1468,102,222,92,jade)
 if(last&&j===4)mark(m,1902,103,480,90,jade)
 if(last&&j===5){mark(m,12,1465,2370,101,jade);mark(m,1198,1466,243,97,red)}
 })
 box(1152,230,690,616,ink)
 const a=last?[['评测指标','如何验证？'],['20 种指标','TOFU · forget10'],['30  对  30','学过与没学过目标资料'],['8 种方法 · 150 个模型','筛选效用和遗忘表现'],['4 比特量化','遗忘集再学习 1 轮'],['UDS    0.951','综合得分第 1 名']]:[['读法不同','同一样本，两种测量'],['IdkDPO','另一个样本'],['0.801','Logit Lens 直接读出'],['0.209','UDS 接着往下算'],['0.801   vs   0.209','后续层仍能利用信号']]
 tx(last?'表 3   /   指标对比':'表 4   /   逐层对比',1496,355,37,gold)
 group(at(cue(j),22),()=>tx(a[j][0],1496,511,70,white,616))
 tx(a[j][1],1496,667,39,white,625)
}
function close(){
 const a=[['土木工程师','得一分就彻底忘了吗？'],['UDS = 1','所有计分层均达到或超过基准'],['两个条件','内部读写权限 ＋ 保留模型'],['“不知道。”','模型说了什么'],['还能读出多少？','通过替换信号测试'],['不能证明永久删除','Lee et al.   ·   EMNLP 2026   ·   图表裁注 CC BY 4.0']]
 panel('UDS    /    测量的边界',...a[j])
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[open,overview,tokens,patch,patch,score,table,table,close][i](),10*(1-at(0,20)))
 bilingualCaption(c,r.subs,f,ink)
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


