# Le tirage : agrandissement, développement argentique (halation, courbe, virage, gros grain), détourage, contour pour le texte.
import sys,os,json,math,numpy as np
sys.path.insert(0,'.')
from PIL import Image
from scipy import ndimage as nd
import cv2,pillow_avif
sys.path.insert(0,'/home/user/96s/generation-96/outils')
OUT='/home/user/96s/generation-96/photo/'; os.makedirs(OUT,exist_ok=True)
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grain(h,w,r,taille=1.15):
    # des amas d'halogénure : deux tailles de bruit, resserrées
    g=nd.gaussian_filter(r.normal(size=(h,w)),taille)*2.6+nd.gaussian_filter(r.normal(size=(h,w)),taille*2.1)*2.2
    return g/g.std()
def developpe(a,r,force=1,ombre='#0c1a10',lumiere='#fff0c4',virage=.42,sat=1.28,g=.050,taille=1.25,halo=.24):
    a=np.asarray(a,np.float32)
    # netteté et modelé local
    L=a@np.array([.3,.59,.11],np.float32); cl=cv2.createCLAHE(1.25,(6,6)).apply((L*255).astype('uint8')).astype(np.float32)/255; k=(cl*.55+L*.45+.02)/(L+.02); a=a*np.clip(k,.7,1.4)[...,None]
    a=a+.38*(a-cv2.GaussianBlur(a,(0,0),1.4))+.14*(a-cv2.GaussianBlur(a,(0,0),22)); a=np.clip(a,0,1.15)
    L=a@np.array([.3,.59,.11],np.float32)
    # halation : la lumière rougit la gélatine autour des blancs
    H=cv2.GaussianBlur(sm(.62,1,L),(0,0),13)*halo; a=1-(1-np.clip(a,0,1))*(1-H[...,None]*np.array([1,.34,.08],np.float32))
    L=a@np.array([.3,.59,.11],np.float32); a=L[...,None]+(a-L[...,None])*(1+(sat-1)*(1-L[...,None]*.4))
    a=np.clip(a,0,1); a=a+(sm(0,1,a)-a)*.46*force # courbe en S
    L=np.clip(a@np.array([.3,.59,.11],np.float32),0,1)[...,None]
    a=a*(1-virage*(1-sm(0,.42,L)))+virage*(1-sm(0,.42,L))*(hx(ombre)+L*.72); a=a*(1-virage*.5*sm(.62,1,L))+virage*.5*sm(.62,1,L)*hx(lumiere)*(.25+.78*L)
    h,w=a.shape[:2]; m=grain(h,w,r,taille); amp=g*(.45+1.0*np.sqrt(np.clip(L[...,0]*(1-L[...,0])*4,0,1))); c=np.stack([m+.16*grain(h,w,r,taille) for _ in range(3)],-1)
    return np.clip(a+c*amp[...,None],0,1)
