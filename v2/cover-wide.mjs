// Pixel-preserving center crop. The original cover remains untouched.
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'

const [src, dest, ...bounds] = process.argv.slice(2)
const [x, y, w, h] = bounds.map(Number)
const image = await loadImage(src)
if (bounds.length !== 4 || !bounds.every(v => Number.isInteger(+v)) ||
    x < 0 || y < 0 || w <= 0 || h <= 0 || w*9 !== h*16 ||
    x+w > image.width || y+h > image.height) throw Error('Invalid crop bounds')
const canvas = createCanvas(w, h)
canvas.getContext('2d').drawImage(image, -x, -y)
writeFileSync(dest, canvas.toBuffer('image/png'), {flag:'wx'})
