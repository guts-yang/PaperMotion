import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

type EventCue = {trigger:string,frame:number,targets:string[]};
type Scene = {start:number,frames:number,cue:number,text:string,keyword:string,
  bbox:[number,number,number,number],events:EventCue[],page:number};
type Timeline = {fps:number,frames:number,scenes:Scene[]};
const path=process.argv[2];
const tl:Timeline=JSON.parse(readFileSync(path,'utf8'));
const alignment=JSON.parse(readFileSync(path.replace(/timeline\.json$/,'alignment.json'),'utf8'));
let cursor=0;
for(const [index,s] of tl.scenes.entries()){
  assert.equal(s.start,cursor);
  assert(Number.isInteger(s.frames)&&s.frames>0);
  assert(s.page>=1&&s.bbox[0]<s.bbox[2]&&s.bbox[1]<s.bbox[3]);
  const pos=s.text.indexOf(s.keyword);
  assert(pos>=0);
  const w=alignment[index].words.findLast((w:{pos:number})=>w.pos<=pos);
  assert.equal(s.cue,Math.round((w?.time??0)*tl.fps));
  assert(s.cue>=0&&s.cue<s.frames);
  for(const e of s.events){
    assert.equal(e.frame,cursor+s.cue);
    assert.equal(e.trigger,s.keyword);
    assert.deepEqual(e.targets,['left','subtitle','evidence']);
  }
  cursor+=s.frames;
}
assert.equal(cursor,tl.frames);
console.log(tl.scenes.length,'scenes validated, seconds',cursor/tl.fps);

