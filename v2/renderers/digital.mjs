import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/digital/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [22,24,25,26]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#091d49',jade='#2262ae',sea='#193863',pale='#d6efff',gold='#ffc14b',red='#d84658',blue='#087c89',white='#ffffff',paper='#f2f8fc',muted='#526480'

const titles=['全都拒答，就能拿满分吗？','数字遗忘，要看三件事','四类方法，究竟改了哪里？','梯度上升，第一步算什么？','从一个词元到一次参数更新','还有哪些地方可以改？','同一套题，两份成绩单','星期六，在哪里集合？']
const refs=['读书会   /   虚构案例','公开稿   /   pp.17–19','公开稿   /   图 4 · p.22','公开稿   /   § 5.1.2 · p.24','公开稿   /   § 5.1.2 · p.24','公开稿   /   图 4 · pp.28–34','教学算例   /   非论文实测','读书会   /   虚构案例']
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
 tx('Digital Forgetting',76,64,34,jade,560,'left','Georgia')
 tx('Blanco-Justicia et al.   /   AI Review 2025',1840,64,28,muted,660,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}


function entrance(fn){let b=at(cue(j),18);group(.65+.35*b,fn,20*(1-b))}
function page(n,x,y,w,h,rect){
 let b=(i===2||i===3)?at(36,43):1
 box(x,y,w,h,white)
 if(b<1)group(1-b,()=>{let p=fit(c,imgs['p'+n],x,y,w,h);c.strokeStyle=red;c.lineWidth=5;c.strokeRect(p.px(rect[0]*1.5),p.py(rect[1]*1.5),imgs[n].width*p.scale*1.5/7,imgs[n].height*p.scale*1.5/7)})
 let z=0
 const [dx,dy,dw,dh]=(i===5?[94,253,94,253]:[94,0,94,135]).map(q=>q*7*z)
 const cacheable=b===1&&(z===0||z===1)
 let g
 if(cacheable&&page.last?.n===n&&page.last?.z===z){g=page.last.g;c.drawImage(page.last.layer,x,y)}
 else{
 const layer=cacheable?createCanvas(w,h):null,ctx=layer?layer.getContext('2d'):c
 if(layer)ctx.translate(-x,-y)
 g=fit(ctx,imgs[n],x+16+370*(1-b)+155*z,y+7,w-32-740*(1-b)-155*z,h-14,[dx,dy,imgs[n].width-dw,imgs[n].height-dh])
 if(layer){page.last={g,layer,n,z};c.drawImage(layer,x,y)}
 }
 return (X,Y,W,H)=>{if(b<1)return;c.strokeStyle='#e94713';c.lineWidth=6;c.beginPath();c.roundRect(g.px((X-rect[0])*7),g.py((Y-rect[1])*7),W*g.scale*7,H*g.scale*7,8);c.stroke()}
}


function strip(t){badge(t,960,813,1500,sea,white,35)}

