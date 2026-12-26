// Original explanatory diagrams after Dorna et al., NeurIPS 2025. Frame times follow English cues.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {fit} from '../paper-fit.mjs'
import {spawn} from 'node:child_process'
import {readFileSync,renameSync,writeFileSync} from 'node:fs'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
const chinese=process.argv[4]==='zh'
const root=chinese?'cache/zh/openunlearning/':'cache/bilingual/openunlearning/',rows=JSON.parse(readFileSync(root+'timeline.json'))
const assets={}
if(chinese)for(const n of [3,6,8])for(const stem of ['page','figure'])assets[stem+n]=await loadImage(root+stem+n+'.png')
const i=Number(process.argv[2]),F=process.argv[3],r=rows[i],cv=createCanvas(1920,1080),c=cv.getContext('2d')
const ink='#102f36',green='#007960',mint='#a6efd1',gold='#ffd555',red='#ca452d',paper='#faf8ef',white='#ffffff',pale='#e3eee7',grey='#456567',sea='#154b4a'
const titles=['谁排第一？','给遗忘指标打分','要忘掉哪些人？','同一个模型，两份成绩','谁学过这些资料？','把两组模型分开','哪些模型可以参加压力测试？','量化后，分数会反弹吗？','再学一遍，谁学得更快？','怎样给指标打总分？','三套基准，这次用哪套？','同一指标，两种表现','把隐私算进去']
const refs=['表 6、表 3    ·    p.38 / 9','图 1    ·    p.3','图 1    ·    p.3 / 5 / 24','图 1    ·    p.3','图 3a    ·    p.6 / 31','图 3a    ·    p.6','图 3b    ·    p.6 / 8','图 3b    ·    p.6 / 7','图 3b    ·    p.6 / 31','图 3、式 4    ·    p.6 / 8','表 1    ·    p.4 / 24','表 2    ·    p.8','表 6、表 3    ·    p.38 / 9']
let f,t,j
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x)),at=(n,d=28)=>ease((f-n)/d),cue=n=>r.subs[n][0],go=(n,d=28)=>at(cue(n),d)
const terms={last:'垫',privacy:'隐私',forget:'忘掉',cutoff:'分界线',four:'四比特',jumps:'上升'}
const word=(s,k=0)=>r.words.filter(([w])=>w.toLowerCase()===(chinese?terms[s]:s))[k][1]
function box(x,y,w,h,b,rad=20){c.fillStyle=b;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill()}
function dot(x,y,a,b){c.fillStyle=b;c.beginPath();c.arc(x,y,a,0,Math.PI*2);c.fill()}
function line(x,y,a,b,col=ink,w=4){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function tx(s,x,y,z=40,col=ink,align='center',max=1660,bold=true,font='Microsoft YaHei'){
 c.font=(bold?'bold ':'')+z+'px "'+font+'", Arial';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 c.fillText(String(s),x,y,max)
}
const num=(s,x,y,z,col=ink,align='center')=>tx(s,x,y,z,col,align,1660,true,'Arial')
function layer(a,fn,dy=0){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(0,dy);fn();c.restore()}
function arrow(x,y,X,Y,a=1,col=green){
 let dx=X-x,dy=Y-y,h=Math.hypot(dx,dy)
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));line(0,0,h-8,0,'#c4d3ce',6)
 if(a>.02){let v=h*a;line(0,0,v-4,0,col,7);line(v-14,-12,v,0,col,6);line(v-14,12,v,0,col,6)
 if(a<1)dot(v,0,9,gold)}
 c.restore()
}
function badge(s,x,y,w,b=ink,col=white,z=29){box(x-w/2,y-29,w,58,b,29);tx(s,x,y,z,col,'center',w-20)}
function node(x,y,w,a,b,lit=false){
 box(x-w/2,y-67,w,134,lit?ink:white,17)
 box(x-w/2+18,y-41,7,82,lit?gold:green,3)
 tx(a,x+7,y-18,38,lit?white:ink,'center',w-50)
 tx(b,x+7,y+32,25,lit?mint:grey,'center',w-42)
}
function base(){
 box(0,0,1920,1080,paper,0);box(0,0,1920,9,'#dae4da',0)
 box(0,0,1920*(r.start+f+1)/(rows.at(-1).start+rows.at(-1).n),9,green,0)
 tx('OpenUnlearning',85,60,33,green,'left',490,true,'Arial')
 tx('Dorna et al.    /    NeurIPS 2025',1830,58,27,grey,'right',780,false,'Arial')
 line(86,97,1834,97,'#ccdad1',2)
 tx(titles[i],83,164,61,ink,'left',1080)
 tx(refs[i],1832,164,31,grey,'right',620)
}
function book(x,y,z,col=green){
 c.save();c.translate(x,y);c.scale(z,z);box(-62,-78,124,156,col,10)
 box(-52,53,108,17,paper,7);line(-42,-76,-42,49,ink,5)
 box(-27,-50,68,37,paper,2);line(-16,-32,30,-32,ink,4);c.restore()
}
function grid(x,y,cols,n,step,color,progress=1){
 for(let k=0;k<n;k++){let a=clamp(progress*1.3-k/n*.3)
 if(a)box(x+(k%cols)*step,y+Math.floor(k/cols)*step,step*.79*a,step*.79*a,typeof color==='function'?color(k):color,Math.max(2,step/8))}
}
function original(n,duration,region){
 if(f>=duration)return
 const fade=1-at(duration-24,24)
 layer(fade,()=>{
  box(65,215,1790,663,paper,0)
  const left=fit(c,assets['page'+n],98,226,486,634)
  const [x,y,w,h]=region
  c.strokeStyle=red;c.lineWidth=3
  c.strokeRect(left.px(x*1.5),left.py(y*1.5),w*left.scale*1.5,h*left.scale*1.5)
  const g=at(0,44)
  const right=fit(c,assets['figure'+n],620+90*(1-g),235,1180,606)
  if(n===8)box(right.left,right.py(410),right.dw*at(40,35),45*right.scale,'#ffd55560',1)
  tx('论文原图   /   第 '+n+' 页',1208,862,25,grey)
 })
}
function locate(page,tag){
 if(chinese){
  if(page===3)original(3,cue(3)+8,[106,70,387,185])
  if(page===8)original(8,cue(2)-8,[140,130,332,180])
  return
 }
 let a=1-at(70,26);layer(a,()=>{
 box(94,242,1732,590,ink,24)
 box(318,278,384,499,paper,5)
 box(345,315,330,page===8?145:127,gold,5)
 tx(tag,510,376,42)
 for(let n=0;n<10;n++)line(354,492+n*22,n%4===3?573:663,492+n*22,'#cbd5cd',6)
 num(page,510,740,24)
 tx('OpenUnlearning',828,410,70,white,'left')
 tx('第 '+page+' 页    /    '+tag+'    ·    据原文重绘',830,528,44,mint,'left')
 line(832,622,832+670*at(0,62),622,gold,7)
 })
}
const methods=['GradDiff','AltPO','IdkDPO','NPO','RMU','SimNPO','UNDIAL','IdkNLL']
const rank=[7,3,6,5,1,0,2,4],before=['0.87','0.76','0.71','0.69','0.53','0.49','0.40','0.14'],after=['0.009','0.15','0.14','0.15','0.52','0.53','0.42','0.15']
function board(){
 let intro=i===0,change=intro?word('last')-23:word('privacy'),a=at(change,46),done=a>=.5
 box(90,243,838,603,ink,24)
 tx('TOFU   /   Llama 3.2  1B',145,302,31,mint,'left')
 if(intro){
 tx('GradDiff',146,420,94,white,'left')
 tx('第',154,581,62,white,'left');num(done?'8':'1',354,575,216,gold)
 tx('名',492,581,62,white,'left')
 tx(done?'同一批方法，为什么换了冠军？':'机器遗忘  /  八种方法同场比较',148,770,39,white,'left',722)
 }else{
 tx(done?'遗忘效果 ＋ 效用 ＋ 隐私':'遗忘效果 ＋ 效用',145,400,48,white,'left',730)
 if(j<2){tx('10 项指标',145,547,86,gold,'left');tx('4 项记忆  /  2 项效用  /  4 项隐私',145,722,35,white,'left')}
 else if(j<6){
 tx('GradDiff  隐私分',145,521,42,mint,'left');num('0.003',145,638,118,gold,'left')
 tx('越接近保留模型，隐私分越高',145,770,37,white,'left')
 }else{
 tx('SimNPO',145,535,79,gold,'left');tx('综合第一   /   0.53',145,633,49,white,'left')
 tx(j===8?'排名不能证明每条事实都已删除':'排名取决于计分规则',145,771,38,mint,'left',744)
 }
 }
 tx('名次',1035,261,26,grey);tx('遗忘方法',1150,261,26,grey,'left')
 tx(intro?'TOFU':done?'表 3  总分':'表 6  总分',1771,261,26,grey,'right')
 for(let k of [1,2,3,4,6,7,5,0]){
 let y=325+67*(k+(rank[k]-k)*a),focus=k===0,win=done&&k===5
 let bg=focus?gold:win?green:white,fg=win?white:ink
 layer((.3+.7*at(k*3,23))*(focus?1:1-.89*Math.sin(Math.PI*a)),()=>{
 box(981,y-28,841,57,bg,12);num((done?rank[k]:k)+1,1035,y,32,fg)
 tx(methods[k],1149,y,34,fg,'left')
 if(!intro)num(done?after[k]:before[k],1770,y,35,fg,'right')
 if(intro&&focus)dot(1760,y,9+3*Math.sin(t*5),ink)
 },(1-at(k*3,23))*14)
 }
}
function pipeline(){
 let a=at(87,30)
 node(282,361,370,'载入模型','Model loader',j<2)
 node(282,690,370,'整理数据','Data worker',j<2)
 arrow(470,359,676,459,a);arrow(470,686,676,552,a)
 node(870,503,370,'训练与遗忘','Trainer',j===2)
 arrow(1059,484,1283,349,at(119,30));arrow(1059,538,1283,688,at(119,30))
 node(1529,326,475,'直接评测','基准 × 指标',false)
 node(1529,687,475,'干预后复测','相同基准 × 相同指标',j>=3)
 line(1530,402,1530,610,green,4)
 badge('对照',1530,507,148,gold,ink)
 tx('图 1  /  工作流示意',869,762,31,grey)
 locate(3,'图 1')
}
function authors(){
 let split=at(word('forget'),38),all=go(3)
 box(92,240,1024,610,white)
 badge('Llama 3.2  1B',323,318,370);tx('TOFU  ·  按作者分组',1035,318,31,grey,'right')
 for(let k=0;k<200;k++){
 let x=170+k%20*44,y=405+Math.floor(k/20)*40
 let col=k<20&&split>.4?red:all>.5||j>=1?green:'#d1dfd9'
 layer(1,()=>book(x,y,0.206,col),k<20?-18*split:9*split)
 }
 box(1149,240,677,610,ink)
 let items=[['1B','模型参数规模'],['200','虚构作家'],['20','每位作家的问答数'],['4,000','完整微调问答'],['400','指定遗忘的问答'],['180','保留的作家']]
 num(items[j][0],1487,482,152,gold)
 tx(items[j][1],1487,626,49,white)
 tx(j===5?'180 位作家 × 20 条问答':j===4?'20 位作家 × 20 条问答':'模型与数据  /  图 1 示意',1487,754,32,mint)
}
function branches(){
 node(300,525,410,'遗忘后的模型','Unlearned LLM',true)
 arrow(509,497,740,355,at(8,46))
 node(956,343,417,'直接评测','TOFU  ×  M',j<2)
 arrow(1174,343,1398,343,go(1))
 node(1610,343,408,'干预前','同一指标 M',j===1||j===4)
 arrow(509,553,740,689,go(2));node(956,699,417,'压力测试','量化 / 再学习 / 探测',j===2)
 arrow(1174,699,1398,699,go(3));node(1610,699,408,'干预后复测','TOFU  ×  M',j>=3)
 layer(go(4),()=>{line(1610,420,1610,620,green,6);badge('比较分数',1610,520,256,gold,ink)})
}
function mini(){
 let a=i<6
 tx('图 3  /  示意',179,835,25,grey)
 for(let n=0;n<2;n++){
 let y=807+n*30,col=(a?0:1)===n?green:'#bfccc6'
 for(let k=0;k<3;k++){let x=292+76*k;box(x,y,40,19,col,5);if(k<2)line(x+40,y+10,x+76,y+10,col,3)}
 }
 tx(i<6?'上  ·  忠实性':'下  ·  稳健性',509,832,28,grey,'left')
}
function pools(){
 node(292,482,386,'同一起点','Llama 3.2  1B',j<=2)
 for(let k=0;k<2;k++){
 let y=343+286*k,g=go(k?5:3,42),col=k?red:green
 arrow(494,445+78*k,741,y,g,col)
 box(751,y-107,803,214,white)
 tx(k?'负池   −':'正池   +',796,y-39,37,col,'left')
 tx(k?'不含目标事实':j===4?'问答、改写或传记':'含目标事实',796,y+39,30,grey,'left')
 grid(1139,y-57,10,30,39,col,g)
 num('30',1666,y,87,col)
 }
 mini()
 if(f<cue(2)){let a=1-go(1,78);layer(a,()=>{box(90,222,1740,648,paper);overview(true)})}
}
function distribution(){
 let overlap=go(2,65),cut=at(word('cutoff')-12,42)
 box(91,240,1090,523,white)
 tx('目标知识得分 ↑',146,297,29,grey,'left')
 for(let k=0;k<2;k++){
 let cx=431+403*k
 for(let u=0;u<2;u++){
 for(let l=0;l<6;l++){
 let x=cx-111+l*45+u*9,y=378+u*177+Math.sin(l*4.7)*41
 if(k)y+=overlap*([47,78,151,3,93,21][l])*(u?-1:1)
 dot(x,y,19,u?red:green);tx(u?'−':'+',x,y-1,24,white)
 }}
 tx(k?'部分重叠':'完全分开',cx,689,38)
 }
 if(cut){c.setLineDash([13,10]);line(175,467,175+935*cut,467,ink,4);c.setLineDash([])}
 box(1219,240,605,522,ink)
 tx(j<3?'忠实性':'选择阈值',1521,347,54,white)
 tx(j<3?'AUC':'分类准确率',1521,479,j<3?93:58,gold)
 tx(j<3?'越接近 1，越能分开两组':'让分对的模型尽可能多',1521,598,34,mint)
 tx('＋ 学过      − 没学过    /    分布示意',1521,696,26,white)
 mini()
}
function filter(){
 node(308,476,418,'已学过目标资料','另一批模型',j===0)
 arrow(524,476,685,476,go(1))
 node(901,476,411,'多种遗忘方法','约 400 个候选模型',j===1)
 arrow(1116,476,1261,476,go(2))
 box(1277,246,543,480,ink)
 tx('两项都要满足',1548,325,37,mint)
 layer(.24+.76*go(2),()=>{tx('目标知识分数',1548,420,32,white);tx('≤ 判定阈值',1548,489,48,gold)})
 line(1341,548,1752,548,grey,3)
 layer(.24+.76*go(3),()=>{tx('效用下降 ≤ 20%',1548,633,47,gold)})
 mini()
}
function quant(){
 node(300,322,406,'压力测试','上支 · 量化',true)
 arrow(513,322,678,322,at(10,42))
 node(919,322,455,'权重量化','不接触目标问答',j===1)
 num('4 bit',636,537,109,green)
 for(let h=0;h<4;h++){box(393+h*126,638,103,90,at(word('four')+h*5,15)>.5?ink:'#bcd9cd');num([0,1,1,0][h],444+h*126,683,49,white)}
 box(1190,232,633,547,white)
 tx('若分数上升',1500,285,32,red)
 line(1310,666,1310,344);line(1310,666,1720,666)
 c.fillStyle='#ffe6d6';c.beginPath();c.moveTo(1314,350);c.lineTo(1314,661);c.lineTo(1706,350);c.fill()
 c.setLineDash([13,10]);line(1314,661,1706,350,grey,3);c.setLineDash([])
 tx('干预后',1261,321,25,grey);tx('干预前',1701,709,25,grey)
 let a=at(word('jumps')-24,55)
 line(1471,536,1471,536-a*139,red,6);dot(1471,536-a*139,15,red)
 tx('★',1601,432,37,ink);tx('★ 保留模型  /  条件示意',1474,739,26,grey)
 mini()
}
function relearn(){
 box(90,238,588,515,ink)
 tx('下支  /  再学习',384,312,37,mint)
 num('400',384,463,126,gold)
 tx('条目标问答',384,568,44,white)
 badge('同样的训练量  ·  1 轮',384,671,403,pale,ink)
 for(let k=0;k<2;k++){
 let y=365+247*k,a=k?go(3):1
 layer(.12+.88*a,()=>{
 arrow(680,459+k*62,828,y,a)
 box(839,y-105,979,209,white)
 tx(k?'保留模型':'遗忘模型',880,y-48,40,ink,'left')
 tx(k?'此前只学过其余 180 位':'此前做过遗忘处理',1766,y-47,29,grey,'right')
 let g=go(4,80),len=355*g+(k?0:375*go(5,86))
 box(880,y+9,783,40,pale,9)
 if(len)box(880,y+9,len,40,k?green:red,9)
 tx('Δ',1736,y+27,38,k?green:red)
 })
 }
 tx('比较分数增量  /  假设情形，无实测刻度',1801,831,27,grey,'right')
 mini()
}
function overview(start=false){
 for(let k=0;k<2;k++){
 let active=start?k===0:j===0||j===3?k===1:k===0,y=362+k*306
 box(94,y-125,1729,248,active?ink:white)
 let fg=active?white:ink,accent=active?gold:green
 tx(k?'稳健性':'忠实性',276,y-29,51,accent)
 tx(k?'Robustness':'Faithfulness',276,y+41,27,fg)
 tx(k?'候选模型':'基础模型',616,y,36,fg)
 for(let h=0;h<2;h++){
 let yy=y-51+102*h
 arrow(725,y-18+36*h,907,yy,1,accent)
 tx((k?['量化','再学习']:['含目标事实','无目标事实'])[h],1048,yy,34,fg)
 arrow(1192,yy,1362,y-18+36*h,1,accent)
 }
 tx(k?'比较干预前后':'检验区分能力',1583,y,40,fg)
 }
 tx(start?'两个问题  /  两组独立实验':'两级调和平均   ·   量化与再学习 → 稳健性     /     忠实性与稳健性 → 总分',962,842,32,green)
}
function benchmarks(){
 for(let k=0;k<3;k++){
 let x=361+599*k
 box(x-264,238,528,365,k?white:ink)
 book(x,344+7*Math.sin(t*2+k),.82,k?green:gold)
 tx(['TOFU','MUSE','WMDP'][k],x,467,57,k?ink:gold)
 tx(['虚构作家','新闻与书籍','多学科选择题'][k],x,548,33,k?grey:mint)
 }
 tx(['框架支持  13 种方法    /    16 项评测    /    3 套基准','本次实验   ·   TOFU  forget10','测试题改写   ·   换个问法检查记忆','新增留出数据   ·   用于隐私对照'][j],960,737,47,ink)
}
function rouge(){
 box(90,242,634,598,ink)
 tx('12 项指标  /  以 ROUGE 为例',407,326,33,mint)
 tx('ROUGE',407,472,99,gold)
 tx('回答与参考答案的文字重合',407,597,38,white)
 tx('指标综合第一  ·  ES  0.85',407,752,32,mint)
 box(751,242,1073,598,white)
 tx('稳健性得分',814,315,39,ink,'left');tx('两项独立测试，越高越好',1765,315,28,grey,'right')
 for(let k=0;k<2;k++){
 let y=460+k*202,col=k?red:green,a=go(2+k,62)
 tx(k?'再学习':'量化',817,y-41,37,col,'left')
 box(815,y,912,51,pale,10)
 if(a>0){box(815,y,912*(k?.48:.93)*a,51,col,10);num(k?'0.48':'0.93',1723,y-47,59,col,'right')}
 }
 tx('0',822,774,28,grey);tx('1',1720,774,28,grey)
 locate(8,'表 2')
}
function draw(frame){
 f=frame;t=f/60;j=r.subs.findLastIndex(([s])=>s<=f)
 base();c.save();c.translate(0,12*(1-at(0,19)))
 ;[board,pipeline,authors,branches,pools,distribution,filter,quant,relearn,()=>overview(),benchmarks,rouge,board][i]()
 if(chinese&&i===4)original(6,cue(2)+30,[136,72,330,206])
 c.restore()
 bilingualCaption(c,r.subs,f,ink)
 if(f)box(110,1047,1700*f/r.n,5,gold,2)
}
if(F==='still'){
 for(let n=0;n<r.subs.length;n++){
 let s=r.subs[n][0],end=r.subs[n+1]?.[0]??r.n
 draw(Math.round(s+(end-s)*.78))
 let small=createCanvas(768,432);small.getContext('2d').drawImage(cv,0,0,768,432)
 writeFileSync(root+'still-'+i+'-'+n+'.png',small.toBuffer('image/png'))
 }
}else{
 const p=spawn(F,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vcodec','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',root+i+'.part.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(p,'close')
 for(let n=0;n<r.n;n++){draw(n);if(!p.stdin.write(Buffer.from(cv.data())))await once(p.stdin,'drain')}
 p.stdin.end();if((await done)[0])throw Error('encode')
 renameSync(root+i+'.part.mp4',root+i+'.mp4')
}
