"""Renders the Abi Punkt logo PNGs with the standard library only."""
import math, struct, zlib, sys, os

BLUE=(163,184,248); INK=(17,17,20); PINK=(247,201,221); YEL=(249,231,168); WHITE=(255,255,255)

def seg_dist(px,py,ax,ay,bx,by):
    dx,dy=bx-ax,by-ay
    t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)))
    return math.hypot(px-(ax+t*dx),py-(ay+t*dy))

def render(size, bg, mark, k=1.0, ink=INK, dot=PINK, name='x.png', rounded=0.0, sun=True):
    """bg: color or None (transparent). mark: draw the glyph. k: glyph scale around center."""
    S=size; ss=3
    c=S/2
    def T(x,y): return (c+(x-512)*k*S/1024, c+(y-512)*k*S/1024)
    a=T(280,790); b=T(512,262); d=T(744,790)
    sw=118*k*S/1024/2
    dc=T(512,640); dr=84*k*S/1024
    sc=T(742,262); sr=46*k*S/1024
    rr=rounded*S
    rows=bytearray()
    for y in range(S):
        rows.append(0)
        for x in range(S):
            acc=[0,0,0,0]
            for j in range(ss):
                for i in range(ss):
                    px=x+(i+.5)/ss; py=y+(j+.5)/ss
                    col=None
                    if bg is not None:
                        inside=True
                        if rr:
                            qx=abs(px-c)-(c-rr); qy=abs(py-c)-(c-rr)
                            inside = (math.hypot(max(qx,0),max(qy,0))<=rr) if (qx>0 and qy>0) else (max(qx,qy)<=rr if False else True)
                        if inside: col=bg
                    if mark:
                        if sun and math.hypot(px-sc[0],py-sc[1])<=sr: col=YEL
                        if min(seg_dist(px,py,*a,*b),seg_dist(px,py,*b,*d))<=sw: col=ink
                        if math.hypot(px-dc[0],py-dc[1])<=dr: col=dot
                    if col is None: acc[3]+=0
                    else:
                        acc[0]+=col[0];acc[1]+=col[1];acc[2]+=col[2];acc[3]+=255
            n=ss*ss
            if acc[3]==0: rows+=bytes((0,0,0,0))
            else:
                cnt=acc[3]//255
                rows+=bytes((acc[0]//cnt,acc[1]//cnt,acc[2]//cnt,acc[3]//n))
    def chunk(t,dta):
        return struct.pack('>I',len(dta))+t+dta+struct.pack('>I',zlib.crc32(t+dta)&0xffffffff)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',S,S,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes(rows),9))+chunk(b'IEND',b'')
    open(name,'wb').write(png); print(name)

out=sys.argv[1]
render(1024,BLUE,True,1.0,name=f'{out}/icon.png')                       # iOS icon (system rounds corners)
render(1024,None,True,0.62,name=f'{out}/android-icon-foreground.png')    # adaptive fg, safe zone
render(1024,BLUE,False,name=f'{out}/android-icon-background.png')
render(1024,None,True,0.62,ink=(0,0,0),dot=(0,0,0),name=f'{out}/android-icon-monochrome.png',sun=False)
render(512,None,True,0.9,name=f'{out}/splash-icon.png')
render(96,BLUE,True,1.0,name=f'{out}/favicon.png')
render(512,BLUE,True,1.0,rounded=0.225,name=f'docs/brand/logo.png')
