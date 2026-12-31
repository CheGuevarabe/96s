from lettres import *
n=760; Y,X=np.mgrid[0:n,0:n]/n*2-1; R=np.hypot(X,Y); T=np.arctan2(Y,X)
def sort(nom,a): Image.fromarray(np.dstack([np.full((n,n,3),255,'uint8'),(np.clip(a,0,1)*255).astype('uint8')]),'RGBA').save(f'{OUT}/m-{nom}.webp',quality=40,method=5,alpha_quality=62); print(nom,os.path.getsize(f'{OUT}/m-{nom}.webp')//1024,'Ko')
r=np.random.default_rng(3); b=bruit(r,n,n,120,4); g=r.random((n,n))
d=np.abs(R-.70-.035*b); a=np.exp(-(d/.085)**2)*1.35; sp=smooth(.0,.05,a-g*.9); 
for k in range(420): 
    t=r.random()*6.28; q=.70+r.normal()*.16; s=abs(r.normal())*.010+.002; cx,cy=q*np.cos(t),q*np.sin(t); y0,x0=int((cy+1)/2*n),int((cx+1)/2*n); w=int(s*n)+2; sl=np.s_[max(0,y0-w):y0+w+1,max(0,x0-w):x0+w+1]; sp[sl]=np.maximum(sp[sl],smooth(s,s*.6,np.hypot(X[sl]-cx,Y[sl]-cy)))
for k in range(9):
    x0=r.uniform(-.62,.62); y0=np.sqrt(max(0,.49-x0*x0)); L=r.uniform(.08,.30); w=r.uniform(.005,.011); sp=np.maximum(sp,smooth(w,w*.5,np.abs(X-x0-.006*np.sin(Y*30)))*(Y>y0)*(Y<y0+L)); sp=np.maximum(sp,smooth(w*1.7,w,np.hypot(X-x0,Y-y0-L)))
sort('spray',np.where(a>.9,1,sp))
r=np.random.default_rng(8); o=np.zeros((n,n))
for k in range(7):
    c=-.72+k*.24+r.uniform(-.05,.05); u=X*.96+Y*.28; v=Y*.96-X*.28-c-.05*np.sin(u*2+k); f=bruit(r,n,n,9,2); st=nd.uniform_filter1d(r.random((n,n)),160,axis=1); st=(st-st.mean())/st.std(); L=r.uniform(.62,.98); e=smooth(.15,.10,np.abs(v)+.012*st)*smooth(L,L-.12,np.abs(u+r.uniform(-.12,.12))+.05*st); o=np.maximum(o,e*smooth(-1.6,-.9,st+.5*f))
sort('brosse',o)
u,v=(X+Y)*22,(X-Y)*22; dd=np.hypot(u%1-.5,v%1-.5); sort('trame',smooth(.05,-.05,dd-.74*np.sqrt(np.clip(1.05-R/.93,0,1))))
r=np.random.default_rng(5); q=np.abs(((T/(2*np.pi)*26)%1)-.5)*2; o=smooth(.42,.50,q+.03*bruit(r,n,n,30,3))*smooth(.98,.90,R+.03*bruit(r,n,n,20,2))*smooth(.20,.24,R); o*=smooth(-2.0,-1.5,bruit(r,n,n,3,2)); sort('rayons',o)
