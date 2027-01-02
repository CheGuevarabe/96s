# Découpe les lettres et les objets : contour arraché, papier froissé, ombre. python lettres.py <groupe>
import sys,io,json,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage as nd
from fontTools.ttLib import TTFont
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/pieces'; os.makedirs(OUT,exist_ok=True); os.makedirs(HERE+'/ttf',exist_ok=True)
import glob
def font(n):
    t=f'{HERE}/ttf/{n}.ttf'
    if not os.path.exists(t):
        s=[x for d in ('f2/'+n,'maq/f/fontsource-'+n+'*') for x in glob.glob(f'{HERE}/{d}/package/files/{n}-latin-[479]00-normal.woff2')]
        f=TTFont(sorted(s)[-1]); f.flavor=None; f.save(t)
    return t
F=['alfa-slab-one','anton','abril-fatface','archivo-black','rowdies','unifrakturcook','pirata-one','shrikhand','rye','bowlby-one','chango','ultra','bungee','playfair-display','limelight','bagel-fat-one','new-rocker','bangers']
# les encres : tout le spectre, une seule rouge
C=dict(noir='#141210',creme='#f1e7d3',kraft='#c9a878',rose='#ff2e8a',ciel='#12c2e9',orange='#ff6a14',lilas='#a65cff',citron='#ffe02e',acide='#c2ff00',roi='#2350ff',vermillon='#ff3b2a',menthe='#16e08a',vert='#0f9d58',peche='#ffb48f')
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],float)/255
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bruit(r,h,w,s,oct=3):
    o=np.zeros((h,w)); a=1
    for k in range(oct):
        n=max(2,int(h/s)+3),max(2,int(w/s)+3); g=r.random(n); y=np.linspace(0,n[0]-2,h);x=np.linspace(0,n[1]-2,w); o+=a*nd.map_coordinates(g,np.meshgrid(y,x,indexing='ij'),order=3 if s>10 else 1); a*=.5; s=max(1.2,s/2.1)
    return (o-o.mean())/(o.std()+1e-6)
def froisse(r,h,w,n=16):
    # plis : une somme de pliures droites, puis de petites cassures
    Y,X=np.mgrid[0:h,0:w]/max(h,w); X=X+.012*bruit(r,h,w,60,2); Y=Y+.012*bruit(r,h,w,60,2); H=np.zeros((h,w)); us=np.zeros((h,w))
    for k in range(n):
        a=r.random()*np.pi; c=r.random()*1.1-.05; d=X*np.cos(a)+Y*np.sin(a)-(c*np.cos(a)+r.random()*np.sin(a)); s=r.uniform(.25,1)*(1 if k<n*.5 else .5); m=smooth(-.25,.35,np.sin((X*np.sin(a)-Y*np.cos(a))*r.uniform(3,9)+r.random()*6)+r.uniform(-.2,.6))
        H+=s*np.abs(d)*m*(1 if r.random()<.6 else -1); us=np.maximum(us,np.exp(-(d*max(h,w)/1.35)**2)*m*s)
    gy,gx=np.gradient(H*max(h,w)*.11); return -(gx*.62+gy*.78),us
