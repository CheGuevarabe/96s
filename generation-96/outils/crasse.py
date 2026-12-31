from tirage import *
# la crasse Dorohedoro : suie, coulures, éclaboussures ; et le voile de grain
r=np.random.default_rng(86); n=1600
b=lambda s,o=3:bruit(r,n,n,s,o)
s=smooth(.9,2.4,b(260)+.35*b(40))*.55; cou=np.zeros((n,n),np.float32)
for i in range(46):
    x=r.integers(n);y=r.integers(n);L=int(r.uniform(80,620));w=r.uniform(1.5,8); yy=np.arange(y,min(n,y+L)); t=(yy-y)/L; xx=x+np.cumsum(r.normal(0,.35,len(yy)))
    for j,(a,c) in enumerate(zip(yy,xx)): q=w*(1-.6*t[j]); x0=int(c-q);x1=int(c+q)+1; cou[a,max(0,x0):max(0,min(n,x1))]=np.maximum(cou[a,max(0,x0):max(0,min(n,x1))],.75*(1-t[j]**3))
cou=nd.gaussian_filter(cou,1.1)*smooth(-1.6,.6,b(18)); ecl=np.zeros((n,n),np.float32)
for i in range(420):
    x,y=r.random(2)*n; q=min(16,1.2+r.pareto(1.7)*1.6); ecl[max(0,int(y-q)):int(y+q)+1,max(0,int(x-q)):int(x+q)+1]=np.maximum(ecl[max(0,int(y-q)):int(y+q)+1,max(0,int(x-q)):int(x+q)+1],(np.hypot(*np.mgrid[max(0,int(y-q))-y:min(n,int(y+q)+1)-y,max(0,int(x-q))-x:min(n,int(x+q)+1)-x][:2])<q)*.8)
A=np.clip(np.maximum(np.maximum(s,cou),nd.gaussian_filter(ecl,.8)),0,1)*(.8+.2*np.clip(b(3,1),-1,1)); k=smooth(.86,1,np.abs(np.linspace(-1,1,n))); A=A*(1-k[None])*(1-k[:,None])
C=np.broadcast_to(np.array([.045,.065,.03]),(n,n,3)); Image.fromarray((np.dstack([C,A])*255).clip(0,255).astype('uint8')).resize((1200,1200),3).save('/home/user/96s/generation-96/papier/crasse.webp',quality=40,alpha_quality=55,method=6)
g=grain(384,384,r,.95); L=(g>0).astype(np.float32); a=np.clip(np.abs(g)*.42-.10,0,1); Image.fromarray((np.dstack([L,L*.99,L*.93,a])*255).clip(0,255).astype('uint8')).save('/home/user/96s/generation-96/papier/grain.webp',quality=30,alpha_quality=60,method=6)
# la chambre dans la chambre
im=Image.open('/home/user/96s/media/chambre.png').convert('RGB'); W,H=im.size; x0,y0,x1,y1=[int(v) for v in (.372*W,.345*H,.497*W,.565*H)]
a=im.copy()
for _ in range(5):
    q=a.resize((x1-x0,y1-y0),Image.LANCZOS); a=im.copy(); a.paste(q,(x0,y0))
a.save('ph/droste.png')
for f in('crasse','grain'): print(f,os.path.getsize(f'/home/user/96s/generation-96/papier/{f}.webp')//1024)
