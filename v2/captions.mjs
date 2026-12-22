// Timeline entries use scene-relative frames, then Chinese and English.
export function bilingualCaption(ctx, subs, frame, color='#102441') {
  const cue=subs.findLast(([start])=>start<=frame)
  if (!cue || !cue[1] || !cue[2]) throw Error('Missing bilingual cue')
  ctx.save()
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.roundRect(66,898,1788,156,24)
  ctx.fill()
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  for (let [text,y,size,font,fill] of [[cue[1],939,42,'Microsoft YaHei','#ffda77'],[cue[2],1009,49,'Arial','#ffffff']]){
    do {
      ctx.font='bold '+size+'px "'+font+'"'
      if(ctx.measureText(text).width<=1712)break
      if(--size<35)throw Error('Split caption: '+text)
    } while(true)
    ctx.fillStyle=fill
    ctx.fillText(text,960,y)
  }
  ctx.restore()
}

export function sceneFrame(source,target,f) {
  const j=target.subs.findLastIndex(([t])=>t<=f)
  const start=target.subs[j][0], end=target.subs[j+1]?.[0]??target.n
  const a=source.subs[j][0], b=source.subs[j+1]?.[0]??source.n
  return a+(b-a)*(f-start)/(end-start)
}
