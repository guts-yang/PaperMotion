// Generate two exact, full-resolution variants from one reviewed master.
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [src, folder] = process.argv.slice(2)
const image = await loadImage(src)
const {width, height} = image

function save(canvas, suffix) {
  writeFileSync(join(folder, 'cover-' + suffix + '.png'), canvas.toBuffer('image/png'), {flag:'wx'})
}

// Keep the full width and all central content. Allow for rounded source dimensions.
for (const [a,b] of [[4,3],[16,9]]) {
  const w = width - width % a, h = w / a * b
  const canvas = createCanvas(w,h), ctx = canvas.getContext('2d')
  const x = Math.floor((w-width)/2), y = Math.floor((h-height)/2)
  if (y>0) {
    // Older widescreen masters have no vertical bleed. Extend the background
    // behind the original, preserving the entire title and composition.
    // Repeat the boundary pixels, fading toward the outer corners' color.
    ctx.drawImage(image,x,y)
    const last=y+height-1
    for(const [row, start, end] of [[y,y,0],[last,last+1,h]]) {
      const pixels=ctx.getImageData(0,row,w,1)
      const data=pixels.data
      const rgb=[0,1,2].map(i=>Math.round((data[i]+data[data.length-4+i])/2))
      const fade=ctx.createLinearGradient(0,start,0,end)
      fade.addColorStop(0,'rgba('+rgb.join(',')+',0)')
      fade.addColorStop(1,'rgba('+rgb.join(',')+',1)')
      const top=Math.min(start,end), bottom=Math.max(start,end)
      for(let j=top;j<bottom;j++) ctx.putImageData(pixels,0,j)
      ctx.fillStyle=fade
      ctx.fillRect(0,top,w,bottom-top)
    }
  } else {
    ctx.drawImage(image,x,y)
  }
  save(canvas,a+'x'+b)
}