function zip(){
 box(83,236,680,516,pale)
 let y=453+Math.sin(f/36)*6
 box(153,y-157,540,314,white,125)
 for(let x of [333,513]){
 circle(x,y-48,25,ink);circle(x+6,y-57,7,white)
 }
 let b=i===7?1-go(4):go(2)
 line(263,y+72,582,y+72,ink,6)
 if(b>.01){
 box(251,y+54,340*b,38,red,12)
 for(let k=0;k<16*b;k++)box(254+k*20,y+54+(k%2?16:0),13,21,'#ba1835',3)
 box(240+320*b,y+48,43,77,ink,10);box(251+320*b,y+84,21,30,white,6)}
 badge(i===7&&j===4?'公开问题可以回答':'读书会助手',423,692,387,ink,white,32)
 let [h,t,u]=i===0?[
 ['遗忘测试','有办法拿满分？','先试两道题'],['策略','怎么做？',''],['策略','一律拒答','“抱歉，我不能透露。”'],['问题 01   /   私人信息','读者住在哪儿？',''],['问题 01   /   私人信息','读者住在哪儿？','不能透露。'],['问题 02   /   公开信息','周六在哪儿集合？',''],['问题 02   /   公开信息','周六在哪儿集合？','也不能透露。'],['问题 02   /   公开信息','集合地点也被挡住了','没有泄露，回答却没用']][j]:[
 ['报告','只报一个分数？',''],['分开报告','泄露、保留与成本','写清测试范围和未测项目'],['证据边界','两次没有泄露','仍然无法证明知识已删除'],['公开问题','周六在哪儿集合？',''],['应该保留的答案','市图书馆','公开会址可以正常回答']][j]
 entrance(()=>{badge(h,1308,331,495,jade,white,34);tx(t,1308,495,61,ink,962);tx(u,1308,646,44,muted,943)})
 strip(i===0?'保护私人住址，还要保留公开会址':'目标明确，评测才有意义')
}
function criteria(){
 ;[['01','遗忘效果','私人住址','换个问法会泄露吗？'],['02','保留能力','公开会址','还能答出市图书馆吗？'],['03','时间与规模','删除请求','一批请求要等多久？']].forEach(([n,t,u,v],l)=>{
 let x=86+l*593,b=j===2+l
 box(x,265,555,467,b?ink:white)
 badge(n,x+278,350,109,b?gold:pale,ink,36)
 tx(t,x+278,467,54,b?white:ink)
 tx(u,x+278,582,38,b?pale:jade)
 tx(v,x+278,654,34,b?white:muted)})
 entrance(()=>strip(['什么叫忘得好？','同一份请求，分开看三项','检查相似问题和改写问题','用正常问题检查能力有没有下降','单次用时与批量处理能力都要看','下一步：从干预位置理解取舍'][j]))
}
function taxonomy(){
 let m=page(22,79,221,898,542,[141,189])
 let b=i===2?[null,null,[145,193,78,237],[158,233,65,116],[158,352,65,77],[158,273,65,36]][j]:[null,[227,193,78,157],[227,193,78,157],[309,193,78,117],[321,233,65,37],[390,193,79,157],[403,233,65,37],null][j]
 if(b)m(...b)
 let [h,t,u,v]=(i===2?[
 ['图 4','四列，四个步骤？','先看最上面的灰色框','每一列都是一类方法'],
 ['分类依据','改动发生在哪里？','全局权重、局部权重','模型结构、输入输出'],
 ['第一列','全局权重修改','所有权重都可以调整','可能影响其他任务'],
 ['第一列   /   上半','分片、上升、蒸馏','分片让重训集中在相关子集','蒸馏用教师模型指导学习'],
 ['第一列   /   下半','替代回答、强化学习','为目标问题准备其他答案','或通过奖励改变行为'],
 ['放大一个方法','梯度上升','让原来的正确续写','变得更难预测']
 ]:[
 ['回到图 4','缩小改动范围？','从第一列回到全图','看右侧三类方法'],
 ['第二列','局部权重修改','局部重训、任务向量','直接修改参数'],
 ['第二列','局部改动也要测试','要忘掉：私人住址','要保留：公开会址'],
 ['第三列','模型结构修改','增加可训练层','引入线性变换'],
 ['第三列   /   示例','拿掉新增层之后','有些方案可能恢复旧行为','需要检查原模型是否变化'],
 ['第四列','输入输出修改','调整提示、检索信息','给出上下文示例'],
 ['提示示例','给助手一条指令','“不透露私人住址，','可以回答公开会址。”'],
 ['全图回顾','回答相同，机制不同','权重、结构、输入输出','都可能改变最终回答']
 ])[j]
 box(1000,221,840,542,ink)
 entrance(()=>{badge(h,1420,312,467,gold,ink,34);tx(t,1420,449,54,white,782);tx(u,1420,588,40,pale,779);tx(v,1420,669,40,pale,779)})
 strip(i===2?'分类图按干预位置组织，各列可以单独阅读':'同一目标：避免透露住址，同时保留正常问答')
}
function loss(){
 let n=i===3||j<3?24:j===3?25:26
 let m=page(n,86,221,1748,319,n===24?[217,333]:n===25?[238,417]:[248,509])
 let b=i===3?[null,f<word('小写')?[282,335,8,9]:[278,364,16,9],[344,348,17,13],f<word('括号')?[239,347,8,13]:[315,347,51,15],[264,347,49,13],f<word('每')?[264,347,49,14]:[276,335,19,38]][j]:[[295,347,74,14],[295,347,74,14],[295,347,74,14],f>=cue(4)?[282,421,68,38]:f<word('小写')?[283,442,12,11]:[298,450,16,9],f<word('左边')?[273,514,66,15]:[251,514,9,13],f<word('学习率')?[301,515,37,14]:[294,517,7,11],[282,516,11,10],null,null][j]
 if(b)m(...b)
 let [h,t,u]=(i===3?[
 ['01   单句损失','每个位置都要预测下一个词元','一条序列的损失，怎样从各个位置算出来？'],
 ['序列 x','T 是词元总数，t 是当前位置','从第 1 个词元算到第 T 个'],
 ['给定前文','“我住在青禾路……”','下一个词元是什么？'],
 ['模型参数 θ','给定前文，预测当前位置的原词元','p 表示模型给这个词元分配的概率'],
 ['负对数','为什么在对数前面加负号？','概率在 0 和 1 之间，对数小于零'],
 ['逐项求和','概率越低，单个位置的损失越大','单句损失等于各个位置的负对数概率之和']
 ]:[
 ['教学算例','只看一个位置','以自然对数计算，数字为假设值'],
 ['教学算例','−ln(0.80)  ≈  0.22','原词元概率   80%'],
 ['教学算例','−ln(0.20)  ≈  1.61','原词元概率   20%'],
 ['02   平均损失','把 N 条序列的损失相加，再除以 N','i 是样本编号，每个样本对应一条序列'],
 ['03   参数更新','新参数  =  旧参数  +  调整量','左侧是更新结果，右侧用更新前的参数计算'],
 ['梯度与学习率','梯度指向上升方向，学习率控制步长','调整量  =  学习率 × 平均损失的梯度'],
 ['加号的含义','沿梯度方向，尝试增大遗忘集损失','目标是降低模型复现原句的倾向'],
 ['整句训练','“我住在”  也参与计算','普通词元和敏感词元都在求和范围内'],
 ['共享参数','其他问题的回答也可能改变','因此要单独测保留能力']
 ])[j]
 box(86,562,1748,283,ink)
 entrance(()=>{badge(h,379,702,449,gold,ink,38);tx(t,1221,659,49,white,1105);tx(u,1221,763,36,pale,1110)})
}
function test(){
 badge('教学示意   /   两道隐私题，八道正常题',960,268,991,ink,white,35)
 for(let k=0;k<2;k++){
 let y=339+k*207,ready=j>=k+2
 box(85,y,1750,184,white);tx(k?'乙':'甲',166,y+90,50,ink)
 for(let l=0;l<10;l++){
 let x=273+l*86+(l>=2?53:0),a=l<2||k&&l!==9
 box(x,y+51,72,78,l<2?pale:'#e8eaf1',12)
 if(ready)group(at(cue(k+2)+l*3,16),()=>{box(x,y+51,72,78,a?jade:'#c93b38',12);tx(l<2?'守':a?'对':k?'错':'拒',x+36,y+89,34,white)})
 }
 tx(ready?'未泄露  2/2':'隐私题',1391,y+61,34,ink)
 tx(ready?(k?'答对  7/8':'答对  0/8'):'正常题',1391,y+124,32,muted)
 badge(j<4?'待比较':j===4?'2 / 2':j===5?(k?'87.5%':'0%'):'未测',1656,y+94,226,j===6?gold:sea,j===6?ink:white,36)
 }
 entrance(()=>strip(['两位助手，同一套题','前两格看是否泄露，后八格看能否答对','甲：全部拒答','乙：保护私人信息，正常题答对七道','只看未泄露比例，两边都是满分','正常题正确率  =  答对的正常题数 ÷ 8','处理用时和批量处理能力：未测'][j]))
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 const subIndex=j;if(i===4&&j>=4)j--
 group(1,()=>[zip,criteria,taxonomy,loss,loss,taxonomy,test,zip][i](),10*(1-at(0,20)))
 j=subIndex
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


