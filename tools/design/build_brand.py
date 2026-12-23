"""Build MailLido vector masters. Requires fonttools and a licensed Manrope Bold TTF."""
from pathlib import Path
import argparse
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

p=argparse.ArgumentParser()
p.add_argument('--font',required=True)
p.add_argument('--out',default='assets/brand')
a=p.parse_args()
out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
font=TTFont(a.font); gs=font.getGlyphSet(); cmap=font.getBestCmap(); scale=88/font['head'].unitsPerEm
mark='M8 26Q8 7 24 13L64 37L104 13Q120 7 120 26V38L64 70L8 38Z M8 47L65 79Q78 84 58 89Q38 95 30 110H21Q8 110 8 97Z M120 47L77 72Q98 82 72 94Q59 101 70 110H107Q120 110 120 97Z'
small='M8 26Q8 7 24 13L64 37L104 13Q120 7 120 26V36L64 67L8 36Z M8 48L61 79Q72 84 52 91L30 110H21Q8 110 8 97Z M120 48L81 72Q101 83 77 95L65 102L74 110H107Q120 110 120 97Z'

def svg(w,h,body,title='MailLido'):
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n'

def word(color):
 parts=[];x=0
 for ch in 'MailLido':
  g=cmap[ord(ch)];pen=SVGPathPen(gs);gs[g].draw(pen)
  parts.append(f'<path transform="translate({x:.3f} 0)" d="{pen.getCommands()}"/>')
  x+=font['hmtx'][g][0]-10
 return f'<g fill="{color}" transform="translate(150 99) scale({scale:.6f} {-scale:.6f})">'+''.join(parts)+'</g>',x*scale
for name,mc,tc in [('light','#159978','#172822'),('dark','#22B892','#FFFFFF'),('black','#000000','#000000'),('white','#FFFFFF','#FFFFFF')]:
 lettering,width=word(tc)
 (out/f'maillido-logo-{name}.svg').write_text(svg(round(154+width),128,f'<path fill="{mc}" d="{mark}"/>'+lettering))
for name,color in [('emerald','#159978'),('white','#FFFFFF'),('black','#000000'),('current','currentColor')]:
 (out/f'maillido-mark-{name}.svg').write_text(svg(128,128,f'<path fill="{color}" d="{mark}"/>'))
(out/'favicon.svg').write_text(svg(128,128,f'<rect width="128" height="128" rx="27" fill="#172822"/><path transform="translate(12 12) scale(.8125)" fill="#FFFFFF" d="{small}"/>'))
(out/'maillido-app-icon.svg').write_text(svg(512,512,f'<rect width="512" height="512" rx="112" fill="#159978"/><path transform="translate(48 48) scale(3.25)" fill="#FFFFFF" d="{mark}"/>'))
(out/'maillido-maskable.svg').write_text(svg(512,512,f'<rect width="512" height="512" fill="#159978"/><path transform="translate(112 112) scale(2.25)" fill="#FFFFFF" d="{mark}"/>'))
print('Built',len(list(out.glob('*.svg'))),'SVG files')
