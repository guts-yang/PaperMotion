"""Production assets shared by the Mandarin editions."""
import pymupdf as pdf
from v2.mandarin import ROOT, read, save, P, np, wave

LENGTH=252
def pages(name):
    cache=ROOT/name
    spec=read(P('examples/openings.json'))[name]
    save(cache/'intro.json',dict(spec,frames=LENGTH))
    doc=pdf.open('inputs/'+spec.get('paper',spec['title'])+'.pdf')
    if name=='adu':
        for n,pn,rect in [(3,3,(52,52,560,284)),(9,4,(317,259,567,293)),(10,4,(356,361,521,380)),(5,7,(53,51,295,146))]:
            doc[pn-1].get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
    if name=='igd':
        for n,pn,rect in [(2,3,(318,83,558,235)),(3,3,(318,250,558,418)),(4,4,(51,94,560,208)),(3,5,(53,186,559,325))]:
            doc[pn-1].get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
    page=doc[0]
    if name=='exact':
        for n,rect in [(3,(84,82,403,229)),(1,(206,407,280,424)),(2,(147,599,339,618))]:
            doc[5].get_pixmap(matrix=pdf.Matrix(8,8),clip=rect).save(cache/f'figure{n}.png')
    if name=='digital':
        for n,pn,rect in [(22,22,(141,189,472,433)),(24,24,(217,333,378,375)),(25,24,(238,417,357,462)),(26,24,(248,509,347,534))]:
            src=doc[pn-1]
            src.get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
            src.get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='verify':
        card=pdf.open()
        page=card.new_page(width=486,height=720)
        page.show_pdf_page(pdf.Rect(40,65,456,369),doc,0,clip=pdf.Rect(40,65,456,369))
        page.draw_line((46,402),(439,402),color=(0,.30,.33),width=2)
        page.insert_text((46,454),'UNLEARNING VERIFICATION',fontname='hebo',fontsize=21,color=(0,.30,.33))
        page.insert_text((46,495),'01    Behavioral evidence',fontname='helv',fontsize=14)
        page.insert_text((46,525),'02    Parametric evidence',fontname='helv',fontsize=14)
        page.insert_text((46,588),'ACM Computing Surveys   /   May 2026',fontname='hebo',fontsize=14,color=(0,.30,.33))
        page.insert_text((46,618),'DOI  10.1145/3807451',fontname='helv',fontsize=12)
        for n,pn,rect in [(9,9,(61,260,426,355)),(90,9,(201,461,285,479)),(11,11,(46,80,440,472)),(17,17,(43,356,444,495))]:
            src=doc[pn-1]
            src.get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
            src.get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='simnpo':
        card=pdf.open()
        page=card.new_page(width=612,height=792)
        page.draw_rect((0,0,612,792),fill=(1,.96,.95),color=None)
        ink=(.21,.04,.18)
        for y,t,size in [(76,'NeurIPS    /    2025',22),(185,'Simplicity Prevails:',46),(243,'Rethinking Negative Preference',31),(288,'Optimization for LLM Unlearning',31),(370,'Chongyu Fan et al.',24),(461,'Length factor    /    1 over L',22),(732,'SimNPO     /     Eq. 5',19)]:
            page.insert_text((44,y),t,fontsize=size,fontname='hebo',color=ink)
        page.draw_line((44,105),(568,105),width=3,color=ink)
        for j in range(10):
            page.draw_rect((48+j*52,672-174/(1+j),85+j*52,672),fill=(.79,.09,.24),color=None)
    if name=='npo':
        # Original title card: bibliography and a plot of the weighting rule.
        card=pdf.open()
        page=card.new_page(width=612,height=792)
        page.draw_rect((0,0,612,792),fill=(1,.977,.90),color=None)
        ink=(.06,.13,.27)
        for y,t,size,font in [(75,'COLM    /    2024',20,'hebo'),(185,'Negative Preference',43,'hebo'),(238,'Optimization',43,'hebo'),(289,'From Catastrophic Collapse',27,'helv'),(324,'to Effective Unlearning',27,'helv'),(386,'R. Zhang, L. Lin, Y. Bai, S. Mei',21,'helv'),(484,'Adaptive weight     /     beta = 1',18,'hebo'),(728,'arXiv   2404.05868v2      /      Eq. 5',17,'helv')]:
            page.insert_text((44,y),t,fontsize=size,fontname=font,color=ink)
        page.draw_line((44,105),(568,105),width=3,color=ink)
        page.draw_polyline([(48,508),(48,662),(565,662)],color=ink,width=2)
        page.draw_polyline([(48+i,662-92*2*i/(i+130)) for i in range(516)],color=(.86,.21,.12),width=7)
    if name=='unlearning':
        page.draw_rect((54,616,294,680),color=None,fill=(1,1,1))
    for block in page.get_text('blocks'):
        if 'github' in block[4].lower() or '@' in block[4]:
            for word in page.get_text('words',clip=block[:4]):
                if 'github' in word[4].lower() or '@' in word[4]:
                    rect=pdf.Rect(word[:4])
                    page.draw_rect((104,rect.y0-1,510,rect.y1+1),color=None,fill=(1,1,1))
    page.get_pixmap(matrix=pdf.Matrix(2,2)).save(cache/'p1.png')
    if name=='origins':
        survey=pdf.open('inputs/Taxonomy.pdf')
        for n,rect in [(2,(312,58,568,184)),(10,(46,218,302,292)),(11,(45,91,304,181)),(12,(106,522,551,561))]:
            src=(survey if n==12 else doc)[n-1]
            src.get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
            src.get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='rethink':
        for n,rect in [(3,(90,69,519,224)),(6,(198,141,415,176))]:
            doc[n-1].get_pixmap(matrix=pdf.Matrix(7,7),clip=rect).save(cache/f'figure{n}.png')
            doc[n-1].get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='altpo':
        for n,rect in [(4,(75,74,290,218)),(6,(74,68,255,194)),(8,(303,69,531,203))]:
            doc[n-1].get_pixmap(matrix=pdf.Matrix(6,6),clip=rect).save(cache/f'figure{n}.png')
            doc[n-1].get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='uds':
        for n,rect in [(4,(65,65,533,218)),(6,(98,68,497,331)),(7,(312,68,520,196))]:
            doc[n-1].get_pixmap(matrix=pdf.Matrix(6,6),clip=rect).save(cache/f'figure{n}.png')
            doc[n-1].get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='jensun':
        for n,rect in [(24,(104,514,509,627)),(8,(264,469,505,597)),(10,(283,189,505,480))]:
            doc[n-1].get_pixmap(matrix=pdf.Matrix(5,5),clip=rect).save(cache/f'figure{n}.png')
            doc[n-1].get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{n}.png')
    if name=='openunlearning':
        for p,box in [(3,(106,70,493,255)),(6,(136,72,466,278)),(8,(140,130,472,310))]:
            doc[p-1].get_pixmap(matrix=pdf.Matrix(4,4),clip=box).save(cache/f'figure{p}.png')
            doc[p-1].get_pixmap(matrix=pdf.Matrix(1.5,1.5)).save(cache/f'page{p}.png')
    doc.close()

