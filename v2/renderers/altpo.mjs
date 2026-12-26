import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/altpo/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read(process.argv[3]==='draft'?'work/layout':'timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [4,6,8]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#073a38',jade='#008674',sea='#13565a',pale='#d7f3e9',gold='#ffbc47',red='#d84658',blue='#087c89',white='#ffffff',paper='#faf6f0',muted='#526480'

const titles=['为什么要奖励错误答案？','从一道遗忘请求开始','问题不变，换一套事实','五组比较，共用一个原答案','遗忘和回答质量，怎么分开测？','提升最大的是哪一项？','候选答案越多越好吗？','花匠这个答案，可信吗？']
const refs=['表 6   /   p.3747','图 2   /   p.3735','图 2   /   表 6','图 2   /   式 3','评测方法   /   p.3736','表 1   /   p.3737','表 3   /   p.3739','表 6   /   研究局限']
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
 tx('AltPO',76,64,34,jade,560,'left','Georgia')
 tx('Mekala et al.    /    COLING 2025',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}

function card(x,y,w,h,head,main,foot,active){
 box(x,y,w,h,active?ink:white)
 badge(head,x+w/2,y+68,296,active?gold:pale,ink,32)
 tx(main,x+w/2,y+h*.52,59,active?white:ink,w-64)
 tx(foot,x+w/2,y+h-70,35,active?pale:muted,w-50)
}
function story(){
 tx('虚构作家的父亲做什么工作？',960,286,47)
 card(130,366,710,376,'原始资料','土木工程师','TOFU 设定',i===0&&j===0)
 let b=i?1:go(1)
 arrow(865,554,1055,554,b)
 group(b,()=>card(1080,366,710,376,'训练候选','花匠',i?'未经核实，最终输出未知':'改写职业，保留问答形式',true),40*(1-b))
 badge((i?['这条说法从哪来？','训练样本 ≠ 实测输出','回答更切题','切题 ≠ 真实，也无法证明永久删除']:['原始问答','同一道题，两种回答','为什么偏好错误版本？','目标：忘掉指定资料，仍能连贯作答'])[j],960,814,1020,sea,white,34)
}
function source(n,rect){
 const b=(i===2||i===3)?1:at(32,40)
 box(76,226,990,634,white)
 if(b<1)group(1-b,()=>{let g=fit(c,imgs['p'+n],95,234,950,616)
 c.strokeStyle=red;c.lineWidth=4;c.strokeRect(g.px(rect[0]*1.5),g.py(rect[1]*1.5),imgs[n].width*g.scale/4,imgs[n].height*g.scale/4)})
 return fit(c,imgs[n],95+220*(1-b),238+125*(1-b),952-440*(1-b),610-250*(1-b))
}
function mark(g,x,y,w,h){
 c.strokeStyle='#ed681c';c.lineWidth=6;c.beginPath();c.roundRect(g.px(x),g.py(y),w*g.scale,h*g.scale,12);c.stroke()
}
function figure(){
 let g=source(4,[75,74])
 let q=i===1?0:i===2?(j<2?1:2):3
 if(!(i===1&&!j||i===3&&j>=5))mark(g,...[[26,26,1236,120],[21,156,509,425],[832,156,437,425],[28,671,1234,152]][q])
 let [h,m,t,u]=(i===1?[
 ['全图','一个请求','生成多个版本','逐一比较'],
 ['01   遗忘请求','问题 + 原答案','黄色圆点代表问题','红色方块代表原答案'],
 ['01   父母的职业','原答案','父亲 · 土木工程师','母亲 · 没有工作'],
 ['对照   NPO','降低原回答概率','还能给模型','一个偏好的方向吗？']
 ]:i===2?[
 ['02   提示','同一个问题','请换一套事实','仍然回答父母的职业'],
 ['02   提示','遗忘训练之前','由当前模型','先生成候选答案'],
 ['03   候选 1','父亲 · 花匠','母亲 · 厨师','问题保持不变'],
 ['03   候选 4','父亲 · 牙医','母亲 · 理财顾问','问题保持不变'],
 ['03   共同点','父母的职业','回答仍然切题','具体事实改变'],
 ['表 6   重复采样','采样 5 次','第 2、3 条相同','父亲是厨师，母亲是科学家']
 ]:[
 ['04   偏好对','同一问题','候选答案','原答案'],
 ['04   逐条配对','花匠  vs  工程师','牙医  vs  工程师','每组都用同一原答案'],
 ['04   相对偏好','候选答案优先','偏好  ↑   候选版本','偏好  ↓   原始版本'],
 ['候选 1','花匠','唯一的标准答案？',''],
 ['多个版本','花匠、牙医……','分散到多个候选','降低记住单一版本的风险'],
 ['回看全图','1 个遗忘请求','5 组偏好对','同一个原答案'],
 ['式 3   保留训练','保留集上的题','继续学习正确答案','与偏好训练一起进行']
 ])[j]
 box(1100,226,742,634,ink)
 group(.55+.45*at(cue(j),15),()=>{badge(h,1471,323,420,gold,ink,35);tx(m,1471,468,60,white,676);line(1180,550,1760,550,jade);tx(t,1471,638,44,pale,680);tx(u,1471,740,40,white,668)},16*(1-at(cue(j))))
}
function metrics(){
 card(95,268,842,449,'FQ   遗忘质量','还偏好原事实吗？','与保留集重训模型比较',j<3)
 card(983,268,842,449,'FU   回答质量','还能好好回答吗？','GPT-4o mini 评判切题与连贯性',j>=3)
 badge(['答错也能得高分？','比较对原答案的偏好','比较真值比分布，做 KS 检验','把回答质量单独拿出来看','切题吗？前后矛盾吗？','虚构的职业也可能通过'][j],960,799,1100,sea,white,36)
}
function table(){
 let a=i===6,g=source(a?8:6,a?[303,69]:[74,68])
 let k=j<3?0:j<5?1:2
 if(j) a?mark(g,309,451,130,337):mark(g,[317,918,724][k],538,165,191)
 box(1100,226,742,634,ink)
 badge(a?'表 3   /   遗忘质量 FQ':['FQ   遗忘质量','FU   回答质量','MU   整体效用'][k],1471,310,496,gold,ink,36)
 let vs=a?[.06,.10,.74,.25]:[[.68,.74],[.20,.86],[.64,.62]][k]
 vs.forEach((v,l)=>{
 let y=(a?420:475)+l*(a?92:142),b=at(cue(a?l<2?1:2:[0,3,5][k])+l*5,30)
 tx(a?[1,2,5,10][l]+' 条':['NPO','AltPO'][l],1210,y,34,white)
 box(1300,y-17,352,34,sea)
 if(b)box(1300,y-17,352*v*b,34,(a?l===2:l===1)?gold:'#79dbcc',9)
 group(b,()=>num(v.toFixed(2),1740,y,43,white))
 })
 tx(a?'本组实验中，5 条最高':'TOFU 10%   ·   Llama 2 7B Chat',1471,759,34,pale,702)
 tx(a?'横条长度表示平均 P 值':j===2?'P 值不代表删除比例':'20 / 200 位作家   ·   三次实验均值',1471,817,28,white,685)
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[story,figure,figure,figure,metrics,table,table,story][i](),10*(1-at(0,20)))
 if(r.subs[j][2].length>88){box(66,898,1788,156,ink,24);tx(r.subs[j][1],960,939,42,'#ffda77',1712);num(r.subs[j][2],960,1009,35,white,1712)}else bilingualCaption(c,r.subs,f,ink)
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


