// Source cropping uses original pixels. A single scale maps both image and annotations.
export function fit(ctx,img,x,y,w,h,crop=[0,0,img.width,img.height]){
 const [sx,sy,sw,sh]=crop
 if(!(sw>0&&sh>0&&w>0&&h>0&&sx>=0&&sy>=0&&sx+sw<=img.width&&sy+sh<=img.height))throw Error('Invalid paper crop')
 const scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale,left=x+(w-dw)/2,top=y+(h-dh)/2
 ctx.drawImage(img,sx,sy,sw,sh,left,top,dw,dh)
 return {scale,px:u=>left+(u-sx)*scale,py:v=>top+(v-sy)*scale,left,top,dw,dh}
}
