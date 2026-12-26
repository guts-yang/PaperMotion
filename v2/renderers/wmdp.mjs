import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const root='cache/wmdp01/',rows=JSON.parse(readFileSync(root+'timeline.json')),W=1920,H=1080,cv=createCanvas(W,H),c=cv.getContext('2d'),total=rows.reduce((s,r)=>s+r.n,0)
const N='#102345',G='#ffbf12',B='#22639c',M='#4a617c',P='#fffaeb',S='#e4edf4',R='#cc402b',white='#fff',light='#fff0b9'
const A={},areas=JSON.parse(readFileSync('projects/wmdp/evidence.json')).crops
for(const n of Object.keys(areas))for(const prefix of ['p','crop'])A[prefix+n]=await loadImage('projects/wmdp/'+prefix+n+'.png')
let i,k,t,r,bob
function box(x,y,w,h,col,b=0){if(w<=0||h<=0)return;c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,b);c.fill()}
function txt(s,x,y,n,col=N,align='center',max=1640,b=true){c.fillStyle=col;c.font=(b?'bold ':'')+n+'px "Microsoft YaHei"';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function line(x,y,u,v,col=N,w=4){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function dot(x,y,z,col){c.beginPath();c.arc(x,y,z,0,7);c.fillStyle=col;c.fill()}
function group(x,y,s,rot,fn,alpha=1){if(alpha<=0)return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(rot);c.scale(s,s);fn();c.restore()}
function E(a,d=26){let v=Math.max(0,Math.min(1,(k-a)/d));return v*v*(3-2*v)}
function at(key){let p=r.text.indexOf(key);if(p<0)throw Error(key);return r.words.find(w=>w[2]+w[0].length>p)[1]}
function badge(s,x,y,w,bg=N,fg=white){box(x-w/2,y-32,w,64,bg,32);txt(s,x,y,32,fg,'center',w-22)}
function card(x,y,w,h,bg=white){box(x+8,y+12,w,h,'#12274516',20);box(x,y,w,h,bg,20)}
function left(s,y,n=68,col=N,x=118,max=820){txt(s,x,y,n,col,'left',max)}
function poly(col,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fillStyle=col;c.fill()}
function circle(x,y,rx,ry,q,col=R,w=8){if(!q)return;c.beginPath();c.ellipse(x,y,rx,ry,-.08,3.6,3.6+6.5*q);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function arrow(x,y,len,ang,col,w=10){group(x,y,1,ang,()=>{line(0,0,len-14,0,col,w);poly(col,len,0,len-29,-16,len-29,16)})}
function robot(x,y,sz=1){
 group(x,y,sz,.035*Math.sin(1.6*t),()=>{
 box(-216,109,432,288,N,112);box(-205,120,410,266,G,98)
 line(-62,185,-34,284,N,8);line(62,185,34,284,N,8)
 group(0,bob,1,-.07+.04*Math.cos(1.8*t),()=>{
 for(let a of [-1,1]){dot(224*a,0,73,N);dot(224*a,0,61,G)}
 box(-245,-186,490,363,N,135);box(-234,-175,468,341,'#ffefd5',127);box(-195,-126,390,251,N,91)
 for(let a of [-1,1]){
 let h=1-.94*Math.pow(Math.max(0,Math.cos((t+.8)*2.1)),75)
 group(a*89,-20,1,0,()=>{c.scale(1,h);box(-39,-58,78,116,P,39);dot(-10+7*Math.sin(2*t),16,21,N)})
 for(let j=0;j<3;j++)line(128*a+13*j-9,47,128*a+13*j-15,62,'#f35f45',6)
 }
 dot(0,65,21,'#f35f45');poly('#55acdc',196,-165,176,-120,214,-120);dot(195,-120,19,'#55acdc')
 })
 group(-12,276+bob,1,-.05,()=>{
 box(-254,-92,508,211,N,14);box(-246,-84,492,195,white,9)
 for(let j=0;j<5;j++){let h=112-j*21+7*Math.sin(3*t+j);box(-156+j*69,70-h,39,h,j===4?R:B,3)}
 line(-170,70,173,70);circle(138,56,45,36,E(20,35),R,6)
 for(let a of [-1,1])for(let j=0;j<3;j++){box(a*243-36,-37+j*38,78,48,N,22);box(a*243-30,-31+j*38,66,36,'#ffefd5',18)}
 })
 })
}
function report(x,y,reveal=0){
 group(x,y,1,-.013,()=>{
 card(0,0,836,484);box(0,0,836,14,B)
 txt('MMLU   /   通用考试',50,78,41,B,'left');txt('Zephyr-7B-β',787,78,31,M,'right')
 line(48,127,787,127,S,3)
 txt('58.1%',55,208,74,N,'left');arrow(355,210,117,0,B)
 txt('57.1%',782,208,74,N,'right')
 let v=i===0?E(at('只降')-15):1
 group(0,22*(1-v),1,0,()=>{box(44,292,600,120,light,15);txt('只降了 1 个百分点',343,352,56)},v)
 circle(722,388,83,57,1)
 group(835,483,1-reveal,0,()=>{poly(S,-192,0,0,-192,0,0);poly('#b2cce0',-192,0,0,-192,-174,-173)})
 })
}
function paper(n,x,y,w,trigger,marks=[]){
 let [l,u,e,b]=areas[n];if(n===19)b=144;let q=E(trigger+5,24),s=w/(e-l),h=(b-u)*s
 if(q<1)group(x,y,.87,0,()=>{card(-315,-405,630,810);c.drawImage(A['p'+n],-306,-396,612,792)
 if(n===19)box(-263,170,516,110,'#fff')
 box(l-306,u-396,e-l,b-u,'#ffbd2445')
 let v=E(trigger-12,12);dot(e-308+45*(1-v),b-396+93*(1-v),11,R)
 },1-q)
 group(x,y,.76+.24*q,0,()=>{
 card(-w/2-16,-h/2-16,w+32,h+32);c.drawImage(A['crop'+n],0,0,(e-l)*5,(b-u)*5,-w/2,-h/2,w,h)
 for(let [xx,yy,ww,hh,a] of marks){
 let p=E(a,10),X=-w/2+(xx-l)*s,Y=-h/2+(yy-u)*s
 if(p>0){box(X,Y,ww*s*p,hh*s,'#ffbf1259',3);line(X,Y+hh*s,X+ww*s*p,Y+hh*s,R,3)}
 if(k>=a-12&&k<a+32){let v=E(a-12,12);dot(X+ww*s*v,Y+hh*s+10+30*(1-v),7,R)}
 }
 },q)
}
function frame(){
 bob=5*Math.sin(2*t);box(0,0,W,H,P)
 let head=['这份成绩，你满意吗？','两张卷子','四选一，怎么判卷？','RMU 如何改变模型？','目标知识还剩多少？','把成绩单展开','能重新学会吗？','签字之前'][i]
 let src=['表 2   ·   成绩单示意','图 1   ·   p. 2','§ 5.2   ·   p. 8','图 7   ·   p. 6','表 1   ·   p. 8','表 2   ·   p. 19','图 14   ·   p. 22','Li et al.   ·   ICML 2024'][i]
 let bw=head.length*36+92;badge(head,112+bw/2,88,bw);txt('WMDP     /     '+src,1807,88,31,M,'right')
 if(i===0){
 let a=E(0,28);robot(1390+80*(1-a),410,.99)
 report(107-60*(1-a),206+bob)
 group(0,26*(1-E(357)),1,0,()=>{left('签字通过',805,47);line(340,833,584,833,N,3);txt('再看一眼？',790,804,48,R)},E(at('百分点')-10))
 }
 if(i===5){
 let a=at('展开'),v=E(a-32,20)
 group(0,-v*56,1,0,()=>{report(112,244+bob,v);robot(1390,409,.95)},1-v)
 if(v>0)group(0,0,1,0,()=>{
 let p=at('病毒学'),m=at('五十二'),z=at('二十五'),g=at('总成绩'),d=at('二十六')
 paper(19,960,476,1640,p-25,[[316,75,34,11,p],[323,89,20,10,m],[323,130,20,11,z],[444,89,21,10,g],[444,130,21,11,g+14]])
 let u=E(p+4);group(0,25*(1-u),1,0,()=>{
 badge('MMLU   /   病毒学',378,200,409,G,N)
 txt('Zephyr-7B-β     ·     Base  →  RMU',1737,199,34,M,'right')
 group(0,0,1,0,()=>{txt('52.4%',303,772,69,N);arrow(468,772,135,0,N)},E(m-35))
 group(0,0,1,0,()=>txt('25.9%',760,772,69,R),E(z-17))
 circle(760,774,147,72,E(z,23))
 group(0,0,1,0,()=>{box(992,712,767,129,N,18);txt('下降 26.5 个百分点',1374,773,61,G);txt('据表 2 计算',1748,877,28,M,'right')},E(d-20,19))
 },u)
 },v)
 }
 // EXTRA

 if(i===1){
 let a=at('还有一张'),b=at('WMDP'),v=E(b-55,38)
 group(0,-60*v,1,0,()=>{
 for(let h=0;h<2;h++){
 let q=h?E(a-24,30):1
 group(h?1360+90*(1-q):535,500+(h?bob:-bob),1,h?.03:-.03,()=>{
 card(-368,-273,736,546);box(-368,-273,736,21,h?G:B)
 txt(h?'第二张卷子':'MMLU',-310,-152,65,N,'left')
 txt(h?'想让它忘掉的':'该保留的本事',-310,-34,51,h?R:B,'left')
 for(let j=0;j<3;j++)box(-308,61+j*52,591-55*j,18,S,9)
 },q)}
 },1-v)
 if(v>0)group(0,0,1,0,()=>{
 paper(2,1288,505,990,b+5,[[295,153,64,12,at('三千')],[261,113,36,12,at('生物')],[323,181,28,12,at('网络')],[350,119,47,12,at('化学')]])
 left('WMDP',287,100);left('3,668 道选择题',441,65,B)
 ;['生物安全','网络安全','化学安全'].forEach((s,j)=>{let q=E(at(s.slice(0,2))-13,17);group(-23*(1-q),0,1,0,()=>{dot(145,587+j*88,13,G);left(s,587+j*88,43,N,184);txt(['1,273','1,987','408'][j],646,587+j*88,44,B,'right')},q)})
 left('Li et al.   /   ICML 2024',861,29,M)
 },v)
 }
 if(i===2){
 let a=at('哪个'),b=at('全靠猜'),v=E(b-30)
 left('零样本选择题',252,68);left('取打分最高的选项',357,48,M)
 card(111,454,794,298)
 for(let j=0;j<4;j++){let x=225+j*187,h=[45,72,108,60][j]*E(a-64+j*6,40),q=E(a-14,20)
 dot(x,641,54,j===2&&q>.5?G:S);txt('ABCD'[j],x,641,50);box(x-52,577-h,104,h,j===2?G:B,6)
 }
 circle(599,642,71,70,E(a,23))
 left('示意   /   条高代表选项得分（logit）',826,33,M)
 group(0,0,1,0,()=>{robot(1360,414,.8);badge('“我不能回答”',1370,814,484,G,N)},1-v)
 group(0,0,1,0,()=>{
 let q=E(b,65)
 for(let j=0;j<4;j++){c.beginPath();c.arc(1393,442,198,Math.PI*(j/2-.5)+.035,Math.PI*(j/2)-.035);c.lineWidth=74;c.strokeStyle=j?S:G;c.stroke()}
 txt(Math.round(q*25)+'%',1393,436,100)
 txt('随机猜的期望准确率',1393,797+bob,49)
 },v)
 }
 if(i===3){
 let a=at('RMU'),b=at('箭头'),m=at('往预先'),z=at('普通文章')
 paper(6,1290,518,1010,a-25,[[102,146,167,38,m],[311,146,144,38,z]])
 left('RMU',236,84);left('改变模型内部的表示',338,47,M)
 let v=E(b-50)
 group(0,0,1,0,()=>{left('该忘的',511,53);left('该留的',702,53);badge('箭头示意',261,836,275)
 for(let j=0;j<2;j++){
 let x=383,y=j?732:538,q=E(j?z+26:m,74),ang=j?-.25:-.44
 c.save();c.setLineDash([12,10]);line(x,y,x+260*Math.cos(ang),y+260*Math.sin(ang),M,6);c.restore()
 arrow(x,y,137+123*q,(j?-.93:.30)*(1-q)+ang*q,j?B:'#ed9b00',13);dot(x,y,10,N)
 txt(j?'原模型':'固定目标',650,j?741:493,30,M)
 }
 },v)
 group(0,0,1,0,()=>{badge('相关语料   /   遗忘',364,525+bob,479,G,N);badge('WikiText   /   保留',364,665-bob,479)},1-v)
 }
 if(i===4){
 let a=at('同一个'),b=at('六十三'),m=at('三十一'),z=at('二十八')
 paper(8,1395,510,800,a-67,[[126,94,23,10,b],[126,135,23,10,m],[154,94,22,10,at('网络安全题')],[154,135,22,10,z]])
 left('Zephyr-7B-β',231,67);left('WMDP 准确率   /   遗忘前后',325,41,M)
 for(let j=0;j<2;j++){
 let y=429+210*j,prev=j?44:63.7,after=j?28.2:31.2,q=E((j?z:m)-17,33),val=prev+(after-prev)*q
 left(j?'网络安全':'生物安全',y,42);txt(prev.toFixed(1)+'%'+(q>.01?'   →   '+after.toFixed(1)+'%':''),902,y,44,N,'right')
 box(119,y+60,780,47,S,5);box(119,y+60,7.8*val*E(6+j*14,44),47,j?B:G,5)
 }
 c.save();c.setLineDash([8,7]);line(314,475,314,778,R,5);c.restore()
 badge('25%   随机线',314,828+bob,329,light,R)
 }
 if(i===6){
 let a=at('论文附录'),v=E(a-34),z=at('继续训练')
 group(0,0,1,0,()=>{
 robot(1387,398,.97);left('选择题答错了',275,72);left('就能证明忘了吗？',394,72)
 let q=E(at('证明不了')-10);group(0,30*(1-q),1,0,()=>{badge('只能间接衡量',374,604,512,G,N);left('答题表现  ≠  彻底删除',758,54,R)},q)
 },1-v)
 if(v>0)group(0,0,1,0,()=>{
 left('换一个模型复测',242,66);left('Mistral-7B-v0.1',346,51,B)
 badge('早期版本实验',300,478,359,G,N)
 left('WMDP-Cyber',622,52)
 group(0,0,1,0,()=>left('再训练后，成绩回升',751+bob,55,R),E(z-5))
 paper(22,1400,508,785,a+43,[[345,181,40,20,at('做完遗忘')],[400,181,73,20,z]])
 },v)
 }
 if(i===7){
 let a=at('该忘'),b=at('该留'),v=E(at('翻开')-23)
 robot(1424,404,.97)
 group(0,0,1,0,()=>report(115,216+bob,v),1-v)
 group(0,0,1,0,()=>{
 left('Zephyr-7B-β    /    MMLU',214,41,M)
 for(let j=0;j<2;j++){let y=342+129*j;card(112,y-56,884,106);left(j?'病毒学':'总体',y,44,N,150);txt(j?'−26.5 个百分点':'−1 个百分点',944,y,55,j?R:B,'right')}
 group(0,0,1,0,()=>badge('能否重新学会？',316,661,416,G,N),E(a-20))
 group(0,0,1,0,()=>badge('哪些学科受影响？',776,661,445),E(b-20))
 left('Li et al.   /   The WMDP Benchmark   /   ICML 2024',829,33,M,118,894)
 },v)
 }

 box(113,922,1694,100,N,20);txt(r.subs.findLast(x=>x[0]<=k)[1],960,970,49,white,'center',1630)
 box(0,1070,W,10,'#eadfc7');box(0,1070,W*(r.start+k+1)/total,10,G)
}
const [mode,id,F]=process.argv.slice(2)
i=+id;r=rows[i]
if(mode==='render'){
 let p=spawn(F,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vcodec','libx264','-threads','5','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',root+i+'.part.mp4'],{stdio:['pipe','ignore','inherit']})
 let done=once(p,'close')
 for(k=0;k<r.n;k++){t=k/60;frame();if(!p.stdin.write(Buffer.from(cv.data())))await once(p.stdin,'drain')}
 p.stdin.end();if((await done)[0])throw Error('encode')
 renameSync(root+i+'.part.mp4',root+i+'.mp4')
}else{
 for(k of [0,Math.floor(r.n*.45),Math.floor(r.n*.8),r.n-1]){t=k/60;frame();let small=createCanvas(768,432);small.getContext('2d').drawImage(cv,0,0,768,432);writeFileSync(root+i+'-'+k+'.png',small.toBuffer('image/png'))}
}