import sys; sys.path.insert(0,'.')
import lettres as L, numpy as np, json, os
from PIL import Image
L.C.update(acide='#c2ff00',rouge='#e3202b',violet='#a24bff',jaune='#ffd400',nuit='#10200f')
# police, papier, encre, accent, découpe — chaque 9 et chaque 6 a une boucle franche et un contraste fort
A={'9':('alfa-slab-one','acide','noir','acide','contour'),'6':('bowlby-one','noir','creme','rose','ciseaux'),'’':('chango','rose','noir','rose','contour'),'S':('bungee','ciel','noir','ciel','contour')}
def refait(nom,choix,graine,H):
    j=json.load(open(f'pieces/{nom}.json')) if os.path.exists(f'pieces/{nom}.json') else None
    src=Image.open(f'{P}{nom}.webp').convert('RGBA'); pos=LET[nom]; T=[c for c in pos['t'] if c!=' ']; ims=[src.crop((x,0,x+w,h)) for x,w,h in pos['l']]; r=np.random.default_rng(graine)
    for i,c in enumerate(T):
        if c in choix: f,p,e,a,m=choix[c]; ims[i]=L.lettre(r,c,f,(p,e),a,int(H*(.96 if c!='’' else 1)),m)
    x=0;X=[];Hm=max(m.height for m in ims)
    for m in ims: X.append(x); x+=m.width+4
    im=Image.new('RGBA',(x,Hm)); [im.paste(m,(xx,0)) for m,xx in zip(ims,X)]; im.save(f'{P}{nom}.webp',quality=80,method=5,alpha_quality=80); LET[nom]=dict(w=x,h=Hm,l=[[xx,m.width,m.height] for m,xx in zip(ims,X)],t=pos['t'],**({'H':pos['H']} if 'H' in pos else {})); print(nom,x,Hm)
P='/home/user/96s/generation-96/papier/'; J='/home/user/96s/generation-96/js/lettres.js'; s=open(J).read(); t=s.index('export default '); LET=json.loads(s[t+15:].rstrip().rstrip(';'))
refait('generation',A,961,360)
refait('n0',{'6':('bowlby-one','jaune','noir','orange','contour'),'9':('alfa-slab-one','noir','creme','rose','contour')},962,300)
refait('n1',{'6':('archivo-black','rose','noir','rose','contour'),'9':('alfa-slab-one','orange','noir','orange','ciseaux')},963,300)
refait('n2',{'6':('alfa-slab-one','noir','acide','acide','ciseaux'),'9':('bowlby-one','creme','rouge','rouge','contour'),'8':('bowlby-one','violet','noir','lilas','contour')},964,300)
open(J,'w').write(s[:t+15]+json.dumps(LET,ensure_ascii=False,separators=(',',':'))+'\n')
