import pymupdf as f,hashlib,json
from pathlib import Path as P

d=f.open('inputs/WMDP.pdf'); a=P('projects/wmdp');a.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def dump(p,o):p.write_text(json.dumps(o,ensure_ascii=False,indent=2),'utf8')
rec=dict(script=sha('examples/WMDP-v2-review.md'),pdf=sha('inputs/WMDP.pdf'),instruction='通过，按这版配音并制作成片')
assert rec['script']=='741f109a31fa80f197e6638e2c0ddc0d4b0d178569e1866bdf0e48ed2ddc8440'
approval=P('examples/wmdp-approved.json')

assert rec==json.loads(approval.read_text('utf8'))
areas={2:[52,61,545,258],6:[52,62,545,232],8:[51,62,295,239],19:[51,62,545,235],22:[303,62,547,282]}
ev=dict(sha256=rec['pdf'],source="https://proceedings.mlr.press/v235/li24bc.html",unit='PDF points from top left, 1-based pages, 0-based hits',crops=areas,items=[])
for n,keys in {2:['3,668 Questions','Biology','Cyber','Chemistry','proxy measure'],6:['Figure 7.','but not in chemistry','held fixed','retain loss'],7:['Wikitext','ZEPHYR-7B-BETA','Figure 8.'],8:['Table 1.','63.7','31.2','44.0','28.2','25% is random','top logit','linear probing'],9:['Figure 11.','introductory virology','a single prompt'],19:['Table 2.','Virology','All','52.4','25.9','58.1','57.1'],22:['Figure 14.','initial release','MISTRAL-7B-V0.1','recovering performance']}.items():
 p=d[n-1]
 for key in keys:
  rect=p.search_for(key)
  assert rect,(n,key)
  ev['items'].append(dict(page=n,key=key,occurrence=0,rect=[round(v,2) for v in rect[0]],hits=len(rect)))
 if n in areas:
  p.get_pixmap(matrix=f.Matrix(1.5,1.5)).save(a/f'p{n}.png')
  p.get_pixmap(matrix=f.Matrix(5,5),clip=f.Rect(areas[n])).save(a/f'crop{n}.png')
dump(a/'evidence.json',ev)
