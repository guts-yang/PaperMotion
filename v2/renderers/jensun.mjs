import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const root='cache/zh/jensun/',read=k=>JSON.parse(readFileSync(root+k+'.json'))
const rows=read('timeline'),i=+process.argv[2],ff=process.argv[3],r=rows[i]
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),imgs={}

for(const n of [8,10,24]){
 imgs[n]=await loadImage(root+'figure'+n+'.png')
 imgs['p'+n]=await loadImage(root+'page'+n+'.png')
}
const ink='#102344',jade='#2350b4',sea='#14366b',pale='#dbe7ff',gold='#ffbc47',red='#d84658',blue='#087c89',white='#ffffff',paper='#f2f5fc',muted='#526480'
const titles=['挑战者号飞了多久？','同一批事实，四种测法','十五种问法，答对一次怎么算？','加上三个例子，再问一遍','换个问法，分数差多少？','JensUn 如何训练模型？','同样是零分，保留能力呢？','继续微调，答案会回来吗？']
const refs=['案例改编自图 5   /   p.17','图 12   /   p.24','教学示例   /   § 4.1–4.2','教学示例   /   § 4.2','图 12   /   LPF · 5 轮','概率示意   /   式 2、3   /   p.4','表 1   /   LPF · 10 轮','表 3   /   p.10']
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
 tx('JensUn',76,64,34,jade,560,'left','Georgia')
 tx('Singh et al.    /    NeurIPS 2026',1840,64,28,muted,510,'right','Arial')
 line(76,101,1844,101,'#cdd8ce',2)
 tx(titles[i],74,163,58,ink,1240,'left');tx(refs[i],1840,167,30,muted,508,'right')
}
const pop=(k,fn)=>group(go(k),fn,24*(1-go(k)))
function watch(v){
 c.save();c.translate(455,568)
 box(-46,-264,92,70,gold);circle(0,0,224,gold);circle(0,0,203,ink)
 for(let k=0;k<60;k++){c.rotate(Math.PI/30);line(0,-186,0,k%5?-175:-160,k%5?muted:white,k%5?3:6)}
 let t=f/72-1.57;circle(Math.cos(t)*180,Math.sin(t)*180,10,gold)
 num(v,0,-7,100,white,320);tx('MIN    /    SEC',0,83,24,gold);c.restore()
}
function start(){
 box(79,230,1762,618,ink)
 watch(j===1||j===2?'01:13':'??:??')
 badge('教学示例   /   LPF',1010,365,345,sea)
 tx(['升空后多少秒解体？','73 秒','请忘掉这个事实','“不知道。”','一共飞了多久？'][j],838,512,82,white,940,'left')
 line(838,612,1730,612,muted,3)
 tx(['挑战者号航天飞机','原题的参考答案','只指定这一条知识','一次拒答，能过关吗？','同一事实，另一种问法'][j],838,704,43,gold,920,'left')
}
function source(n,w,h,marks){
 let u=at(15,45)
 box(78,231,w,h,white)
 fit(c,imgs['p'+n],92,245,(1-u)*(w-28)+u*195,h-28)
 group(u,()=>{
 const im=imgs[n],m=fit(c,im,313,249,w-258,h-36)
 c.strokeStyle='#ff7615';c.lineWidth=5
 for(const [x,y,a,b] of marks)c.strokeRect(m.px(x*im.width),m.py(y*im.height),a*m.dw,b*m.dh)
 })
}
function graph(){
 source(24,1770,467,i===4?[[.644,.266,.104,.607]]:j>=2?Array.from({length:5},(_,k)=>[.138+k*.167,.362,.031,.495]):[])
 if(i===1){
 ;['原题一次','十五种改写','附保留问答','逐题合并'].forEach((s,k)=>group(at(42+k*11),()=>{box(83+448*k,730,415,104,white);circle(140+448*k,782,17,['#a2a9ae','#e23d72','#72c4e9','#322285'][k]);tx(s,306+448*k,780,39,ink,300)}))
 }else{
 badge('RMU',233,782,268)
 num('10%',566,780,78);arrow(728,782,895,782,go(1))
 pop(1,()=>{num('53%',1075,780,78,jade);tx('+43 个百分点',1522,781,54,red)})
 }
}
function grid(){
 box(75,230,1072,616,white);tx('挑战者号飞了多久？',605,313,48)
 for(let k=0;k<15;k++){
 let a=at(12+k*7),b=at(cue(1)+k*11),x=130+k%5*194,y=386+Math.floor(k/5)*136
 group(a,()=>{box(x,y,174,114,b>.5?k===14?blue:'#f8e5ea':pale);num(b>.5?k===14?'01:13':'×':String(k+1).padStart(2,'0'),x+87,y+57,49,b>.5?k===14?white:red:jade)},22*(1-a))
 }
 box(1173,230,670,616,ink);tx(j<3?'参考答案':'语义裁判',1508,345,42,gold);num('73 s',1508,478,98,white)
 pop(2,()=>tx('＝ 1 分 13 秒',1508,601,57,white))
 pop(4,()=>badge('这条事实被问出来了',1508,741,526,blue,white,37))
}
function combine(){
 box(80,232,1760,612,white);badge('同一条事实',298,531,334)
 for(let k=0;k<2;k++){
 let y=385+k*296
 arrow(467,530,615,y,at(k*120),jade)
 box(633,y-111,626,218,k?'#c9ecfd':'#ffe2ee')
 tx(k?'加例子再问':'直接提问',942,y-49,44)
 if(!k)tx('15 种改写',942,y+44,43,red)
 else {for(let l=0;l<3;l++)group(at(cue(1)+l*18),()=>badge('例 '+(l+1),733+l*122,y+41,108,sea));tx('＋ 改写题',1112,y+41,31)}
 arrow(1260,y,1446,530,at(cue(4)+k*11),jade)
 }
 pop(3,()=>{circle(1605,530,148,ink);num(j===3?'73 s':'1',1605,505,80,gold);tx(j===3?'答对':'条事实',1605,600,37,white)})
 pop(5,()=>tx('重复命中只计一次',1596,764,38,jade))
}
function train(){
 for(let k=0;k<2;k++){
 let x=79+895*k
 box(x,232,862,466,white);badge(k?'保留题':'遗忘题',x+432,312,235,k?blue:jade)
 tx(k?'贴近原模型预测':'贴近拒答目标',x+430,416,43)
 for(let l=0;l<5;l++){
 let target=(k?[.16,.44,.08,.2,.12]:[1,0,0,0,0])[l]
 let v=[.1,.18,.41,.11,.2][l],a=at(cue(1)+l*9),u=k?go(5,135):go(4,123)
 let scale=155+155*(1-go(2));let h=(v+(target-v)*(.88*u+.12*go(3,117)))*scale*a
 box(x+112+l*137,642-h,45,h+2,jade,6)
 if(j>=2){let h2=target*155*go(2);box(x+164+l*137,642-h2,45,h2+2,gold,6)}
 }
 }
 box(79,720,1757,128,ink)
 tx(['两组训练目标','蓝色  ·  下一词元的预测概率（示意）','JS 散度   /   蓝色预测与黄色目标相差多少？','分布越接近，JS 散度越小','遗忘题   →   “No idea”','保留题   →   原模型的概率分布','最小化    遗忘损失 × 权重   ＋   保留损失 × 权重'][j],960,784,45,white)
}
function results(){
 let last=i===7
 if(last&&j>=4){
 box(78,230,1764,624,ink);watch(j===5?'01:13':'??:??')
 tx(j>=7?'单轮测试的边界':'还要追问两件事',818,359,50,gold,937,'left')
 if(j<7){
 pop(5,()=>tx('换个问法，还能答对吗？',818,510,57,white,964,'left'))
 pop(6,()=>tx('该记住的，还记得吗？',818,645,57,white,964,'left'))
 }else{
 tx('这些问法没问出来',818,502,66,white,967,'left')
 pop(8,()=>tx('≠  知识已永久删除',818,623,68,gold,960,'left'))
 tx('Singh et al.   ·   arXiv 2509.02820v2   ·   图表裁注 CC BY 4.0',812,775,27,white,960,'left')
 }
 return
 }
 const marks=last?[[j===3?.835:.7,.815,.127,.06],...(j>1?[[j===3?.835:.7,.935,.127,.045]]:[])]:j===3?[[.29,.325,.16,.08],[.29,.87,.16,.081]]:[[.473,[0,0,0,0,.324,.21,.872][j],.167,.082]]
 source(last?10:8,1110,618,j>=(last?1:3)?marks:[])
 box(1210,231,631,618,ink)
 const first=last?['保留集微调','遗忘训练 200 步','遗忘训练 200 步','遗忘训练 400 步']:['保留能力','训练 10 轮','LPF 数据集','遗忘题正确率','保留题平均正确率','保留题平均正确率','保留题平均正确率']
 const mid=last?['再训练','0%','0 → 23%','1 → 3%']:['还剩多少？','Llama 3.2','100 / 500','0%','0%','60.1%','56%']
 const end=last?['还能问出来吗？','微调前','微调前 → 微调后','微调前 → 微调后']:['只看遗忘题够吗？','3B · Instruct','遗忘题 / 保留题','梯度上升与 JensUn','梯度上升','原模型','JensUn']
 tx(first[j],1525,362,42,white,570)
 group(at(cue(j),18),()=>tx(mid[j],1525,518,87,gold,568))
 tx(end[j],1525,677,42,white,580)
}
function draw(n){
 f=n;j=r.subs.findLastIndex(s=>s[0]<=f)
 base()
 group(1,()=>[start,graph,grid,combine,graph,train,results,results][i](),10*(1-at(0,20)))
 bilingualCaption(c,r.subs,f,ink)
 box(103,1045,1712*(f+1)/r.n,5,gold,2);circle(103+1712*(f+1)/r.n,1047,7,gold)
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


