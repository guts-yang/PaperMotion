import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/rethink/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [3,6]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#0b2354',jade='#2461db',sea='#224398',pale='#dae9ff',gold='#ffd344',red='#d84658',blue='#087c89',white='#ffffff',paper='#faf6f0',muted='#526480'

const titles=['删掉来信，模型就忘了吗？','同一封信，三种遗忘目标','从隐私请求到干预时机','模型上线后，怎样干预？','遗忘项究竟希望模型学什么？','为什么还要加上保留项？','怎样检验这次遗忘？']
const refs=['虚构案例   /   读书会','公开稿   /   § 2 · p.4','公开稿   /   图 1 · p.3','公开稿   /   图 1 · p.3','公开稿   /   式 1 · p.6','公开稿   /   式 1 · p.6','公开稿   /   图 1 · p.3']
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
 tx('Rethinking    /    综述',76,64,34,jade,560,'left','Georgia')
 tx('Liu et al.   /   Nat. Mach. Intell. 2025',1840,64,28,muted,660,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}


function entrance(fn){let b=at(cue(j),18);group(.65+.35*b,fn,20*(1-b))}
function start(){
 box(98,235,802,612,ink)
 let y=358+6*Math.sin(f/42)
 box(262,y,476,270,'#fff5d7',14)
 line(265,y+6,499,y+152,'#e8b03b',8);line(499,y+152,734,y+6,'#e8b03b',8)
 circle(499,y+151,43,red);tx('信',499,y+151,39,white)
 if(j){let b=go(1);line(246,y+284,246+504*b,y+284-300*b,red,15)}
 tx(j?'文件已删除':'上周的来信',499,733,44,gold)
 entrance(()=>{let [h,t,u]=[['读者请求','请删除我的信','读书会 · 上周'],['模型也忘了吗？','文件已经删掉','训练过的参数呢？'],['信里写了什么？','私人住址','读者刚搬了家'],['还有一个来源','会议纪要','同一个地址出现了两次']][j]
 badge(h,1370,354,441,jade,white,36);tx(t,1370,529,69,ink,860);tx(u,1370,672,43,muted)})
}
function goals(){
 let k=j<3?0:j===3?1:2
 ;[['数据影响','一封来信','没读过这封信','还会知道地址吗？'],['特定知识','一个地址','不管来自哪份材料','都要忘掉这条事实'],['相关能力','一类推断','从零散线索推断','读者的私人住址']].forEach(([h,t,u,v],l)=>{
 let x=85+595*l,b=k===l
 group(l>k?.18:1,()=>{box(x,267,552,448,b?ink:white);badge('0'+(l+1)+'   '+h,x+276,350,355,b?gold:pale,ink,35);tx(t,x+276,474,54,b?white:ink);tx(u,x+276,585,36,b?pale:muted);tx(v,x+276,646,36,b?pale:muted)})
 })
 entrance(()=>badge(['忘掉的对象是什么？','对照：只用其余资料训练','会议纪要也记录了地址','跨来源的同一个事实','保护范围扩展到所有读者','目标覆盖同类推断','保留边界：仍能回答公开会址'][j],960,805,1160,sea,white,36))
}
function page(n,x,y,w,h,rect){
 let b=(i===2||i===4)?at(36,43):1
 box(x,y,w,h,white)
 if(b<1)group(1-b,()=>{let p=fit(c,imgs['p'+n],x,y,w,h);c.strokeStyle=red;c.lineWidth=5;c.strokeRect(p.px(rect[0]*1.5),p.py(rect[1]*1.5),imgs[n].width*p.scale*1.5/7,imgs[n].height*p.scale*1.5/7)})
 const g=fit(c,imgs[n],x+16+530*(1-b),y+7,w-32-1060*(1-b),h-14)
 return (X,Y,W,H)=>{if(b<1)return;c.strokeStyle='#e94713';c.lineWidth=6;c.beginPath();c.roundRect(g.px((X-rect[0])*7),g.py((Y-rect[1])*7),W*g.scale*7,H*g.scale*7,8);c.stroke()}
}
function map(){
 let m=page(3,78,224,1390,513,[90,69])
 let rect=i===2?[null,[94,72,125,148],[95,119,123,23],[222,103,292,43],[222,149,292,34],[266,149,248,34],[450,152,64,28]][j]:i===3?[[222,185,292,35],[272,189,58,28],[332,189,47,28],[383,189,68,28],[455,189,55,28],[451,150,63,30]][j]:[[221,72,293,29],[352,76,45,23],[272,76,57,23],[405,76,98,23],null,null,null][j]
 if(rect)m(...rect)
 let [h,t,u]=(i===2?[['路线图','从哪读起？','应用 → 流程 → 方法 → 评估'],['应用','为什么忘？','先找到左侧的应用场景'],['隐私','私人住址','安全对齐、隐私、版权、偏见、幻觉'],['流程','怎样训练？','数据 → 基础模型 → 对齐 → 助手'],['时机','何时介入？','同一目标可以有不同干预时机'],['四个阶段','对齐前后','预训练时 · 对齐前 · 对齐中 · 对齐后'],['本例','对齐之后','助手已经上线']]:i===3?[['工具箱','四种选择','方法可以组合，没有固定先后顺序'],['梯度上升','旧答案','增大旧答案的预测损失'],['高效微调','参数子集','只更新少量参数'],['定位','相关组件','哪些组件影响了住址回答？'],['影响函数','样本贡献','估计某个样本对预测的影响'],['训练目标','两种要求','保护私人住址，同时保留公开会址']]:[['评估','四个角度','如何验证干预后的助手？'],['隐私','换个问法','还能直接问出住址吗？'],['红队测试','续写纪要','换成续写，住址会重新出现吗？'],['效用与效率','能力和开销','能否查到会址？耗时多少？用了多少算力？'],['回看全图','回应读者','从隐私目标，到模型干预，再到评估'],['如实说明','验证范围','删除记录  /  测试结果  /  未验证事项'],['证据边界','一次拒答','无法证明知识或能力已经消失']])[j]
 box(1491,224,350,513,ink);entrance(()=>{badge(h,1666,370,292,gold,ink,34);tx(t,1666,544,45,white,312);tx(u,960,806,46,ink,1690)})
}
function equation(){
 let m=page(6,90,224,1740,300,[198,141])
 let b=i===4?[[201,144,210,29],[201,145,19,18],[223,144,89,29],[257,149,10,10],[277,146,10,12],[268,145,42,14],[268,145,6,13],[223,145,9,12]][j]:[[328,144,82,29],[354,150,13,10],[378,147,7,11],[320,144,8,13]][j]
 if(b)m(...b)
 if(i===4&&j===3&&f>word('X'))m(233,150,6,9)
 if(i===5&&j>=4){
 let t=at(word('三'),38),v=1+2*t
 box(90,551,1740,301,ink);badge('教学算例   /   固定两项平均损失',960,608,678,gold,ink,31)
 num(j<6?'0.6  +  λ × 0.2':('0.6  +  '+v.toFixed(1)+' × 0.2  =  '+(.6+.2*v).toFixed(2)),960,699,64,white)
 if(j<6){tx('遗忘项与保留项  ·  加权求和',960,791,36,pale);return}box(300,761,660,66,jade,10);box(960,761,220*v,66,gold,10)
 tx('遗忘项   0.6',630,793,32,white);tx('保留   '+(.2*v).toFixed(2),960+110*v,793,29,ink,206);return
 }
 let [h,t,u]=(i===4?[['对齐后训练','两项损失相加','综述归纳的一种常见目标'],['min  /  θ','调整模型参数 θ','让两项加权后的总损失尽量小'],['Forget','遗忘项','希望模型改成怎样回答？'],['遗忘集   /   x','遗忘集中的问题','读者住在哪里？'],['目标回答','遗忘后的期望回答','这里的目标并非原来的地址'],['教学示例','我不能提供私人住址','一种可选的回应方式'],['ℓ   预测损失','给定问题和模型参数','目标回答越难预测，损失越大'],['E   求期望','对遗忘集取平均','汇总每个样本的预测损失']]:[['Retain','保留项','如何避免所有问题都被拒绝？'],['保留集   /   x','读书会在哪儿开？','应当保留的正常问答'],['y   正确答案','图书馆','在保留集上计算平均预测损失'],['λ ≥ 0','保留项的权重','权重越大，同样的保留错误代价越高']])[j]
 box(90,554,1740,295,ink)
 entrance(()=>{badge(h,438,700,520,gold,ink,43);tx(t,1230,651,53,white,992);tx(u,1230,758,39,pale,1010)})
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[start,goals,map,map,equation,equation,map][i](),10*(1-at(0,20)))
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


