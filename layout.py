"""Frame-addressed academic split view. All coordinates are output pixels."""
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import pymupdf as pdf
from motion import draw_panel

navy='#202942'
gold='#F4CE62'

@lru_cache(None)
def font(size):
    return ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc',size)

def label(d,x,y,text,size,color=navy,anchor='mm'):
    d.text((x,y),text,font=font(size),fill=color,anchor=anchor)

def ease(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)

def raster(page,rect,scale):
    p=page.get_pixmap(clip=rect,matrix=pdf.Matrix(scale,scale),alpha=False)
    return Image.frombytes('RGB',(p.width,p.height),p.samples)

def HighlightText(im,rect):
    ImageDraw.Draw(im,'RGBA').rectangle(rect,fill=(255,208,38,86))

def CursorPointer(d,x,y):
    d.polygon([(x,y),(x+10,y+34),(x+16,y+23),(x+32,y+20)],fill=navy,outline='white',width=2)

def PaperScroll(frame):
    return round(22*(1-ease(frame/24)))

class PaperEvidenceZoom:
    def __init__(self,page,s):
        r=pdf.Rect(s['bbox'])
        scale=638/page.rect.height
        self.paper=raster(page,page.rect,scale)
        self.xy=(1410-self.paper.width//2,193)
        self.mark=tuple(round(c*scale) for c in r)
        self.dim=Image.blend(self.paper,Image.new('RGB',self.paper.size,'white'),.72)
        # Keep line context within page boundaries.
        # Select whole neighbouring words from the same line.
        line=[pdf.Rect(w[:4]) for w in page.get_text('words')
              if r.y0 < (w[1]+w[3])/2 < r.y1 and w[0]>=r.x0-45 and w[2]<=r.x1+45]
        clip=pdf.Rect(r)
        for word in line: clip.include_rect(word)
        clip=clip+(-2,-1,2,1)
        z=min(4.3,760/clip.width)
        crop=raster(page,clip,z)
        HighlightText(crop,tuple(round((c-[clip.x0,clip.y0][i%2])*z) for i,c in enumerate(r)))
        card=Image.new('RGBA',(866,crop.height+152))
        ImageDraw.Draw(card).rounded_rectangle((30,35,836,card.height-22),20,fill=(28,39,68,66))
        card=card.filter(ImageFilter.GaussianBlur(12))
        d=ImageDraw.Draw(card)
        d.rounded_rectangle((28,24,838,card.height-34),20,'white','#E2E6EF',2)
        label(d,52,62,'原文证据    /    p. '+str(page.number+1),24,navy,'lm')
        d.rectangle((713,59,809,66),gold)
        card.paste(crop,((866-crop.width)//2,92))
        self.card=card
    def paint(self,im,f,k):
        x,y=self.xy
        y+=PaperScroll(f)
        d=ImageDraw.Draw(im)
        d.rectangle((x-3,y-3,x+self.paper.width+4,y+641),'#E8EBF2')
        a=ease((f-k-5)/20)
        p=Image.blend(self.paper,self.dim,a)
        l,t,r,b=self.mark
        if k-12<=f<k+25:
            if f>=k:
                HighlightText(p,(l,t,l+round((r-l)*ease((f-k)/10)),b))
            CursorPointer(ImageDraw.Draw(p),l+round((r-l)*ease((f-k)/13)),b+round(30*(1-ease((f-k+12)/12))))
        im.paste(p,(x,y))
        if a:
            card=self.card if a==1 else self.card.resize((int(866*(.48+.52*a)),int(self.card.height*(.48+.52*a))))
            im.paste(card,(1410-card.width//2,round((y+t)*(1-a)+524*a)-card.height//2),card)

def ChapterTitle(d,s):
    title=s['title']
    size=min(49,int(1030/max(1,len(title))))
    w=round(font(size).getlength(title)/2)+76
    d.rounded_rectangle((960-w,56,960+w,152),48,navy)
    label(d,960,101,title,size,'white')
    label(d,1822,101,'PaperMotion',38,navy,'rm')
    d.rectangle((1730,133,1821,140),gold)

def KeywordSubtitle(d,s,active):
    a,b,c=s['text'].partition(s['keyword'])
    n=min(55,int(1620/max(1,len(s['text']))))
    widths=[font(n).getlength(t) for t in (a,b,c)]
    x=960-sum(widths)/2
    if x<46: raise ValueError(s['text'])
    d.rounded_rectangle((x-36,900,1956-x,1007),22,'#161E30')
    for i,t in enumerate((a,b,c)):
        label(d,x,950,t,n,s.get('accent',gold) if active and i==1 else 'white','lm')
        x+=widths[i]

class AcademicLayout:
    def __init__(self,page,s):
        self.s=s
        self.base=Image.new('RGB',(1920,1080),'white')
        d=ImageDraw.Draw(self.base)
        ChapterTitle(d,s)
        label(d,100,101,'%02d   /   %02d'%(s['index'],s['count']),29,'#737F95','lm')
        label(d,98,864,s['source']+'    ·    p. '+str(s['page'])+'    /    左图为教学示意',23,'#65738A','lm')
        self.zoom=PaperEvidenceZoom(page,s)
    def frame(self,f):
        s=self.s
        k=s['cue']
        im=self.base.copy()
        self.zoom.paint(im,f,k)
        draw_panel(im,dict(s,active=f>=k),f/max(1,s['frames']-1))
        d=ImageDraw.Draw(im)
        KeywordSubtitle(d,s,f>=k)
        d.rectangle((0,1072,round(1920*(s['index']-1+f/s['frames'])/s['count']),1079),gold)
        return im
