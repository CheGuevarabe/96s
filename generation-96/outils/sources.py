import sys,numpy as np
sys.path.insert(0,'.')
from det import *
from scipy import ndimage as nd
M='/home/user/96s/media/'; G='tr/g1.jpg'
k=1932/1992
def g(i): # case de la planche
    im=Image.open(G).convert('RGB'); s=664*im.width/1992; x,y=i%3*s,i//3*s; c=im.crop((int(x),int(y),int(x+656*s/664),int(y+656*s/664))); a=np.asarray(c).astype(int); m=~((a[...,0]>200)&(a[...,1]<90)&(a[...,2]>200)); ys,xs=np.where(nd.binary_opening(m,iterations=3)); return c.crop((xs.min()+2,ys.min()+2,xs.max()-2,ys.max()-2))
S=dict(emman=(M+'player16.png',None),kam=(M+'ref3.webp',None),spoon=(M+'player1.jpg',None),tip=(M+'ref23.jpg',None),brown=(M+'ref30.avif',None),duo=(M+'player13.jpg',None),
 kikujiro=(M+'104.jpg',None),sonatine=(M+'106.jpg',None),cerf=(g(4),None),lunettes=(M+'ref72.jpg',None),skate=(M+'41.jpg',None),goku=(M+'28.jpg',None),caiman=(M+'doro-fluo.webp',None),caiman2=(M+'doro.webp',None),arnold=(M+'89.jpg',None),arnold2=(M+'7.jpg',None),
 depardon=(g(1),None),polaroid=(g(0),None),clastres=(g(2),None),licence=(g(3),None),eden=(M+'71.jpg',None),orwell=(M+'57.jpg',None),prince=(M+'88.jpg',None),conte=(M+'93.jpg',None),conte2=(M+'94.jpg',None),aftersun=(M+'97.jpg',None),aft99=(M+'99.jpg',None),bande=(M+'45.jpg',None),bague=(M+'rings.png',None),brk=(M+'break.webp',None),ryuk=(M+'t2.jpg',None),walker=(M+'player5.jpg',None))
if __name__=='__main__':
    W=Image.new('RGB',(2100,2000),(255,79,168)); 
    from PIL import ImageDraw
    d=ImageDraw.Draw(W)
    for i,(n,(s,b)) in enumerate(S.items()):
        im=(Image.open(s) if isinstance(s,str) else s).convert('RGB'); im.thumbnail((1800,1800)); a=masque(im,'bi'); im.putalpha(a); im.save(f'ph/cache/{n}.png'); t=im.copy(); t.thumbnail((290,370)); bg=im.convert('RGB'); bg.thumbnail((290,120)); W.paste(t,(i%7*300,i//7*400),t); W.paste(bg.resize((bg.width//2,bg.height//2)),(i%7*300,i//7*400+320)); d.text((i%7*300+150,i//7*400+385),n+f' {im.size}',fill=0)
    W.save('r/det2.jpg')
