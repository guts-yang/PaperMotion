import pymupdf as pdf
from pathlib import Path
import json
C=Path('cache/v2')
doc=pdf.open('inputs/TOFU.pdf')
def crop(name,page,rect=None,k=3):
    doc[page-1].get_pixmap(clip=rect,matrix=pdf.Matrix(k,k)).save(C/(name+'.png'))
for p in [1,7]: crop('page'+str(p),p,k=1.6)
crop('fig7',12,(80,65,530,225),4.5)
crop('fig8',13,(80,65,530,230),4.5)
crop('fig4',8,(80,65,530,230),4.5)
crop('quote',7,(120,401,492,468),4)
crop('formula',7,(230,332,381,369),6)
