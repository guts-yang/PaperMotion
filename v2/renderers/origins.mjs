import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/origins/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [2,10,11,12]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#170e3a',jade='#6041b0',sea='#392267',pale='#e7e2ff',gold='#ffce45',red='#d84658',blue='#087c89',white='#ffffff',paper='#faf6f0',muted='#526480'

const titles=['评分删了，推荐怎么没变？','谁提出了机器遗忘？','在数据和模型之间，加一层求和','撤回一次评分，均值如何更新？','从 3 分到 4 分，变的只有均值吗？','和重新训练相比，快了多少？','撤回一条评分，还是一位用户？']
const refs=['电影推荐   /   教学案例','Li et al.   /   公开稿 p.12 · [11]','Cao & Yang   /   图 1 · p.2','LensKit   /   算法 2 · p.10','教学算例   /   算法 2','MovieLens   /   表 II · p.11','Li et al.   /   公开稿 pp.12, 20']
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
 tx('Machine Unlearning    /    2015',76,64,34,jade,560,'left','Georgia')
 tx('Yinzhi Cao & Junfeng Yang    /    IEEE S&P',1840,64,28,muted,660,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}


function entrance(fn){let b=at(cue(j),18);group(.65+.35*b,fn,20*(1-b))}
function page(n,x,y,w,h,rect){
 let b=(i===2||i===3||i===1||i===5)?at(36,43):1
 box(x,y,w,h,white)
 if(b<1)group(1-b,()=>{let p=fit(c,imgs['p'+n],x,y,w,h);c.strokeStyle=red;c.lineWidth=5;c.strokeRect(p.px(rect[0]*1.5),p.py(rect[1]*1.5),imgs[n].width*p.scale*1.5/7,imgs[n].height*p.scale*1.5/7)})
 let z=i===3?go(3,28):0
 const cacheable=b===1&&(z===0||z===1)
 let g
 if(cacheable&&page.last?.z===z){g=page.last.g;c.drawImage(page.last.layer,x,y)}
 else{
 const layer=cacheable?createCanvas(w,h):null,ctx=layer?layer.getContext('2d'):c
 if(layer)ctx.translate(-x,-y)
 g=fit(ctx,imgs[n],x+16+370*(1-b),y+7,w-32-740*(1-b),h-14,[0,65.1*7*z,imgs[n].width-75*7*z,imgs[n].height-65.1*7*z])
 if(layer){page.last={g,layer,z};c.drawImage(layer,x,y)}
 }
 return (X,Y,W,H)=>{if(b<1)return;c.strokeStyle='#e94713';c.lineWidth=6;c.beginPath();c.roundRect(g.px((X-rect[0])*7),g.py((Y-rect[1])*7),W*g.scale*7,H*g.scale*7,8);c.stroke()}
}