def contour(A,n=26,marge=.018):
    """polygone CSS (en %) autour de la forme, lignes horizontales : le texte s'y appuie"""
    h,w=A.shape; M=A>.5; M=nd.binary_dilation(M,iterations=max(1,int(marge*w))) if marge else M; ys=np.linspace(0,h-1,n).astype(int); g=[];d=[]
    for i,y in enumerate(ys):
        b=M[max(0,y-h//n//2-1):y+h//n//2+2].any(0); x=np.where(b)[0]
        if len(x): g.append((x[0]/w*100,y/h*100)); d.append((x[-1]/w*100,y/h*100))
    return 'polygon('+','.join(f'{a:.1f}% {b:.1f}%' for a,b in g+d[::-1])+')'
META={}
def sauve(nom,rgb,A,q=80,alt=''):
    ys,xs=np.where(A>.02); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; rgb=rgb[y0:y1,x0:x1];A=A[y0:y1,x0:x1]
    Image.fromarray((np.dstack([rgb,A])*255).clip(0,255).astype('uint8'),'RGBA').save(OUT+nom+'.webp',quality=q,method=5,alpha_quality=85)
    META[nom]=dict(w=A.shape[1],h=A.shape[0],p=contour(A)); json.dump(META[nom],open('ph/'+nom+'.json','w')); print(nom,A.shape[::-1],os.path.getsize(OUT+nom+'.webp')//1024,'Ko',flush=True)
from lettres import bruit,smooth
def liseré(A,rgb,r,ep=9,ombre=True,bas=False):
    """bord de papier blanc coupé au cutter puis un peu arraché"""
    p=int(ep*3)+14; A=np.pad(A,p); rgb=np.pad(rgb,((p,p),(p,p),(0,0)),'edge'); h,w=A.shape; G=A>.5; G=nd.binary_opening(G,iterations=2); lab,n=nd.label(G); 
    if n>1: s=nd.sum(G,lab,range(1,n+1)); G=np.isin(lab,[i+1 for i,v in enumerate(s) if v>max(s)*.012])
    D=nd.distance_transform_edt(~G); M=nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(np.pad(D<ep,ep*3),iterations=ep*2)[ep*3:-ep*3,ep*3:-ep*3]&(D<ep*2.4)).astype(np.float32),3.2); d=(.5-M)*9+.55*bruit(r,h,w,20,3)
    pap=smooth(.9,-.9,d); fib=np.array([.965,.945,.89],np.float32)*(.93+.05*bruit(r,h,w,2.2,2))[...,None]; a=(nd.gaussian_filter(np.where(G,A,0),.5))[...,None]; o=fib*(1-a)+rgb*a
    if ombre: sh=nd.gaussian_filter(np.roll(pap,(9,4),(0,1)),8)*.55; T=pap+(1-pap)*sh; o=o*(pap/np.maximum(T,1e-4))[...,None]
    else: T=pap
    return o,T
def pli(o,A,r,f=.20):
    from lettres import froisse
    h,w=A.shape; s,u=froisse(r,h//2,w//2,14); s=cv2.resize(s.astype(np.float32),(w,h)); u=cv2.resize(u.astype(np.float32),(w,h)); o=o*np.clip(1+f*s,.6,1.4)[...,None]; return o+(np.array([.92,.9,.84])-o)*(u*.30*smooth(-.2,1,bruit(r,h,w,4,2)))[...,None]
def charge(s,cap=1500):
    im=(Image.open(s) if isinstance(s,str) else s).convert('RGB'); im.thumbnail((cap,cap),Image.LANCZOS); return im
def decoupe(nom,im,al=None,box=None,px=1100,seed=1,ep=9,garde=None,trou=None,mono=False,**k):
    """im : photo, al : masque ; box en fractions"""
    from det import masque
    if box: w,h=im.size; b=[int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)]; im=im.crop(b); al=al.crop(b) if al else None
    al=al or masque(im,'bi')
    if garde: # on ne garde qu'une zone
        m=np.zeros((al.height,al.width),np.uint8); x0,y0,x1,y1=[int(v*s) for v,s in zip(garde,(al.width,al.height)*2)]; m[y0:y1,x0:x1]=1; al=Image.fromarray(np.asarray(al)*m)
    if trou: x0,y0,x1,y1=[int(v*s) for v,s in zip(trou,(al.width,al.height)*2)]; al.paste(0,(x0,y0,x1,y1))
    b=al.point(lambda v:255*(v>40)).getbbox(); im=im.crop(b); al=al.crop(b); s=px/max(im.size); z=(int(im.width*s),int(im.height*s)); im=im.resize(z,Image.LANCZOS); al=al.resize(z,Image.LANCZOS)
    r=np.random.default_rng(seed); A=np.asarray(al,np.float32)/255; A=sm(.3,.75,A); a=np.asarray(im,np.float32)/255
    if mono: a=np.repeat((a@np.array([.3,.59,.11],np.float32))[...,None],3,2); k.setdefault('sat',1)
    o=developpe(a,r,**k); o,T=liseré(A,o,r,ep); o=pli(o,T,r); sauve(nom,np.clip(o,0,1),T)
def arrache(nom,im,box=None,px=1200,seed=1,bords='gdhb',biais=0,rim=1.6,**k):
    """photo entière arrachée. bords : côtés déchirés, les autres restent à vif. biais : pente du bord gauche/droit"""
    if box: w,h=im.size; im=im.crop([int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)])
    s=px/max(im.size); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); r=np.random.default_rng(seed); o=developpe(np.asarray(im,np.float32)/255,r,**k); h,w=o.shape[:2]; m=26
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); D=np.full((h,w),1e4,np.float32); pente=biais*w
    if 'g' in bords: D=np.minimum(D,X-m-pente*(Y/h if biais>0 else (Y/h-1)))
    if 'd' in bords: D=np.minimum(D,w-m-X-abs(pente)*(Y/h if biais>0 else (1-Y/h))*('g' not in bords))
    if 'h' in bords: D=np.minimum(D,Y-m)
    if 'b' in bords: D=np.minimum(D,h-m-Y)
    ex=D+rim*(7*bruit(r,h,w,120,2)+1.5*bruit(r,h,w,14,2)); pap=smooth(-1,1,ex); W=11+9*np.clip(bruit(r,h,w,48,2)*.7+.4,0,2.6); im_=smooth(-1.2,1.2,ex-W+1.6*bruit(r,h,w,3,2)); fib=np.array([.965,.945,.89])*(.90+.06*bruit(r,h,w,2.3,2))[...,None]*(.86+.14*smooth(0,18,ex))[...,None]
    o=fib*(1-im_[...,None])+o*im_[...,None]; o=pli(o,pap,r,.24); sh=nd.gaussian_filter(np.roll(pap,(7,3),(0,1)),7)*.5; T=pap+(1-pap)*sh; o=o*(pap/np.maximum(T,1e-4))[...,None]; sauve(nom,np.clip(o,0,1),T)
