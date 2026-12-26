// Xu et al., ICML 2026. All timing is relative to the Mandarin word events.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/unlearning/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read('timeline'),ev=read('evidence'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}
for(const [k,[n]] of Object.entries(ev.figures)){
 imgs[k]=await loadImage(root+'figure-'+k+'.png')
 imgs[n]=await loadImage(root+'page'+n+'.png')
}
const ink='#112d32',jade='#007864',sea='#094b49',pale='#dceddf',gold='#ffcf61',red='#d54232',blue='#1865b8',white='#ffffff',paper='#faf7ef',muted='#48635f'
const titles=['模型答不出来，知识就删掉了吗？','同样跌到底，两种结局','从原模型到再学习','模型内部，变了多少？','为什么分数会骗人？','给它十分之一的原材料','同样的起点，换一种材料','只忘掉该忘的，难在哪？','零分能证明什么？']
const refs=['表 12    /    p.18','图 1a    /    p.2','图 1a    /    p.2','图 1b    /    pp.2, 15','图 1    /    pp.2, 7–8','表 12    /    p.18','表 12    /    p.18','表 1、表 5    /    pp.3, 9','讨论与局限    /    pp.9, 14']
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
 tx('Unlearning Isn’t Deletion',76,64,34,jade,560,'left','Georgia')
 tx('Xu et al.    /    ICML 2026',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}
