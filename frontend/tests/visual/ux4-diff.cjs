// Run after ux4.cjs. Compare native pixels without stretching either image.
const { PNG } = require('pngjs')
const fs = require('node:fs')
const read = path => PNG.sync.read(fs.readFileSync(path))
for (const id of ['04','58','65']) for (const mode of ['light','dark']) {
 const base = '../docs/product-pl/dzisiaj/'
 const mock = read(base + (id==='04' ? 'dzisiaj-'+(mode==='light'?'jasny':'ciemny')+'.png' : 'ux4/'+id+'-'+mode+'.png'))
 const shot = read('test-results/ux4/'+id+'-'+mode+'-1586.png')
 const w = Math.min(mock.width,shot.width), h = Math.min(mock.height,shot.height)
 let different=0
 for (let y=0;y<h;y++) for(let x=0;x<w;x++){
  const a=4*(y*mock.width+x),b=4*(y*shot.width+x)
  for(let k=0;k<3;k++)if(Math.abs(mock.data[a+k]-shot.data[b+k])>40){different++;break}
 }
 console.log(id,mode,w,h,(different*100/(w*h)).toFixed(2)+'%')
}
