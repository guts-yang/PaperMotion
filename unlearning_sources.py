"""Map the ICML proceedings version, including atomic Fig. 1 and Table 12 anchors."""
from pathlib import Path
import hashlib
import json
import pymupdf as pdf

SOURCE = Path('inputs/UnlearningIsntDeletion.pdf')
SHA = '89e84925468f1c391c2aaae9ec3957ca1da01f90e06f5160682d97845c6eac12'
CACHE = Path('cache/zh/unlearning')
FIGURES = {
    'fig1': (2, [54, 64, 543, 226]),
    'table1': (3, [53, 65, 293, 193]),
    'table5': (9, [305, 65, 544, 193]),
    'table12': (18, [53, 191, 544, 319]),
}
PARTS = {
    'red':[109,108,172,119], 'blue':[109,99,172,109],
    'upU':[87,85,132,130], 'upR':[132,85,176,130],
    'upO':[189,93,222,132], 'upOU':[222,104,233,112],
    'upM':[233,93,267,132], 'upMR':[267,104,278,112], 'upE':[278,93,313,132],
    'dnU':[87,155,132,201], 'dnR':[132,155,176,201],
    'dnO':[189,164,222,203], 'dnOU':[222,174,233,182],
    'dnM':[233,164,267,203], 'dnMR':[267,174,278,182], 'dnE':[278,164,313,203],
    'orig':[361,127,384,141], 'upd':[393,127,423,141],
    'sim':[344,81,438,144], 'shift':[439,81,532,144],
    'cka':[344,144,438,207], 'fim':[439,144,532,207],
}
ANCHORS = {
    1:['Investigating Reversibility','task-level metrics'],
    2:['Figure 1.', 'Analysis Tools', 'four diagnostic tools'],
    3:['Table 1.', 'Relearning Restriction','arXiv abstracts','Yi-6B'],
    4:['NVIDIA H100','Gradient-Ascent','Evaluation Metrics','Relearning Setting'],
    5:['Representational Analysis Tools','probe set'],
    7:['layer-averaged Euclidean distance','four random'],
    8:['small weight changes','Table 4.'],
    9:['Table 5.', '31.5','53.5','influential parameters','single metric'],
    14:['formal privacy guarantees','production-scale'],
    15:['PCA Similarity and PCA Shift','Gram matrices','empirical Fisher'],
    18:['Table 12.', 'sample efficiency','keeping the unlearning setting fixed','10%, 30%, 60%, and 100%'],
}

def build():
    if hashlib.sha256(SOURCE.read_bytes()).hexdigest() != SHA:
        raise ValueError('Recheck proceedings edition and figure coordinates')
    CACHE.mkdir(exist_ok=True, parents=True)
    doc = pdf.open(SOURCE)
    plan = json.loads(Path('examples/unlearning-diagram.json').read_text('utf8'))
    assert set(PARTS) == set(plan['figures'][0]['parts'])
    phrases = []
    for n, keys in ANCHORS.items():
        for key in keys:
            matches = doc[n-1].search_for(key)
            assert matches, (n, key)
            phrases.append(dict(page=n, query=key, occurrence=0, rect=list(matches[0])))
    cells = {}
    for word in doc[17].get_text('words'):
        x, y, x1, y1, value = word[:5]
        if 260 < y < 315 and 97 < x < 497 and (value.endswith('%') or value[0].isdigit()):
            row = min([261,269,282,290,298,306], key=lambda v:abs(v-y))
            cells.setdefault(row,[]).append(dict(value=value,rect=[x,y,x1,y1]))
    cells = [sorted(cells[k], key=lambda v:v['rect'][0]) for k in sorted(cells)]
    assert [c['value'] for c in cells[2]] == ['10%','67.28','8.49','0.05','30.57','0.02','31.02']
    assert cells[5][5]['value']=='65.66' and cells[0][0]['value']=='78.90' and cells[1][1]['value']=='31.66'
    for label, (n, box) in FIGURES.items():
        page = doc[n-1]
        page.get_pixmap(clip=box, matrix=pdf.Matrix(6,6)).save(CACHE/f'figure-{label}.png')
        if n == 2:
            page.draw_rect((305,691,547,722),color=None,fill=(1,1,1))
        page.get_pixmap(matrix=pdf.Matrix(2,2)).save(CACHE/f'page{n}.png')
    paper = dict(pdf=SHA,source='https://proceedings.mlr.press/v306/xu26cd.html',
                 credit='Xiaoyu Xu et al., ICML 2026, PMLR 306. CC BY 4.0. Cropped, annotated.',
                 units='PDF pt, x0 y0 x1 y1 from top left, 1-based pages, crops at 6 px/pt',
                 figures=FIGURES, fig1=PARTS, table12=cells, anchors=phrases)
    (CACHE/'evidence.json').write_text(json.dumps(paper,ensure_ascii=False,indent=2),'utf8')
    print(len(phrases),'text anchors,',len(PARTS),'figure parts,',sum(map(len,cells)),'table cells')

if __name__=='__main__':
    build()