def pochette(nom,im,seed=1,couleur='#b8ff1c',px=900,**k):
    """une pochette usée et son disque qui dépasse"""
    r=np.random.default_rng(seed); n=px; S=n; W,H=int(S*1.42)+60,S+60; o=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32); Y,X=np.mgrid[0:H,0:W].astype(np.float32); cx,cy,R=30+S*.93,30+S/2,S*.475; d=np.hypot(X-cx,Y-cy); th=np.arctan2(Y-cy,X-cx)
    v=.055+.035*np.sin(d*1.9)*(d<R*.97)+.24*np.maximum(0,np.cos(2*(th-.75)))**14+.10*np.maximum(0,np.cos(2*(th+.35)))**22; V=np.repeat(v[...,None],3,2)*np.array([.96,1,.95]); et=d<R*.36; V[et]=(hx(couleur)*(.9+.05*np.sin(d*.9)[...,None]))[et]; V[d<R*.035]=0; V[np.abs(d-R*.36)<2]=.03
    D=smooth(1,-1,d-R)*(d>R*.035); o+=V*D[...,None]; A=np.maximum(A,D); a=np.asarray(im.resize((S,S),Image.LANCZOS),np.float32)/255; a=developpe(a,r,**k)
    # l'usure du carton : bords blanchis et rond du disque
    y,x=np.mgrid[0:S,0:S].astype(np.float32); e=np.minimum(np.minimum(x,S-x),np.minimum(y,S-y)); us=np.exp(-e/7)*smooth(-.4,.8,bruit(r,S,S,14,3))+.35*np.exp(-((np.hypot(x-S*.5,y-S*.5)-S*.455)/5)**2)*smooth(.1,1.3,bruit(r,S,S,30,3)); a=a+(np.array([.93,.91,.85])-a)*np.clip(us,0,.9)[...,None]; a=pli(a,np.ones((S,S)),r,.16)
    sh=np.zeros((H,W),np.float32); sh[30:30+S,30:30+S+16]=1; sh=nd.gaussian_filter(sh,10); o=o*(1-.7*sh)[...,None]; o[30:30+S,30:30+S]=a; A[30:30+S,30:30+S]=1; z=nd.gaussian_filter(np.roll(A,(9,3),(0,1)),9)*.5; T=A+(1-A)*z; o=o*(A/np.maximum(T,1e-4))[...,None]; sauve(nom,np.clip(o,0,1),T)
