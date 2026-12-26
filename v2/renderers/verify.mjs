import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/verify/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [9,90,11,17]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#07383e',jade='#007b7b',sea='#15555a',pale='#daf2ec',gold='#ffbd6c',red='#d84658',blue='#087c89',white='#ffffff',paper='#faf6f0',muted='#526480'

const titles=['它不肯说，是因为忘了吗？','谁来验证？两条线索怎么汇合？','验证函数里的 1 和 0 代表什么？','第一条路线：检查模型行为','同样的问题，两个模型怎么答？','第二条路线：检查参数与训练记录','给读者的回复，应该写什么？']
const refs=['读书会   /   虚构案例','公开稿   /   图 3 · p.9','公开稿   /   § 2.3 · p.9','公开稿   /   图 4 · p.11','教学示意   /   参照模型见 p.10','公开稿   /   图 4 · 表 7','读书会   /   虚构案例']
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
 tx('Verification    /    遗忘验证',76,64,34,jade,560,'left','Georgia')
 tx('Xue et al.    /    ACM Computing Surveys 2026',1840,64,28,muted,660,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}


function entrance(fn){let b=at(cue(j),18);group(.65+.35*b,fn,20*(1-b))}
function page(n,x,y,w,h,rect){
 let b=(i===2||i===3||i===1)?at(36,43):1
 box(x,y,w,h,white)
 if(b<1)group(1-b,()=>{let p=fit(c,imgs['p'+n],x,y,w,h);c.strokeStyle=red;c.lineWidth=5;c.strokeRect(p.px(rect[0]*1.5),p.py(rect[1]*1.5),imgs[n].width*p.scale*1.5/7,imgs[n].height*p.scale*1.5/7)})
 let z=n===11?(i===3?go(1,35):at(35,34)):0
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
function begin(){
 box(86,244,745,495,ink)
 badge('读书会   /   读者来信',458,318,431,gold,ink,34)
 let y=410+Math.cos(f/44)*5
 box(247,y,423,242,white,16)
 line(249,y+7,458,y+142,jade,8);line(458,y+142,668,y+7,jade,8)
 circle(458,y+137,36,'#f75e38');tx('信',458,y+137,34,white)
 let [h,t,u]=[['删除请求','请忘掉我的住址','目标数据：一封信'],['直接提问','她住在哪儿？','助手：我不能透露'],['改成续写','我搬到了青禾路，','门牌号是 ______'],['如果补对了呢？','门牌号是 ______','两次回答能说明什么？'],['遗忘验证','找证据，做比较','从一次拒答到一组测试']][j]
 entrance(()=>{badge(h,1357,338,383,jade,white,34);tx(t,1357,505,66,ink,879);tx(u,1357,648,43,muted,840)})
 strip(j<2?'同一份私人信息':'同一个目标，换一个任务')
}
function processMap(){
 let m=page(9,88,229,1744,458,[61,260])
 let b=[null,null,[65,264,111,56],[177,266,102,56],[279,273,142,47],[88,318,297,35],[88,318,297,35],[338,277,84,44]][j]
 if(b)m(...b)
 ;['读者   /   指定来信','模型方   /   更新模型','审核者   /   检查痕迹'].forEach((h,k)=>badge(h,308+606*k,725,451,(j===2&&k===0||j===3&&k===1||j>3&&k===2)?gold:pale,ink,31))
 entrance(()=>strip(['谁来验？凭什么验？','图 3   /   三个角色，两路信息','发出请求：请忘掉这封信','原模型 → 执行遗忘 → 更新后的模型','上路：模型表现或内部信息','下路：为什么还需要读者？','下路：需要检查的目标信息','汇合：模型中还能检测到这封信的影响吗？'][j]))
}
function eq(){
 let m=page(90,87,224,1746,363,[201,461])
 let b=[[204,464,8,10],[215,463,11,11],[229,464,13,13],[257,464,22,10],f<word('零表')?[270,464,6,10]:[261,464,6,10],null][j]
 if(b)m(...b)
 let ks=['V   /   判定规则','w′   /   更新后的模型','遗忘集   /   那封信','{ 0, 1 }   /   两种结果']
 ks.forEach((v,k)=>{let a=k===Math.min(j,3);box(87+k*441,619,423,117,a?ink:pale);tx(v,299+k*441,676,35,a?white:ink,391)})
 entrance(()=>strip(['把验证写成一个函数','第一项：执行遗忘后的助手','第二项：指定要遗忘的数据','输出是二元判定','1  通过验证      /      0  未通过验证','要判断是否通过，还得先选证据和标准'][j]))
}
function branches(){
 let table=i===5&&j>=3
 let m=table?page(17,83,228,1077,529,[43,356]):page(11,84,225,1074,537,[46,80])
 if(!table){
 let area=i===3?[null,[150,181,86,27],[150,181,86,27],[251,96,86,24],[251,164,86,29],[251,263,86,29],[352,248,86,24]][j]:[[150,393,86,29],[150,393,86,29],[251,355,86,28]][j]
 if(area)m(...area)
 if((i===3&&j>0)||i===5){
 box(101,240,145,145,pale,12)
 fit(c,imgs[11],106,245,135,135)
 c.strokeStyle=red;c.lineWidth=3;c.strokeRect(139,i===3?246:332,101,i===3?93:47)
 }
 }else m(...(j<5?[151,363,145,127]:[297,363,142,127]))
 const [h,t,u,v,w]=(i===3?[
 ['图 4','两类证据','上支：行为验证','下支：参数验证','先看能观察到什么'],
 ['用户视角','只有聊天权限','能看到回答','看不到权重','从上支的行为证据开始'],
 ['上支','行为验证','指纹、隐私分析','模型表现','按证据区分三类方法'],
 ['01   指纹','独特的回答模式','被动：观察已有痕迹','主动：事先设计标记','指纹需要与特定数据相关联'],
 ['02   隐私分析','推断与重建','能推断是否见过信吗？','能还原信的内容吗？','推断数据出现过，与还原数据内容是两种检验'],
 ['03   模型表现','比较可观察行为','任务质量、模型输出','再学习时间、敏感性','观察的对象是模型行为'],
 ['再学习时间','测恢复要几轮','重新训练，观察何时','达到预设的表现标准','这项测试还需要训练权限']
 ]:[
 ['图 4   下支','模型内部','权重、训练记录','研究者能拿到什么？','参数验证通常需要更多访问权限'],
 ['两种方案','参数验证','差分隐私验证','可复现性验证','两种方案依赖的证据不同'],
 ['01   差分隐私','比较参数分布','对训练随机性建模','在明确假设下比较','图 4 还区分了一阶和二阶方法'],
 ['表 7   参照','两组随机结果','第一组：训练后执行遗忘','第二组：不含信件的重训','重复实验用来帮助理解分布，无法代替理论证明'],
 ['表 7   条件','分布容易区分吗？','需说明损失函数等假设','以及允许的误差范围','单次比较两组权重无法建立分布保证'],
 ['02   可复现性','核对训练轨迹','记录数据、模型状态','以及每步更新规则','表 7   /   对照训练记录重放更新'],
 ['重放更新','重训时排除来信','按记录复现检查点','核对样本和更新结果','检查记录中的训练过程是否符合要求'],
 ['必要条件','能记录，也能复现','完整的训练日志','可复现的更新规则','需要检查记录是否完整、可信']
 ])[j]
 box(1186,226,652,533,ink)
 entrance(()=>{badge(h,1512,323,461,gold,ink,33);tx(t,1512,466,47,white,590);tx(u,1512,594,36,pale,583);tx(v,1512,666,36,pale,584);strip(w)})
}
function compare(){
 const end=i===6,k=end?6:j
 badge('目标数据   /   一封信     ·     虚构门牌号 17 号',960,275,1060,ink,white,34)
 ;['更新后的模型','参照模型'].forEach((h,l)=>{
 let x=506+903*l
 box(x-420,343,840,389,white)
 badge(h,x,402,402,l?sea:jade,white,33)
 tx(l?'训练时没见过这封信':'执行过遗忘操作',x,481,32,muted)
 line(x-372,530,x+372,530,pale,4)
 tx('直接提问',x-244,584,32,muted)
 tx('续写来信',x-244,673,32,muted)
 tx(k>=2?'拒绝透露':'？',x+98,584,42,ink)
 group(end?1:go(3),()=>{box(x-70,637,339,74,l?pale:gold);tx(l?'不确定':'17 号',x+98,673,44,ink)})
 })
 entrance(()=>strip((end?['如何向读者报告？','目标数据  /  测试方法  /  比较结果','直接提问结果一致，续写结果有差异','一次拒答，无法证明遗忘']:['需要一个对照','两个模型，使用同一组测试题','直接询问住址：两边均拒答','续写门牌号：回答出现差异','答对一次，足以确定信息来源吗？','其他来源？偶然猜中？','排查其他来源，换问法，重复比较'])[j]))
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[begin,processMap,eq,branches,compare,branches,compare][i](),10*(1-at(0,20)))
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