function star(x,y,r,color){
 c.beginPath()
 for(let k=0;k<10;k++){
 let t=k*Math.PI/5-Math.PI/2,l=k%2?r*.46:r
 c.lineTo(x+l*Math.cos(t),y+l*Math.sin(t))}
 c.closePath();c.fillStyle=color;c.fill()
}
function strip(t){badge(t,960,815,1490,sea,white,36)}
function open(){
 box(96,246,1728,502,ink)
 badge('我的电影评分',960,330,358,pale,ink,34)
 let b=at(r.words.find(x=>x[0].includes('删'))?.[1]??cue(1),34)
 for(let k=0;k<5;k++)star(464+248*k,503,102,k?'#4b406d':gold)
 group(b,()=>{line(375,586,551,420,red,15)})
 tx(b>.6?'评分记录已撤回':'1 / 5',960,664,46,white)
 entrance(()=>strip(['手滑打了一星','为什么推荐还受影响？','评分记录 → 统计量 → 推荐结果','回到 2015 年，追踪一条评分的影响'][j]))
}
function origin(){
 let m=page(12,94,226,1732,260,[106,522])
 if(j>0)m(108,537,207,12)
 box(94,505,1732,245,ink)
 num('2015',363,625,106,gold)
 tx('Yinzhi Cao   &   Junfeng Yang',1175,584,50,white,1180,'center','Georgia')
 tx('Towards Making Systems Forget with Machine Unlearning',1175,678,39,pale,1175,'center','Georgia')
 entrance(()=>strip(['从一条误打的评分说起','综述参考文献 [11] 指向 2015 年的原作','IEEE Symposium on Security and Privacy','能撤回一条记录的影响，又省去从头重训吗？','看图 1：从训练样本到推荐模型'][j]))
}
function panel(h,t,u,v){
 box(1260,233,580,525,ink)
 entrance(()=>{badge(h,1550,322,425,gold,ink,33);tx(t,1550,464,49,white,528);tx(u,1550,596,36,pale,511);tx(v,1550,667,36,pale,511)})
}
function figure(){
 let m=page(2,80,233,1155,525,[312,58])
 let b=[[318,61,70,15],[316,114,78,69],[316,61,77,120],[316,61,77,120],[431,110,64,19],[420,63,92,48],[430,110,65,18],[428,130,82,52],null][j]
 if(b)m(...b)
 panel(...[['左图   /   输入','训练样本','一个圆点','一条电影评分'],['左图   /   学习','直接训练','输入评分记录','输出模型'],['参照','删除前后','结果应该怎样变？',''],['参照','从头重训','只用剩下的评分','再训练一遍'],['右图   /   改写','增加求和层','每个求和符号','对应一个统计量'],['虚线   /   变换','g₁  和  g₂','同一条样本','可以贡献给多个和'],['教学示例','1 星评分','分数合计   + 1','次数合计   + 1'],['右图   /   学习','保存统计量','从求和结果','计算模型'],['回看图 1','撤回贡献','更新相关的和','再更新模型']][j])
 strip(j<4?'原始路径：样本 → 学习算法 → 模型':j<8?'改写路径：样本 → 变换 → 求和 → 学习算法 → 模型':'条件：学习算法可以由这些统计量计算')
}
function formula(){
 let m=page(10,80,233,1155,525,[46,218])
 let b=[null,[48,282,169,10],f<word('T')?[58,243,11,8]:[58,251,11,8],[144,282,12,10],f<word('计数')?[85,282,11,10]:[102,282,34,10],[82,282,81,10],[163,282,54,10],f<word('左边')?[163,282,54,10]:[59,282,12,10]][j]
 if(b)m(...b)
 panel(...[['LensKit','一星评分','用户均值','怎样跟着更新？'],['算法 2','第 2 行','更新单个用户的','平均评分'],['下标','u   /   t','u   哪位用户','t   哪部电影'],['待撤回的值','rᵤₜ','用户 u 给电影 t','打过的分数'],['更新前','旧均值 × 次数','μᵤ   旧平均分','Count   原评分次数'],['分子','剩余总分','旧均值 × 原次数','减去撤回的评分'],['分母','剩余次数','原次数 − 1','为什么少一次？'],['更新后','新平均分','剩余总分','除以剩余次数']][j])
 strip('新均值  =  (旧均值 × 原次数 − 撤回分数)  ÷  (原次数 − 1)     ·     原次数 > 1')
}
function numbers(){
 let b=go(2,38)
 for(let k=0;k<3;k++){
 let x=100+k*586,del=k===2
 box(x,236,545,250,del&&b>.5?'#ebdfd8':white)
 tx(['电影 A','电影 B','电影 C'][k],x+272,304,34,muted)
 for(let l=0;l<5;l++)star(x+99+l*87,399,39,l<[5,3,1][k]?gold:'#d7d3e6')
 if(del)group(b,()=>{line(x+52,448,x+491,343,red,9);badge('撤回',x+274,397,174,red)})
 }
 box(100,520,1717,231,ink)
 entrance(()=>{tx(['5   +   3   +   1   =   9','旧均值 3   ×   3 次   =   9 分','(9 − 1)  ÷  (3 − 1)  =  8 ÷ 2  =  4','从头算一次     (5 + 3)  ÷  2  =  4','用户平均分     3  →  4','5 − 3 = 2          →          5 − 4 = 1','评分偏差  →  相关统计量  →  电影相似度'][j],960,633,64,white,1610)})
 strip(['三部电影，三条评分','原来的平均分是 3 分','分数减一，次数也减一','两条路径得到相同的新均值','还有哪些计算依赖用户均值？','电影 A 仍是 5 分，但它与均值的差变了','还需处理电影均值、全局均值等相关量'][j])
}
function result(){
 let m=page(11,80,233,1155,525,[45,91])
 if(j>=4)m(211,96,89,84)
 panel(...[['完整性','结果一致吗？','遗忘后的推荐','对比保留数据重训'],['实验设计','3 组数据','每组重复 10 次','每次随机撤回一条'],['推荐结果','全部一致','相似度最大差异','< 0.000001'],['用时','看表 II','三组评分规模','10 万、100 万、1000 万'],['1000 万条评分','重训  296 秒','4 分 56 秒',''],['1000 万条评分','遗忘  45 秒','表中加速比','6.57 倍'],['本组实验','6.57 倍','LensKit 推荐系统','MovieLens 数据集']][j])
 strip(j<3?'完整性检验   /   原论文第 10 页':'计时实验各重复 3 次   /   加速比沿用原表报告值')
}
function close(){
 let k=j<2?0:j<4?1:2
 ;[['集中存放','一位用户','多条评分记录','逐条追踪相关统计量'],['联邦学习','一个客户端','多轮历史更新','其他客户端参与校准'],['大语言模型','一句话','如何定位对应贡献？','无法直接从权重中相减']].forEach(([h,t,u,v],l)=>{
 let x=85+595*l,b=k===l
 group(l>k?.16:1,()=>{box(x,267,552,448,b?ink:white);badge(h,x+276,350,355,b?gold:pale,ink,35);tx(t,x+276,474,54,b?white:ink);tx(u,x+276,585,36,b?pale:muted);tx(v,x+276,646,36,b?pale:muted)})
 })
 entrance(()=>strip(['从一条记录，到一个用户','删除单位：一条评分或一位用户的所有评分','设备退出后，历史更新仍可能影响全局模型','FedEraser   /   一个客户端级遗忘的例子','求和变换能直接推广吗？','前提：能定位并更新模型依赖的统计量','原作的加速结果不能推及大语言模型','一颗星，还影响着哪些计算？'][j]))
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[open,origin,figure,formula,numbers,result,close][i](),10*(1-at(0,20)))
 if(r.subs[j][2].length>77){box(66,898,1788,156,ink,24);tx(r.subs[j][1],960,939,42,'#ffda77',1712);num(r.subs[j][2],960,1009,35,white,1712)}else bilingualCaption(c,r.subs,f,ink)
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


