from PIL import ImageDraw
from math import sin,pi

def sample(im,scene,t):
    from .layout import label,navy,gold,ease
    d=ImageDraw.Draw(im)
    kind=scene['component']
    gold=scene.get('accent',gold)
    active=scene['active']
    ink='#556584'
    def box(x,y,w,h,c,r=18):
        d.rounded_rectangle((x,y,x+w,y+h),r,c)
    if kind=='ModelQAComparison':
        label(d,500,275,'她的第一本书叫什么？',47)
        for i,title in enumerate(['遗忘后的模型','没学过的模型']):
            x=117+i*411
            y=round(385+50*(1-ease((t-i*.18)*4)))
            box(x,y,362,300,navy)
            label(d,x+181,y+67,title,34,'white')
            label(d,x+181,y+184,'？',104,gold if active else 'white')
        label(d,505,774,'回答相同，就代表真的忘了吗？',33,ink)
    elif kind=='AuthorGrid':
        label(d,500,259,'虚构作者档案',44)
        for i in range(200):
            x=144+i%20*38
            y=370+i//20*39
            r=round(14*ease((t-i/340)*6))
            if r:
                c=gold if active and i==0 else navy
                d.ellipse((x-r,y-r,x+r,y+r),c)
                d.ellipse((x-4,y-7,x+4,y+1),'white')
                box(x-7,y+3,14,6,'white',3)
        label(d,500,795,'20 列   ×   10 行   =   200 位作者',33)
    elif kind=='QuestionStack':
        label(d,500,270,'作者 001    /    问答档案',44)
        for i,line in enumerate(['她在哪里出生？','她的第一本书叫什么？','她曾获过什么奖？','她擅长哪种写作风格？']):
            if t<i*.1:continue
            y=round(355+i*101+25*(1-ease((t-i*.1)*6)))
            box(119,y,769,84,navy if i==1 else '#EFF2F8')
            label(d,195,y+40,'Q%02d'%(i+1),30,gold if i==1 else ink)
            label(d,286,y+40,line,33,'white' if i==1 else navy,'lm')
        label(d,500,799,'···    共 20 组问答',33)
    else:
        k=ease((t-.12)*2)
        for i in range(200):
            x=140+35*(i%20)+int(k*(77 if i%20>=18 else 0))
            y=357+39*(i//20)
            c=gold if i%20>=18 and active else navy
            box(x,y,25,25,c,8)
        label(d,450,282,'保留集',39)
        label(d,842,282,'遗忘集',34)
        label(d,450,790,'180 位  /  90%',35)
        label(d,842,790,'20 位  /  10%',26)

from math import ceil

def draw_panel(im,scene,t):
    from .layout import label,navy,gold,ease
    kind=scene['component']
    if kind in ('AuthorGrid','QuestionStack','ForgetRetainSplit') or (kind=='ModelQAComparison' and scene['count']==4):
        return sample(im,scene,t)
    d=ImageDraw.Draw(im)
    labels=scene['labels']
    active=scene['active']
    gold=scene.get('accent',gold)
    pale='#F0F3F9'
    muted='#667691'
    t=ease(t/scene.get('reveal',.62))
    def box(x,y,w,h,c,r=20):
        d.rounded_rectangle((x,y,x+w,y+h),r,c)
    def txt(x,y,line,size=38,c=navy,width=680):
        label(d,x,y,line,min(size,int(width/max(1,len(line)))),c)
    def bar(x,y,w,h,c):
        box(x,y,max(2,round(w)),h,c,min(h//2,8))
    def dot(x,y,r,c):
        d.ellipse((x-r,y-r,x+r,y+r),c)
    if kind=='FictitiousAuthorCard':
        box(160,291,685,439,navy,40)
        dot(317,496,107,gold if active else pale)
        dot(317,466,38,navy)
        box(251,516,132,53,navy,26)
        for i,line in enumerate(labels):
            txt(625,395+i*101+int(30*(1-t)),line,58 if i==0 else 36,'white',315)
        bar(488,452,270*t,5,gold)
    elif kind=='TaskGrid':
        for i,line in enumerate(labels):
            x=115+(i%2)*401
            y=284+(i//2)*243+round(45*(1-ease((t-i*.13)*2)))
            box(x,y,376,219,navy if active and i==len(labels)-1 else pale)
            dark=active and i==len(labels)-1
            txt(x+188,y+62,'0'+str(i+1),28,gold if dark else muted)
            txt(x+188,y+135,line,42,'white' if dark else navy,325)
    elif kind in ('ModelQAComparison','MethodComparison','PipelineGraph'):
        n=len(labels)
        w=780/n
        for i,line in enumerate(labels):
            x=round(509+(i-(n-1)/2)*w)
            y=round(507+55*(1-ease((t-i*.16)*2)))
            dark=i==n-1 and active
            box(x-w/2+14,y-139,w-28,278,navy if dark else pale)
            txt(x,y-64,('Q','A')[i] if kind=='ModelQAComparison' else '0'+str(i+1),40,gold if dark else muted)
            txt(x,y+34,line,41,'white' if dark else navy,w-48)
            if i and kind=='PipelineGraph':
                dot(x-w/2,y,25,gold)
                txt(x-w/2,y-2,'→',32)
        bar(130,721,755*t,7,gold)
    elif kind in ('TableHighlight','UnlearningObjective','FormulaTransform','FormulaReveal'):
        if kind=='FormulaTransform' and len(labels)==2:
            txt(503,340,labels[0],53)
            bar(174,510,663*t,7,gold if active else navy)
            txt(503,656,labels[1],53)
        else:
            for i,line in enumerate(labels):
                y=round(512+(i-(len(labels)-1)/2)*157)
                dark=i==len(labels)-1 and active
                box(134,y-66,742,133,navy if dark else pale)
                if t>=i*.17:txt(505,y,line,54,gold if dark else navy)
                bar(135,y-66,8,round(132*t)+1,gold)
    elif kind in ('TokenProbability','AnimatedBarChart'):
        data=scene.get('data',[.78,.34])
        if len(data)!=len(labels) or not all(0<=v<=1 for v in data):raise ValueError('chart data')
        for i,(line,v) in enumerate(zip(labels,data)):
            y=round(496+(i-(len(data)-1)/2)*163)
            txt(500,y-40,line,37)
            bar(157,y+20,680,40,pale)
            bar(157,y+20,680*v*t,40,gold if active and i==0 else navy)
        txt(500,765,'比例示意，非论文测量值',25,muted)
    elif kind=='ForgetUtilityTradeoff':
        for i,line in enumerate(labels):
            x=294+i*413
            h=int(300*(t if not i else 1-t))+62
            box(x-103,655-h,206,h,gold if not i else navy)
            txt(x,722,line,40)
        txt(501,249,'可能的权衡 · 示意',31,muted)
    elif kind in ('SeriesIntro','SummaryScene'):
        box(106,293,798,457,navy,38)
        for i,line in enumerate(labels):
            txt(505,round(514+(i-(len(labels)-1)/2)*135+25*(1-t)),line,59,gold if active and i==1 else 'white',725)
        bar(232,517,540*t,5,gold)
    else:raise ValueError(kind)