def opening_audio():
    # Original sound bed: soft harmonics, paper sweep and three timed chimes.
    t=np.arange(LENGTH*400)/24000
    fade=np.minimum(1,t/.17)*np.clip((LENGTH/60-t)/.62,0,1)**2
    wavelet=lambda hz:np.sin(2*np.pi*hz*t)
    x=.055*wavelet(110)+.027*wavelet(165)+.018*wavelet(220.28)
    for start,hz in [(0.16,440),(.57,659.25),(.93,880),(1.25,987.77),(1.57,1318.51),(2.11,659.25)]:
        u=np.maximum(0,t-start)
        x+=.105*(1-np.exp(-u*140))*np.exp(-u*2.1)*(wavelet(hz)+.2*wavelet(hz*2.01))
    noise=np.random.default_rng(8).normal(0,1,len(t))
    x+=np.convolve(noise,np.hanning(27)/13,mode='same')*.21*np.exp(-((t-.79)/.33)**2)
    x+=.088*np.sin(2*np.pi*(38*t+32*(1-np.exp(-t*4))))*np.exp(-t*1.5)
    return (x*fade*32767).astype('<i2').tobytes()

def soundtrack(name):
    cache=ROOT/name
    with wave.open(str(cache/'mix.wav')) as w:
        assert w.getparams()[:3]==(1,2,24000)
        audio=w.readframes(w.getnframes())
    assert len(audio)==800*sum(r['n'] for r in read(cache/'timeline.json'))
    with wave.open(str(cache/'master.wav'),'wb') as w:
        w.setparams((1,2,24000,0,'NONE',''))
        w.writeframes(opening_audio()+audio)
if __name__=='__main__':
    for name in read(P('examples/openings.json')):
        pages(name);soundtrack(name)
