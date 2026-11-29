import json,hashlib,sys
sys.stdout.reconfigure(encoding='utf-8')
# colour helpers for the design system: contrast + candidate accents
def hx(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
def lum(h):
    r,g,b=hx(h); f=lambda v: v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def cr(a,b):
    x,y=sorted([lum(a),lum(b)],reverse=True); return round((x+0.05)/(y+0.05),2)
import colorsys
def hsl(h,s,l): r,g,b=colorsys.hls_to_rgb(h/360,l/100,s/100); return '#%02x%02x%02x'%(round(r*255),round(g*255),round(b*255))
stage=['#060507','#0c0b0d','#141216','#1c191e','#26222a']
for s in stage: print('stage',s,'lum',round(lum(s),4))
for name,c in [('ink-1','#f4efe8'),('ink-2','#c9c1ba'),('ink-3','#948c88'),('ink-4','#6c6562'),('ink-3b','#9b938f'),('ink-4b','#76706c')]:
    print(name,c,' | '.join('%s:%.2f'%(s,cr(c,s)) for s in stage))
# accent candidates from brand hue 340
for l in (58,62,66,70):
    for s in (52,60,68):
        c=hsl(340,s,l); print('accent hsl(340,%d,%d)'%(s,l),c,'on stage-1 %.2f on stage-2 %.2f on stage-3 %.2f'%(cr(c,stage[1]),cr(c,stage[2]),cr(c,stage[3])))
# copper/amber, green, cyan
for nm,h,s,l in [('amber',24,70,64),('amber2',24,78,66),('green',158,52,62),('green2',160,45,66),('cyan',190,70,64),('rose-deep',340,45,22)]:
    c=hsl(h,s,l); print(nm,c,'on stage-1 %.2f stage-3 %.2f'%(cr(c,stage[1]),cr(c,stage[3])))
print('brand #542b3a lum',round(lum('#542b3a'),4),'| ivory on brand',cr('#f4efe8','#542b3a'))
print('accent fill with dark text (stage-0 on accent):')