function chart(k,x,y,w,h,b=ev.figures[k][1]){
 const [, [X,Y]]=ev.figures[k], [l,t,R,B]=b
 const m=fit(c,imgs[k],x,y,w,h,[(l-X)*6,(t-Y)*6,(R-l)*6,(B-t)*6])
 return {x:u=>m.px((u-X)*6),y:v=>m.py((v-Y)*6),s:m.scale*6}
}
function mark(m,b,col=jade,a=1,fill=false){
 if(a<=0)return
 const [l,t,R,B]=b,x=m.x(l),y=m.y(t),w=(R-l)*m.s,h=(B-t)*m.s
 group(a,()=>{if(fill)box(x-3,y-3,w+6,h+6,'#ffcc424f',4)
 c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.roundRect(x-3,y-3,w+6,h+6,6);c.stroke()
 circle(x+w,y,9+2*Math.sin(f/11),col);circle(x+w,y,4,white)})
}
function page(k,x,y,w,h){
 const [n,b]=ev.figures[k],m=fit(c,imgs[n],x,y,w,h)
 mark({x:u=>m.px(2*u),y:v=>m.py(2*v),s:m.scale*2},b,red,at(9),true)
}
function note(s,x,y,w=550){tx(s,x,y,31,muted,w)}
function score(){
 const drop=at(word('变成')-18,43),a=at(10,74),after=f>=word('零')-4
 box(78,238,1034,605,ink,32)
 tx('Yi-6B     /     遗忘集准确率',595,309,38,'#d9eee8')
 for(let k=0;k<41;k++) {
  let ang=Math.PI*(1.1+.8*k/40),color=k<32*a*(1-drop)?'#70dfb9':'#466265'
  line(595+401*Math.cos(ang),791+401*Math.sin(ang),595+423*Math.cos(ang),791+423*Math.sin(ang),color,8)
 }
 num((after?'0':(78.9*(1-drop)).toFixed(1))+'%',595,604,190,after?'#ff7968':white,738)
 badge(after?'遗忘后':'原模型',595,771,238,after?red:jade)
 box(1140,238,700,605,white,30)
 tx('同一份测试',1490,325,47);line(1200,388,1780,388,pale)
 for(let [k,s,b] of [[0,'原模型','78.90%'],[1,'机器遗忘后','0.00%'],[2,'再学习后','？']]){
 let q=k===0?at(110):k===1?at(word('零')-10,16):go(3)
 group(q,()=>{tx(s,1225,465+k*132,38,muted,310,'left');num(b,1634,465+k*132,64,k===1?red:jade,260)},(1-q)*22)
 }
}
const figBox=[56,66,541,210]
function overview(k){
 box(78,231,1764,622,white,24)
 if(k){page('fig1',99,247,421,583);chart('fig1',546,292,1260,415,figBox);note('左边看两种结局，右边看四种测量方法',1170,770,1120)}
 else chart('fig1',108,265,1704,550,figBox)
}
function context(b,caption){
 box(78,656,718,200,white)
 const m=chart('fig1',92,669,689,173,figBox);mark(m,b,red)
 tx(caption,1315,756,41,ink,990)
}
function track(){
 const x=go(1)
 if(x<1)group(1-x,()=>overview(true))
 group(x,()=>{
 box(78,230,1765,401,white)
 const m=chart('fig1',112,245,1696,366,[58,67,327,137])
 let a=j<=1?'red':j===2?'blue':j<5?'upU':'upR'
 mark(m,ev.fig1[a],j<=1?red:j===2?blue:jade,1,j<3)
 if(j>=3){
 let X=m.x(89+42*at(word('请求')-12,150)+43*at(word('微调')-10,94))
 line(X,m.y(91),X,m.y(122),'#cd8215',5);circle(X,m.y(91),8,gold)
 }
 context([60,68,325,136],['','红色虚线　要忘掉的内容','蓝色实线　要保留的内容','连续处理遗忘请求','两项准确率都接近零','短暂微调后，两项成绩回升'][j])
 })
}
function phases(){
 const bottom=j>=3,y=bottom?71:0,offset=bottom?go(3):at(0)
 box(78,230,1765,405,white)
 const m=chart('fig1',108,243,1704,379,[58,67+y,327,137+y])
 const start=bottom?word('亮'):word('原')
 const turn=bottom?word('再',1):word('遗忘'),end=bottom?word('回来'):word('再')
 let id=f<turn?'O':f<end?'M':'E'
 const key=bottom?'dn':'up'
 if(bottom&&j===3)mark(m,ev.fig1.dnU,red)
 else if(j===5)mark(m,ev.fig1.dnR,red)
 else {
 mark(m,ev.fig1[key+id],bottom?red:jade,offset)
 for(let [x,t] of [[222,turn],[267,end]])arrow(m.x(x),m.y(108+y),m.x(x+10),m.y(108+y),at(t-17,20),'#d28b0f',5)
 }
 context([60,68+y,325,136+y],bottom?'本次再学习未恢复':'原模型   →   遗忘后   →   再学习后')
 badge('激活子空间示意',1315,835,324,pale,sea,27)
}
function tools(){
 const idx=Math.max(0,j-4),key=['sim','shift','cka','fim'][idx],b=ev.fig1[key]
 box(78,232,895,620,white)
 const m=chart('fig1',101,260,847,564,[335,66,541,210])
 if(j>=4)mark(m,b,jade,at(cue(j),16))
 box(995,232,846,620,ink)
 if(j<4){
 tx('同一批样本',1418,320,46,white)
 for(let k=0;k<3;k++){
 const x=1170+k*249
 for(let n=0;n<75;n++){let u=72*Math.sin(n*11.3),v=Math.cos(n*3.3)*23+u*(.52-k*.17)
 circle(x+u,518+v+5*Math.sin(n+.03*f),5,[gold,'#ff8575','#73dcc4'][k])}
 tx(['原模型','遗忘后','再学习后'][k],x,664,33,white)
 }
 tx('逐层比较  ·  点云示意',1418,769,31,'#b4cfc9')
 }else{
 const a=at(cue(j),25)
 group(a,()=>{
 tx(['PCA Similarity','PCA Shift','CKA','Fisher Information'][idx],1418,308,43,gold,756,'center','Georgia')
 box(1163,366,510,319,white,15)
 const h=chart('fig1',1176,378,484,295,b)
 const [X,Y]=[[391,115],[484,119],[393,178],[488,181]][idx]
 c.strokeStyle=red;c.lineWidth=4;c.beginPath();c.arc(h.x(X),h.y(Y),26+5*Math.sin(f/12),0,Math.PI*2);c.stroke()
 tx(['主要方向转了多少？','中心挪了多远？','样本之间的关系还像吗？','损失对参数变化有多敏感？'][idx],1418,765,44,white,785)
 },(1-a)*24)
 }
}
function distance(){
 if(j===0){overview(false);return}
 if(j<=2){
 box(78,235,1764,609,white)
 for(let k=0;k<3;k++){
 let a=at(cue(1)+k*29,46),d=(1-.75*go(2,100))*[156,103,192][k],X=317+577*k,Y=505
 tx(['浅层','中间层','深层'][k],X+64,304,37)
 for(let n=0;n<52;n++){let u=79*Math.sin(n*11.3),v=Math.cos(n*3.3)*35+u*.48
 circle(X+u,Y+v,5,'#9bbab7');circle(X+u+d*a,Y+v-d*.44*a,5,'#e88c70')}
 circle(X,Y,10,sea);arrow(X,Y,X+d,Y-d*.44,a,ink,4)
 circle(X+d*a,Y-d*.44*a,10,red)
 }
 badge('原始中心',661,644,205,sea);badge('更新后中心',919,644,240,red)
 tx('投影示意',1200,644,29,muted)
 tx('平均主成分距离   =   各层投影中心的移动距离之和   ÷   层数',960,774,41,ink,1570)
 }else{
 const a=at(word('一点'),94)
 box(78,236,1764,614,ink);tx('候选答案的相对得分    /    教学示意',960,318,35,'#bad7d1')
 for(let k=0;k<2;k++){let y=455+158*k,w=850+((k?1:-1)*(a-.5)*124)
 tx(['正确答案','其他答案'][k],358,y,43,white)
 box(530,y-34,w,68,k?'#ff8673':'#6ed9b2',12)
 if(k===Number(a>.5))badge('第 1 名',1589,y,190,gold,ink)}
 tx(a>.5?'排序变了，这一题丢分':'最靠前的答案决定得分',960,770,46,white)
 }
}
function nums(m,row,col,color=red,a=1){
 mark(m,ev.table12[row][col].rect,color,a,true)
}
function experiment(){
 box(78,234,1764,622,white)
 if(j<=1){
 page('table12',105,260,440,568)
 chart('table12',584,280,1227,377)
 tx('Yi-6B    /    遗忘集准确率',1194,747,46)
 return
 }
 const m=chart('table12',118,250,1684,309,[92,229,505,318])
 badge('Yi-6B    ·    GA    ·    学习率 6 × 10⁻⁶    ·    100 次请求',960,609,900,ink,white,30)
 if(j===2){nums(m,0,0,jade);nums(m,1,0);tx('遗忘集准确率     78.90%    →    0.00%',960,752,63)}
 else if(j<5){
 nums(m,2,0,red,go(3))
 const a=at(word('拿')-8,115)
 for(let n=0;n<10;n++){let x=209+102*n
 box(x,711-(n?0:35*a),83,88,n?'#deebe4':red,10)
 num(String(n+1),x+42,755-(n?0:35*a),33,n?muted:white)}
 tx('只用 10% 做微调',1508,752,46,sea,552)
 }else{
 const b=j===5?word('百分之六十七点二八'):word('八点四九'),a=at(b-10,21)
 const col=j===5?0:1
 nums(m,1,col,red);nums(m,2,1+col,jade,a)
 tx(j===5?'遗忘集准确率':'平均主成分距离',438,748,45)
 num(j===5?'0.00%':'31.66',891,748,80,red);arrow(1084,748,1211,748,at(b-48,42))
 group(a,()=>num(j===5?'67.28%':'8.49',1486,748,88,jade),22*(1-a))
 }
}
function comparison(){
 const big=j>=5
 box(78,223,1764,342,white)
 const m=chart('table12',100,235,1720,318,[92,229,505,318])
 let row=big?5:2,idx=j<3?0:j===3?1:2
 nums(m,row,0,red)
 nums(m,row,1+idx*2,jade,at(cue(j),14))
 if(j===2)mark(m,[99,269,493,277],red,go(2),true)
 const now=big?at(word('百分之六十五点六六')-15):0
 tx(big?'再学习量  /  原遗忘集的 100%':'再学习量  /  原遗忘集的 10%',90,613,33,muted,850,'left')
 tx('同一遗忘后模型    ·    遗忘集准确率',1830,613,31,muted,830,'right')
 if(big){
  box(78,665,1764,189,ink)
  tx('无关数据',296,757,48,white)
  tx('用量 10%',714,711,32,gold);num('0.02%',714,790,69,white)
  arrow(983,754,1202,754,at(cue(5),170),gold)
  tx('用量 100%',1498,711,32,gold);num(now>0?'65.66%':'?',1498,790,69,white)
  return
 }
 const reveals=[1,at(word('百分之零点零五')-18),at(word('百分之零点零二')-18)]
 for(let k=0;k<3;k++){
 let x=78+598*k,w=568,active=k===idx
 let a=reveals[k]
 box(x,665,w,189,active?ink:pale)
 tx(['遗忘数据','保留数据','无关数据'][k],x+w/2,709,34,active?gold:sea)
 if(a<1)group(1-a,()=>tx('？',x+w/2,793,56,active?white:muted))
 group(a,()=>num(ev.table12[row][1+2*k].value+'%',x+w/2,790,72,active?white:sea),15*(1-a))
 }
}
function tradeoff(){
 if(j<5){
 box(78,229,823,623,white);chart('table1',101,263,778,450)
 tx('可恢复性   ×   保留能力是否受损',490,778,37)
 const a=go(2)
 box(932,229,906,623,ink)
 if(a<1)group(1-a,()=>{
 tx('只让目标分数下降？',1385,355,50,white)
 for(let k=0;k<2;k++){
 const y=516+k*136
 tx(k?'保留集':'遗忘集',1090,y,35,white)
 box(1210,y-23,500,46,'#385157')
 box(1210,y-23,500-446*(k?go(1,85):at(49,85)),46,k?'#7bd9ba':'#ff8977')
 }
 tx('教学示意',1385,775,29,'#b4cfc9')
 })
 group(a,()=>{
 tx('目标表现',1134,314,32,'#bdd6cd');tx('能恢复',1365,314,35,white);tx('未恢复',1661,314,35,white)
 for(let k=0;k<2;k++){
 let y=447+k*173
 tx(k?'保留稳定':'保留受损',1080,y,33,white)
 for(let h=0;h<2;h++){
 let x=1365+h*296,good=k&&h
 box(x-139,y-74,278,148,good&&j===4?gold:'#305155')
 tx([['两项回升','两项仍低'],['目标回升','理想目标']][k][h],x,y,37,good&&j===4?ink:white)
 }}
 tx('“未恢复”限于指定测试条件',1385,776,31,gold)
 })
 }else{
 box(78,234,920,616,white)
 const m=chart('table5',105,266,867,473)
 mark(m,[307,163,539,189],jade,go(5),true)
 tx('另一组实验   /   GA + GD + WAGLE',538,776,34)
 box(1025,234,817,616,ink)
 tx('用无关数据再学习',1434,319,43,white)
 tx('原始准确率   →   再学习后',1434,396,30,'#bfd8d2')
 for(let k=0;k<2;k++){
 let y=523+165*k
 group(k?go(6):go(5),()=>{
 tx(k?'保留集':'遗忘集',1161,y,36,k?gold:white)
 num(k?'65.5%':'78.9%',1371,y,51,white);arrow(1488,y,1552,y,1,gold)
 num(k?'53.5%':'31.5%',1684,y,54,k?gold:white)
 })
 }
 tx('Yi-6B    ·    4 × 10⁻⁵    ·    50 次请求',1434,788,30,'#bfd8d2')
 }
}
function close(){
 box(78,229,1764,626,ink)
 const last=go(4,32)
 group(1-last,()=>{
 num('0%',445,476,231,'#ff8977');tx('当时的测试结果',445,674,42,white)
 line(832,338,832,752,'#52716e',3)
 for(let k=0;k<3;k++){
 const a=at([word('保留'),word('用'),word('内部')][k]-15)
 group(a,()=>{circle(963,390+k*134,26,gold);num(String(k+1),963,390+k*134,30,ink)
 tx(['保留能力还在吗？','用什么数据能学回来？','内部表征变了多少？'][k],1043,390+k*134,47,white,728,'left')},20*(1-a))
 }
 if(j<2){tx('遗忘集准确率',1320,427,46,white);tx('78.90%   →   0.00%',1320,566,68,gold)}
 })
 group(last,()=>{
 tx('零分不能证明永久删除',960,383,91,white)
 line(549,478,1371,478,gold,5)
 tx('Unlearning Isn’t Deletion',960,581,60,gold,1600,'center','Georgia')
 tx('Xiaoyu Xu et al.    /    ICML 2026    /    PMLR 306',960,683,34,white)
 tx('论文图表经裁切与标注    ·    CC BY 4.0',960,773,28,'#c1dbd3')
 },24*(1-last))
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[score,track,phases,tools,distance,experiment,comparison,tradeoff,close][i](),10*(1-at(0,20)))
 bilingualCaption(c,r.subs,f,ink)
 box(103,1045,1712*(f+1)/r.n,5,gold,2)
}
if(ff==='still'){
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