def encre(r,mat,G,h,w,acc):
    """renvoie (papier, encre) en couleurs h,w,3"""
    nb=bruit(r,h,w,5,2); Y,X=np.mgrid[0:h,0:w]
    flat=lambda c:np.broadcast_to(hx(C.get(c,c)),(h,w,3)).copy()
    fond,ink=mat; P=flat(fond) if fond in C else None
    if fond=='trame': # photo tramée grise
        g=.46+.16*bruit(r,h,w,150,2)*.6; u,v=(X+Y)/6.4,(X-Y)/6.4; d=np.hypot(u%1-.5,v%1-.5); P=np.repeat((.20+.62*smooth(-.06,.06,d-np.sqrt(np.clip(1-g,.05,.9))*.52))[...,None],3,2)*np.array([1,.98,.94])
    if fond=='journal':
        P=flat('creme')*.96; lh=15; ligne=(Y//lh); u=(Y%lh); mots=bruit(r,1,w,7,1)
        rr=r.random((h//lh+2,w//7+2)); t=(rr[ligne,X//7]>.24)&(u>3)&(u<11)&(bruit(r,h,w,1.6,1)>-.35); P[t]=P[t]*.30
    if fond=='damier': k=((X//26+Y//26)%2)[...,None]; P=np.where(k,hx(C['noir']),hx(C['creme']))
    if fond=='raies': k=(((X+Y*.55)//21)%2)[...,None]; P=np.where(k,hx(C[acc]),hx(C['creme']))
    if fond=='couchant': t=(Y/h)[...,None]; P=hx(C['roi'])*(1-smooth(0,.45,t))+hx(C['rose'])*smooth(0,.45,t)*(1-smooth(.5,1,t))+hx(C['orange'])*smooth(.5,1,t)
    if fond=='pois': u,v=(X+Y)/34,(X-Y)/34; d=np.hypot(u%1-.5,v%1-.5)[...,None]; P=np.where(d<.27,hx(C['creme']),hx(C[acc]))
    if ink=='chrome':
        D=nd.distance_transform_edt(G); D=np.minimum(D,26); D=nd.gaussian_filter(D,2.2); gy,gx=np.gradient(D); t=(Y/h)*2.2+gy*1.5-gx*.8+.03*bruit(r,h,w,70,2); v=.5+.5*np.sin(t*5.2); v=smooth(.05,.95,v)**1.4; v=v*.95+.05+.5*smooth(.9,1,np.sin(t*5.2+.6)); I=np.clip(v[...,None]*np.array([.98,1.,1.04]),0,1.1)
        if acc and r.random()<.5: I=I*(.35+.65*hx(C[acc]))+.25*np.clip(v[...,None]-.75,0,1)*2
    else: I=flat(ink)
    u=(nb>2.35)|((bruit(r,h,w,2,1)>2.5)); I=np.where((u&(ink!='chrome'))[...,None],I*.45+P*.55,I)
    return P,I
def decoupe(r,rgb,forme,rim=1.0,fibre=1.0,pli=True,ombre=True,froid=1.0,blanc=.97):
    """forme : masque large. Le papier est arraché autour."""
    h,w=forme.shape; dist=nd.distance_transform_edt(~forme)-nd.distance_transform_edt(forme)
    e=2.6*bruit(r,h,w,26,3)+1.1*bruit(r,h,w,5,2); d=dist+e*rim
    pap=smooth(1.2,-1.2,d); W=(2.5+5.5*np.clip(bruit(r,h,w,34,2)*.6+.5,0,2.4))*fibre; pr=smooth(1.1,-1.1,d+W+1.1*bruit(r,h,w,3,2))
    fib=np.array([.985,.965,.92])*(.90+.055*bruit(r,h,w,2.2,2))[...,None]*blanc; o=fib*(1-pr[...,None])+rgb*pr[...,None]
    if pli:
        s,us=froisse(r,h,w); s=s*froid; o=o*np.clip(1+.62*s,.42,1.6)[...,None]+np.clip(s,0,1)[...,None]*.16; o=o+(np.array([.93,.90,.84])-o)*(us*.42*smooth(-.6,.9,bruit(r,h,w,4,2)))[...,None]
    o=o*(1+.045*bruit(r,h,w,1.7,2))[...,None]; o=np.clip(o,0,1)
    if ombre:
        sh=nd.gaussian_filter(np.roll(pap,(7,3),(0,1)),6)*.62; A=pap+(1-pap)*sh; o=o*(pap/np.maximum(A,1e-4))[...,None]
    else: A=pap
    return Image.fromarray((np.dstack([o,A])*255).astype('uint8'),'RGBA')
def glyphe(ch,f,H,sx=1,sk=0):
    ft=ImageFont.truetype(font(f),int(H*1.35)); b=ft.getbbox(ch); s=H/(b[3]-b[1]) if ch not in '’-' else .62
    ft=ImageFont.truetype(font(f),int(H*1.35*s)); b=ft.getbbox(ch); w=b[2]-b[0]; m=Image.new('L',(w+8,b[3]-b[1]+8)); ImageDraw.Draw(m).text((4-b[0],4-b[1]),ch,255,font=ft)
    if sx!=1 or sk: m=m.transform((int(m.width*sx+abs(sk)*m.height),m.height),Image.AFFINE,(1/sx,sk/sx,-(sk*m.height/sx if sk>0 else 0),0,1,0),Image.BICUBIC)
    return np.asarray(m)>128
def lettre(r,ch,f,mat,acc,H,mode):
    G=glyphe(ch,f,H,r.uniform(.92,1.16),r.choice([0,0,0,.12,-.10])); pad=int(H*.17)+26; G=np.pad(G,pad); h,w=G.shape; P,I=encre(r,mat,G,h,w,acc)
    g=nd.gaussian_filter(G.astype(float),.8)[...,None]; rgb=P*(1-g)+I*g; k=H*r.uniform(.050,.085)+6
    if mode=='contour': M=nd.binary_fill_holes(nd.distance_transform_edt(~G)<k); M=nd.gaussian_filter(M.astype(float),H*.022)>.5
    else: # quatre coups de ciseaux
        ys,xs=np.where(G); a=[xs.min()-k,ys.min()-k,xs.max()+k,ys.max()+k]; j=lambda:r.uniform(-.055,.03)*H; m=Image.new('L',(w,h)); ImageDraw.Draw(m).polygon([(a[0]+j(),a[1]+j()),(a[2]-j(),a[1]+j()),(a[2]-j(),a[3]-j()),(a[0]+j(),a[3]-j())],255); M=np.asarray(m)>128; M|=nd.distance_transform_edt(~G)<7
    im=decoupe(r,rgb,M,1.25 if mode=='contour' else 1.0,1.1); b=im.getbbox(); return im.crop(b)
def titre(nom,texte,acc,autres,graine,H=360,q=80,lot=None,gothique=True):
    r=np.random.default_rng(graine); T=[c for c in texte if c!=' ']; n=len(T)
    neutres=[('creme','noir'),('noir','creme'),('kraft','noir'),('trame','noir'),('noir','chrome'),('journal','noir'),('creme','noir'),('noir','chrome'),('noir','creme'),('damier',acc)]
    vifs=[(acc,'noir'),('creme',acc),(acc,'creme'),('noir',acc)]+[x for o in autres for x in ((o,'noir'),(o,'creme'),('creme',o))]+[('raies','noir'),('pois','noir'),('couchant','creme')]
    r.shuffle(neutres); r.shuffle(vifs); vif=np.zeros(n,bool); vif[r.permutation(n)[:max(2,round(n*.56))]]=True
    # l'accent d'abord
    vs=[(acc,'noir')]+[v for v in vifs if v!=(acc,'noir')]; ims=[];lf=[];last=None; ni=vi=0; tot=0
    for i,c in enumerate(T):
        for _ in range(60):
            f=F[r.integers(len(F))]
            if f in lf[-5:] or (c in 'ÈÉ’' and f in('unifrakturcook',)) or (c=='-' and f in ('unifrakturcook','pirata-one')): continue
            break
        lf.append(f)
        if vif[i]: mat=vs[vi%len(vs)]; vi+=1
        else: mat=neutres[ni%len(neutres)]; ni+=1
        if mat[1]=='chrome' and f in('unifrakturcook','limelight','monoton','playfair-display','pirata-one','abril-fatface','rye'): f='rowdies'
        a=acc if r.random()<.6 or not autres else autres[r.integers(len(autres))]
        ims.append(lettre(r,c,f,mat,a,int(H*r.uniform(.84,1.0)),'contour' if r.random()<.70 else 'ciseaux'))
    # planche
    x=0;X=[];Hm=max(m.height for m in ims)
    for m in ims: X.append(x); x+=m.width+4
    A=Image.new('RGBA',(x,Hm))
    for m,xx in zip(ims,X): A.paste(m,(xx,0))
    A.save(f'{OUT}/{nom}.webp',quality=q,method=5,alpha_quality=80); json.dump(dict(w=x,h=Hm,H=H,t=texte,l=[[xx,m.width,m.height] for m,xx in zip(ims,X)]),open(f'{OUT}/{nom}.json','w'),separators=(',',':'))
    print(nom,x,Hm,os.path.getsize(f'{OUT}/{nom}.webp')//1024,'Ko')
def objet(nom,graine):
    r=np.random.default_rng(graine); m=Image.open(f'{HERE}/obj/{nom}.png').convert('RGBA'); b=m.getbbox(); m=m.crop(b); s=760/max(m.size); m=m.resize((int(m.width*s),int(m.height*s)),Image.LANCZOS); a=np.pad(np.asarray(m).astype(float)/255,((44,44),(44,44),(0,0))); h,w=a.shape[:2]; G=a[...,3]>.5; L=a[...,0]
    L=np.where(G,L,.9); L=np.clip((L-.5)*1.28+.50,0,1); L=L+.35*(L-nd.gaussian_filter(L,7)); Y,X=np.mgrid[0:h,0:w]; p=4.6; u,v=(X*.92+Y*.38)/p,(Y*.92-X*.38)/p; d=np.cos(u*2*np.pi)*np.cos(v*2*np.pi)*.5+.5
    t=smooth(-.30,.30,L+(d-.5)*.62-.5+.035*bruit(r,h,w,1.6,2)); rgb=(np.array([.065,.06,.06])+t[...,None]*np.array([.885,.875,.85]))
    M=nd.distance_transform_edt(~G)<11; M=nd.gaussian_filter(nd.binary_closing(M,iterations=9).astype(float),3)>.5; rgb=np.where(G[...,None],rgb,np.array([.955,.935,.89]))
    im=decoupe(r,rgb,M,1.5,.75,froid=.55); im=im.crop(im.getbbox()); im.save(f'{OUT}/o-{nom}.webp',quality=74,method=5,alpha_quality=75); print(nom,im.size,os.path.getsize(f'{OUT}/o-{nom}.webp')//1024,'Ko')
def tuile(nom,base,graine,force,q=62):
    r=np.random.default_rng(graine); n=1024; s=np.zeros((n,n));us=np.zeros((n,n))
    a,b=froisse(r,n,n,90); a=.55*a+.9*(a-nd.gaussian_filter(a,46))
    # raccord : un axe après l'autre
    k=smooth(.55,.97,np.abs(np.linspace(-1,1,n)))
    def ro(z):
        z=z*(1-k[None])+np.roll(z,n//2,1)*k[None]; return z*(1-k[:,None])+np.roll(z,n//2,0)*k[:,None]
    a=ro(a);b=ro(b); g=bruit(r,n,n,1.6,1)
    o=hx(base)*np.clip(1+force*a,.3,1.9)[...,None]+np.clip(a,0,1)[...,None]*force*.10; o=o+(np.array([.8,.78,.72])-o)*(b*.16*(1 if hx(base).mean()<.3 else .3)*smooth(-.4,1,bruit(r,n,n,4,2)))[...,None]; o=o*(1+.07*g)[...,None]+.010*g[...,None]
    Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(f'{OUT}/p-{nom}.webp',quality=q,method=5); print(nom,os.path.getsize(f'{OUT}/p-{nom}.webp')//1024,'Ko')
J=dict(
 v7=lambda:(titre('herbier','HERBIER','rose',['menthe','lilas','ciel','creme'],2015),titre('kitano','KITANO','ciel',['vermillon','creme','citron'],1990)),
 v6=lambda:(titre('videoclub','JC VIDÉO CLUB','vermillon',['citron','ciel','menthe'],1996),titre('boom','BOOM','acide',['roi','ciel'],31)),
 v5=lambda:(titre('projets','PROJETS','vermillon',['ciel','acide','rose','citron'],15),titre('imstyle','IMSTYLE','vermillon',['roi','menthe','citron'],18)),
 t1=lambda:(titre('generation','GÉNÉRATION 96’S','rose',['ciel','acide','orange','lilas','citron'],96),titre('foule','LA FOULE','vermillon',['ciel','citron','menthe','lilas'],17)),
 t2=lambda:(titre('lumiere','LUMIÈRE','rose',['lilas','orange','ciel'],7),titre('rivage','RIVAGE','ciel',['vermillon','creme','citron'],12),titre('mur','LE MUR','lilas',['citron','menthe','rose'],23)),
 t3=lambda:(titre('rembobine','REMBOBINE','orange',['menthe','roi','peche'],31),titre('impact','IMPACT','roi',['acide','creme'],41)),
 t4=lambda:(titre('six-step','SIX-STEP','menthe',['roi','rose','orange'],52),titre('encre','ENCRE','acide',['lilas','vermillon'],66),titre('trivieres','TRIVIÈRES','menthe',['orange','ciel','rose','citron'],2027)),
 d1=lambda:titre('n0','0123456789','rose',['ciel','acide','orange','citron'],101,300,72),
 d2=lambda:titre('n1','0123456789','roi',['lilas','menthe','orange','rose'],202,300,72),
 d3=lambda:titre('n2','0123456789','acide',['rose','ciel','vermillon','lilas'],303,300,72),
 p=lambda:(tuile('noir','#1b1a19',5,.62),tuile('creme','#eee5d2',6,.24),tuile('gris','#878787',8,.36)))
if __name__=='__main__':
    for g in sys.argv[1:]:
        if g.startswith('o-'):
            for n in g[2:].split(','): objet(n,sum(map(ord,n)))
        else: J[g]()
