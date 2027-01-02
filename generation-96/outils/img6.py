# images posées telles quelles (webp) + js/images.js (taille, couleur dominante)
import json,os
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
G='/home/user/96s/generation-96/'
import glob
N=[os.path.basename(f)[:-4] for f in glob.glob('im6/*.png')]
NON=set('h2160 art27 film22 film85 ph224 ph130 vrac45 manga22 affiche65 affiche71 cover16 cover61 fame29 fame39 fame35 racine103'.split())
def dos(n):
    import re
    k=re.match('[a-z]+',n)[0]; i=int(n[len(k):])
    if k=='affiche': return 'affiches'
    if k=='livres': return 'livres'
    if k=='manga': return 'manga'
    if k=='cover': return 'pochettes'
    if k=='fame' and 8<=i<=40: return 'turrell'
    if k in('film','seq','brac','racine','sport'): return 'scenes'
    return 'herbier'
def go(n):
    d=dos(n); os.makedirs(G+d,exist_ok=True); im=Image.open(f'im6/{n}.png').convert('RGB')
    if n in('ph64',): w,h=im.size; im=im.crop((4,4,w-4,h-6))
    im.save(f'{G}{d}/{n}.webp',quality=80,method=5)
    a=np.asarray(im.resize((24,24)),np.float32).reshape(-1,3); s=a.max(1)-a.min(1)+8; c=(a*s[:,None]).sum(0)/s.sum(); return n,[d,im.width,im.height,'#%02x%02x%02x'%tuple(int(v) for v in c)]
if __name__=='__main__':
    with P(3) as p: R=dict(p.map(go,sorted(set(N)-NON),chunksize=8))
    import re; K=sorted(R,key=lambda n:(re.match('[a-z]+',n)[0],int(re.sub('[a-z]','',n))))
    open(G+'js/images.js','w').write('// dossier, largeur, hauteur, couleur dominante\nexport default {\n'+',\n'.join(f'{n}:{json.dumps(R[n],separators=(",",":"))}' for n in K)+'\n}\nexport const PAQUETS = null // rempli par outils/paquets.py\n'); print(len(K))
