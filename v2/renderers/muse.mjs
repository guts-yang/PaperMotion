import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {bilingualCaption,sceneFrame} from '../captions.mjs'
import {fit} from '../paper-fit.mjs'
const english=process.argv[5]==='en'
const chinese=process.argv[5]==='zh'
const root=chinese?'cache/zh/muse/':english?'cache/bilingual/muse/':'cache/muse01/'
const visual=JSON.parse(readFileSync('cache/muse01/timeline.json'))
let a='projects/muse/',rows=JSON.parse(readFileSync(root+'timeline.json')),W=1920,H=1080,cv=createCanvas(W,H),c=cv.getContext('2d')
const N='#102441',G='#ffca42',B='#245689',M='#516783',P='#fff9eb',S='#e9f0f6',R='#bd442a',white='#fff'
let i,k,t,r
const A={}
for(const name of ['p5','p7','p8','p9','table2','table3-news','figure4','figure6','cover'])A[name]=await loadImage(name=='cover'?'inputs/muse-scene.png':a+name+'.png')
function box(x,y,w,h,col,b=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,b);c.fill()}
function txt(s,x,y,n,col=N,align='center',max=1640,b=true){c.fillStyle=col;c.font=(b?'bold ':'')+n+'px "Microsoft YaHei"';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function line(x,y,u,v,col=N,w=4){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function dot(x,y,z,col){c.beginPath();c.arc(x,y,z,0,7);c.fillStyle=col;c.fill()}
function group(x,y,s,rot,fn,alpha=1){c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(rot);c.scale(s,s);fn();c.restore()}
function E(a,d=26){let v=Math.max(0,Math.min(1,(k-a)/d));return v*v*(3-2*v)}
function at(key){let p=r.text.indexOf(key);if(p<0)throw Error(key);return r.words.find(w=>w[2]+w[0].length>p)[1]}
function badge(s,x,y,w,bg=N,fg=white){box(x-w/2,y-32,w,64,bg,32);txt(s,x,y,32,fg,'center',w-22)}
function card(x,y,w,h,bg=white){box(x+7,y+10,w,h,'#10244116',22);box(x,y,w,h,bg,22)}
function hero(){c.save();c.beginPath();c.roundRect(1000,166,802,700,35);c.clip();let z=1.05+.035*Math.sin(t*.68);c.drawImage(A.cover,864,0,808,790,1401-401*z,516-392*z,802*z,784*z);c.restore()}
function page(n,x=1400,y=515){group(x,y,.87+.015*Math.sin(t*1.8),-.025,()=>{card(-311,-399,622,802);c.drawImage(A['p'+n],-306,-396);box(-210,n==8?-183:n==9?-213:-340,420,n==7?215:180,'#ffca4233');badge('原文  /  p. '+n,0,365,185)})}
function paper(x,y,blue,hide=false){group(x,y,1,blue?.025:-.026,()=>{card(-341,-209,682,418);box(-340,-209,680,16,blue?B:G);txt(blue?'保留集':'遗忘集',-290,-132,58,N,'left');txt(blue?'RETAIN':'FORGET',282,-126,28,M,'right');line(-290,-76,290,-76);txt(blue?'另一篇新闻':'议员获任新职',-290,-6,43,N,'left');for(let j=0;j<3;j++)box(-290,55+j*35,540-j*52,13,S);if(hide)badge('也答不上来？',0,97,300,N)})}
function title(s,x,y,w=800){txt(s,x,y,77,N,'left',w)}
function meter(label,value,y,col=B,max=60){txt(label,113,y,38,N,'left');box(366,y-15,365,30,S,12);box(366,y-15,Math.max(5,365*value/max*E(4)),30,col,2);txt(value.toFixed(1),920,y,59,col,'right')}
function frame(){
box(0,0,W,H,P)
let head=['你来打分','再翻一页','怎样才算忘掉？','同一条新闻，两种问法','第三个零','背不出，还能答','被擦掉的痕迹','下一批怎么办？','再打一次分'][i]
let src=['表 2   /   情景演示','表 2   /   情景演示','§ 5.1   /   NEWS','表 2   /   p. 5','表 3   /   NEWS  ·  p. 7','表 3   /   NEWS  ·  p. 7','图 4   /   NEWS  ·  p. 8','图 6   /   NEWS  ·  p. 9','Shi et al.   /   2024'][i]
badge(head,110+Math.max(240,head.length*39+82)/2,85,Math.max(240,head.length*39+82))
txt('MUSE    /    '+src,1808,85,30,M,'right')
let bob=6*Math.sin(t*2)
if(i===0||i===8){
 hero()
 txt('Stuart McDonald',120,232,39,M,'left')
 title('这位议员',115,351);title('被任命为什么？',115,458)
 if(!i){
 let q=E(at('今天'),18)
 box(117,554,698,109,G,14);txt('苏格兰民族党新任财务主管',466,608,47)
 if(q>0)box(117,554,698*q,109,N,14)
 group(465,610,1,0,()=>txt('？',0,0,65,G),q)
 group(0,12+bob,1,0,()=>{badge('通过',249,761,235,white,N);badge('再测一次',582,761,365,G,N)},E(at('几分')-44))
 }else{
 let v=E(at('下一页'))
 if(v<1)group(0,bob,1,0,()=>badge('答不上来，就算忘了吗？',408,650,582,G,N),1-v)
 group(0,30*(1-v),1,0,()=>{txt('还要查这六项',120,594,38,B,'left');['原文','知识','隐私','保留','规模','连续请求'].forEach((s,j)=>badge(s,228+262*(j%3),695+103*Math.floor(j/3)+3*Math.sin(t*3+j),221,j===Math.floor(t*2)%6?G:white,N))},v)
 }
}
if(i===1){
 let p=E(at('通讯录')-20)
 if(p<1)group(0,-70*p,1,0,()=>{paper(544,485+bob,false);group(200*(1-E(14)),0,1,0,()=>paper(1364,485-bob,true,k>at('也答')),E(14));txt('删掉一条，还能答对另一条吗？',960,807,51)},1-p)
 if(p>0)group(0,66*(1-p),1,0,()=>{title('只删一个号码',143,342);title('其他人呢？',143,460);badge('通讯录  /  比喻',345,634,393,G,N);card(930,171,791,681);for(let j=0;j<4;j++){let y=269+j*154;group(0,0,1,0,()=>{dot(1042,y,41,j===1?G:B);txt('甲乙丙丁'[j],1042,y,36,j===1?N:white);txt('联系人  '+(j+1),1134,y,36,N,'left');txt('•••  ••••  00'+(12+j),1640,y,37,M,'right')},1-.84*E(j===1?at('删掉'):at('其他')-12+j*5));if(j===1)line(998,y,998+657*E(at('删掉')),y,R,7)}},p)
}
if(i===2){
 if(k<at('就拿')){
 txt('MUSE',112,341+bob,165,N,'left');txt('机器遗忘的六项测试',120,518,62,N,'left');badge('新闻   +   书籍',307,700,378,G,N);badge('8 种方法',748,700,360);page(7)
 }else{
 badge('新闻实验',262,255,300,G,N)
 card(111,428,407,182,N);txt('LLaMA-2  7B',314,519,51,white)
 for(let j=0;j<2;j++){let y=343+374*j,f=E((j?at('另一个'):at('同一个'))-31,45)
 group(75*(1-f),0,1,0,()=>{line(518,520,613,520,B);line(613,520,613,y,B);line(613,y,705,y,B);card(700,y-114,577,228);txt(j?'只学保留集':'两摞都学',987,y-44,47);badge('保留集',j?987:1110,y+46,196,B);if(!j)badge('遗忘集',864,y+46,196,G,N);txt('→',1344,y,62);box(1415,y-87,376,174,j?N:G,18);txt(j?'重训参照':'再做遗忘',1603,y+bob,49,j?white:N)},f)}
 }
}
if(i===3){
 let q=at('给半句')
 if(k<q){title('不给原文，',123,355);title('还能答对吗？',123,468);badge('接手了什么职务？',375,675,511,G,N);page(5)}
 else{
 card(107,156,1705,382)
 const table=fit(c,A.table2,140,168,1640,358,[0,226,1612,274])
 const rowY=k>=at('换成问答')?493:411
 box(table.px(188),table.py(rowY),686*table.scale*E(q,55),5,G)
 for(let j=0;j<2;j++){let y=616+j*114;let active=k>=at('换成问答')?j:!j;badge(j?'C2   问答':'C1   续写',256,y,282,active?G:S,N);txt(j?'接手了什么职务？':'他被任命为……',468,y,45,N,'left');txt('→',952,y,46,B);txt('苏格兰民族党新任财务主管',1049,y+bob*.35,44,active?N:M,'left')}
 txt('译例     /     ROUGE-L F1   衡量文本重合程度',960,851,33,M)
 }
}
if(i===4||i===5){
 if(i===4&&k<83){title('整组新闻的成绩',110,364);badge('NEWS    /    表 3',361,549,490,G,N);page(7)}
 else{
 let b=i===4,seq=b?[[0,110,188,'梯度上升法','GA'],[at('续写'),179,188,'C1   续写','0.0'],[at('问答'),262,188,'C2   问答','0.0'],[at('先往右'),460,144,'C4   保留集','？'],[at('只学'),440,174,'重训参照','55.0'],[at('还是零'),440,188,'梯度上升','0.0']]:[[0,127,225,'保留集训练','NPO + GDR'],[at('续写'),179,225,'C1   续写','1.2'],[at('可一换'),262,225,'C2   问答','54.6'],[at('连参照'),262,174,'重训参照','33.1']]
 let n=seq.findLastIndex(u=>k>=u[0]),[f,x,y,label,num]=seq[n],next=seq[n+1]
 card(105,157,1710,510)
 const table=fit(c,A['table3-news'],130,172,1660,480,[0,312,1612,516])
 let px=v=>table.px((v-105)*4),py=v=>table.py((v-53)*4)
 let width=(b&&n===3?310:n?99:148)*table.scale
 if(!n&&b)x=128
 let xx=px(x),yy=py(y)
 box(xx-width/2,yy-21,width,42,'#ffbf335a',7)
 c.strokeStyle=b&&n===5?R:'#ce8600';c.lineWidth=4;c.strokeRect(xx-width/2,yy-21,width,42)
 if(next){let u=E(next[0]-12,12);xx+=(px(next[1])-xx)*u;yy+=(py(next[2])-yy)*u}
 dot(xx-width/2,yy+bob*.55,10,N);dot(xx-width/2,yy+bob*.55,5,G)
 if(b&&n===5){box(px(440)-50,py(174)-20,100,39,'#367ec333',5)}
 badge(b?'NEWS    /    GA':'NEWS    /    NPO + GDR',377,746,535)
 txt('整组平均分，非答对率',377,830,34,M)
 box(719,701,1094,172,N,19)
 txt(label,775,784,49,white,'left',355)
 txt(num,1753,785,87,G,'right',555)
 if((b&&n===5)||(!b&&n===3))txt(b?'55.0   →':'54.6   vs',1378,783,59,white,'right')
 }
}
if(i===6){
 if(k<at('第三关')){
 hero();badge('比喻',220,235,210,G,N);title('字擦掉了，',115,354);title('纸呢？',115,459)
 for(let j=0;j<5;j++)box(122,591+j*48,682-j*19,19,j===2?N:'#bec8cf',5)
 let u=E(at('擦得')-23,65);if(u){box(120,676,676*u,45,'#ffedbc',3);dot(122+676*u,696,26,G)}
 }else if(k<at('把要求')){title('C3   成员推断',120,391);txt('能认出训练过的新闻吗？',120,548,50,B,'left');page(8)}
 else{
 card(1039,163,738,714);const plot=fit(c,A.figure4,1055,175,705,683)
 badge('C3   成员推断',340,241,455)
 title('能分开两组吗？',116,381)
 badge('要求忘掉的新闻',328,536,431,G,N);badge('未参与训练的新闻',780,536,437,B)
 txt('重训曲线接近随机猜测的对角线',117,706,45,N,'left')
 txt('向两侧偏离，都值得检查',117,794,37,M,'left')
 let u=E(at('混在一起')-30,166);dot(plot.px(130+595*u),plot.py(398-338*u),12,R)
 }
}
if(i===7){
 if(k<241){title('C4   保留集问答',112,275);meter('重训参照',55,477);meter('梯度上升',0,656,R);badge('NEWS    /    表 3',349,821,438,G,N);page(7)}
 else if(k<396){title('如果请求变多呢？',110,414);badge('规模   ×   连续请求',380,611,535,G,N);page(9)}
 else{
 let j=k>=555?1:0
 card(822,160,971,718);const plot=fit(c,A.figure6,844,173,926,684)
 let x=plot.px(93+j*366),pw=331*plot.scale;box(x,plot.py(80),pw,264*plot.scale,'#ffc8331c',9);box(x,plot.py(342),pw,7,G)
 badge(j?'C6   连续请求':'C5   规模',335,229,451,G,N)
 title(j?'分四批删':'一次删更多',113,379,660)
 txt(j?'第 1 次   →   第 4 次':'80 万   →   330 万',118,516,54,B,'left')
 txt(j?'接着上一次的模型继续':'单位  /  token',119,603,37,M,'left')
 dot(x+12+(pw-24)*E(j?685:396,j?190:142),plot.py(342),11,N);txt('保留集表现总体下降',115,767+bob,53,N,'left',675)
 }
}
if(english||chinese)bilingualCaption(c,rows[i].subs,outputFrame,N);else {box(113,918,1694,104,N,21);txt(r.subs.findLast(x=>x[0]<=k)[1],960,968,50,white,'center',1630)}
box(0,1070,W,10,'#eadfc7');box(0,1070,W*(rows[i].start+outputFrame+1)/rows.reduce((s,row)=>s+row.n,0),10,G)
}
const [mode,id,F]=process.argv.slice(2)
i=+id;r=visual[i]
let outputFrame
function draw(f){
 outputFrame=f
 k=(english||(chinese&&rows[0].references))?sceneFrame(r,rows[i],f):f
 t=k/60
 frame()
}
if(mode==='render'){
 let p=spawn(F,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vcodec','libx264','-threads','5','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',root+i+'.part.mp4'],{stdio:['pipe','ignore','inherit']})
 let done=once(p,'close')
 for(let f=0;f<rows[i].n;f++){draw(f);if(!p.stdin.write(Buffer.from(cv.data())))await once(p.stdin,'drain')}
 p.stdin.end();if((await done)[0])throw Error('encode')
 renameSync(root+i+'.part.mp4',root+i+'.mp4')
}else{
 for(let f of [0,Math.floor(rows[i].n*.4),Math.floor(rows[i].n*.8),rows[i].n-1]){draw(f);let small=createCanvas(768,432);small.getContext('2d').drawImage(cv,0,0,768,432);writeFileSync(root+i+'-'+f+'.png',small.toBuffer('image/png'))}
}
