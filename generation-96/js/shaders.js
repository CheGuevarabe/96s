// Toutes les images du site sont calculées ici, sauf le mur (img/mur.webp).
const HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 R, M;      // résolution, pointeur (-1 à 1)
uniform float T, P, K;  // temps, avancée dans la pièce, coup de grosse caisse
uniform float AS, EX;   // format de l'écran, champ élargi quand la pièce est vue par un trou du 96
vec2 view(){return (uv*2.-1.)*(EX>0.?vec2(EX):vec2(AS,1.));}
#define PXH (R.y*.5/max(EX,1.))
#define PI 3.14159265
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
// Silhouette, 1 unité de haut, pieds en y=0
float person(vec2 p,float s){
 float v=fract(s*.37+.11),x=abs(p.x),w=.018*sin(s*7.);
 float d=length((p-vec2(.006*sin(s*3.),.928))*vec2(1.14,.92))-.058;
 d=smin(d,seg(p,vec2(0,.80),vec2(0,.88))-.026,.03);
 d=smin(d,seg(vec2(x,p.y),vec2(.052,.775),vec2(.030,.54))-.050,.05);
 d=smin(d,seg(p,vec2(-.098,.775),vec2(-.122+w,.49))-.023,.045);
 d=smin(d,seg(p,vec2(.098,.775),vec2(.120+w,.50))-.023,.045);
 d=smin(d,seg(vec2(p.x-w*.5,p.y),vec2(-.036,.5),vec2(-.046,.03))-mix(.026,.047,clamp(p.y*2.,0.,1.)),.035);
 d=smin(d,seg(vec2(p.x-w*.5,p.y),vec2(.036,.5),vec2(.050,.03))-mix(.026,.047,clamp(p.y*2.,0.,1.)),.035);
 if(v>.5){float t=clamp((p.y-.30)/.26,0.,1.);d=smin(d,max(x-mix(.118,.070,t),max(.30-p.y,p.y-.58))*.95,.03);} // manteau
 return d;}
`
// Le chiffre. Un anneau et un arc, puis la même chose tournée de 180 degrés.
const GLYPH = `
const float RM=.73, SW=.48, R2=1.45, TA=1.2217;
uniform vec2 C9;
float sd9(vec2 p){
 p-=C9; float ring=abs(length(p)-RM)-SW*.5;
 vec2 q=p-vec2(RM-R2,0); float a=atan(q.y,q.x),d;
 if(a<0.&&a>-TA) d=abs(length(q)-R2)-SW*.5;
 else{ vec2 e=a>=0.?vec2(1,0):vec2(cos(TA),-sin(TA)); vec2 t=a>=0.?vec2(0,1):vec2(-sin(TA),-cos(TA));
  d=length(max(vec2(abs(dot(q,e)-R2)-SW*.5,dot(q,t)),0.)); }
 return min(ring,d);}
float sd96(vec2 p){return min(sd9(p),sd9(-p));}
`

export const HERO = HEAD + GLYPH + `
uniform sampler2D W9,W6;
uniform float FL,DZ,DIVE,NIGHT; uniform vec2 AIM;
uniform vec3 L9,L6;
const float H=.36, RI=RM-SW*.5;
float map(vec3 p){vec2 w=vec2(sd96(p.xy)+.03,abs(p.z)-H+.03);return min(max(w.x,w.y),0.)+length(max(w,0.))-.03;}
float glow(vec3 ro,vec3 rd,vec3 l,float t){vec3 q=ro-l;float b=dot(rd,q),c=dot(q,q),s=1./sqrt(max(c-b*b,.004));return s*(atan((t+b)*s)-atan(b*s));}
vec3 bg(vec3 rd){
 float y=rd.y*.5+.5;
 vec3 day=mix(vec3(1.,.50,.36),vec3(.96,.34,.55),smoothstep(.38,.62,y)); day=mix(day,vec3(.62,.36,.80),smoothstep(.58,.95,y));
 vec3 nit=mix(vec3(.12),vec3(.03),smoothstep(.40,.80,y));
 return mix(day,nit,NIGHT);}
vec3 pane(vec2 p,vec2 c,bool nine){
 vec2 s=.5+.5*(p-c)/RI; // le disque contient tout l'écran, et un peu plus
 return nine?texture(W9,s).rgb:texture(W6,s).rgb;}
vec3 front(vec2 p,vec3 n,float z){
 vec3 base=mix(vec3(.80,.20,.34),vec3(.40),NIGHT);
 float d9=length(p-C9),d6=length(p+C9);
 float top=.5+.5*n.y;
 vec3 c=base*mix(.55+.55*top,.65+.75*top,NIGHT);
 c*=mix(1.,.72+.28*smoothstep(-2.,1.6,p.y),1.-NIGHT);
 float i9=max(d9-RI,0.),i6=max(d6-RI,0.);
 c+=L9*(.55*exp(-i9*5.)+.10*exp(-i9*1.3))+L6*(.55*exp(-i6*5.)+.10*exp(-i6*1.3));
 // intérieur des trous
 vec2 e9=(C9-p)/max(d9,.001),e6=(-C9-p)/max(d6,.001);
 float in9=smoothstep(RI+.06,RI-.01,d9),in6=smoothstep(RI+.06,RI-.01,d6);
 c+=L9*in9*max(dot(n.xy,e9),0.)*1.15*smoothstep(H+.12,-.05,abs(z))+L6*in6*max(dot(n.xy,e6),0.)*1.15*smoothstep(H+.12,-.05,abs(z));
 return c;}
void main(){
 vec2 n=view();
 vec3 ro=vec3(AIM,DZ), rd=normalize(vec3(n,-1.6));
 float par=1.-DIVE; ro.xy+=M*vec2(.34,.12)*par; rd.xz=rot(-M.x*.06*par)*rd.xz; rd.yz=rot(M.y*.02*par)*rd.yz;
 vec3 col=bg(rd); float tm=40.; bool hit=false;
 // sol
 float tf=(FL-ro.y)/rd.y; bool fl=rd.y<0.&&tf>0.;
 // plaque
 float t0=(H-ro.z)/rd.z,t1=(-H-ro.z)/rd.z; t0=max(t0,0.);
 float tl=fl?min(t1,tf):t1; float t=t0;
 for(int i=0;i<56;i++){float d=map(ro+rd*t);if(d<.0015){hit=true;break;}t+=d;if(t>tl)break;}
 // les deux ouvertures, dans le plan z=0
 float tp=-ro.z/rd.z; vec3 pp=ro+rd*tp; float r9=length(pp.xy-C9),r6=length(pp.xy+C9);
 bool win=false;
 if(tp>0.&&(!hit||t>tp)){
  if(r9<RI+.02){col=pane(pp.xy,C9,true);win=true;tm=tp;}
  else if(r6<RI+.02){col=pane(pp.xy,-C9,false);win=true;tm=tp;}}
 if(hit&&!win){
  vec3 p=ro+rd*t;vec2 e=vec2(.002,-.002);
  vec3 nn=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
  col=front(p.xy,nn,p.z);
  col+=pow(1.-max(dot(nn,-rd),0.),4.)*bg(reflect(rd,nn))*.7;
  col*=.55+.45*smoothstep(FL,FL+.5,p.y); tm=t;}
 else if(fl&&!win){
  vec3 p=ro+rd*tf; tm=tf;
  vec3 fc=mix(vec3(.93,.42,.40),vec3(.16),NIGHT);
  float under=map(vec3(p.x,FL+.12,p.z)); fc*=mix(1.,smoothstep(-.1,.7,under),.6);
  float h9=C9.y-FL,h6=-C9.y-FL;
  fc+=L9*.5*h9/(1.+dot(p.xz-vec2(C9.x,0),p.xz-vec2(C9.x,0))*1.4+h9*h9)+L6*.5*h6/(1.+dot(p.xz-vec2(-C9.x,0),p.xz-vec2(-C9.x,0))*1.4+h6*h6);
  // reflet
  vec3 r=vec3(rd.x,-rd.y,rd.z),q=p; q.y+=.01; float rt=max((H-q.z)/r.z,0.),re=(-H-q.z)/r.z; bool rh=false;
  for(int i=0;i<30;i++){float d=map(q+r*rt);if(d<.006){rh=true;break;}rt+=d*1.05;if(rt>re)break;}
  vec3 rc=bg(r); float rp=-q.z/r.z; vec2 rq=(q+r*rp).xy;
  if(rh)rc=front((q+r*rt).xy,vec3(0,0,1),H);
  else if(rp>0.){ if(length(rq-C9)<RI)rc=L9; else if(length(rq+C9)<RI)rc=L6; }
  float fr=.16+.6*pow(1.-max(-rd.y,0.),5.);
  fc=mix(fc,rc,fr*exp(-rt*.12)); col=mix(fc,bg(vec3(rd.x,0,rd.z)),1.-exp(-tf*tf*.0016));}
 float fd=min(tm,30.),amt=mix(.085,.030,NIGHT)*pow(1.-DIVE,1.6);
 if(!win)col+=L9*glow(ro,rd,vec3(C9,.1),fd)*amt+L6*glow(ro,rd,vec3(-C9,.1),fd)*amt;
 // deux visiteurs, pour l'échelle
 for(int i=0;i<2;i++){
  float z=i==0?.95:.80,x=i==0?.02:.27,s=i==0?.60:.40; vec3 q=ro+rd*((z-ro.z)/rd.z); vec2 c=vec2(q.x-x,q.y-FL);
  if(ro.z>z+.3){ float px=1.6*s/(ro.z-z)/2.*R.y;
   float d=person(c/s,float(i)+1.); float a=smoothstep(.7,-.7,d*px);
   float rd2=person(vec2(c.x,-c.y)/s,float(i)+1.); float ra=smoothstep(2.,-2.,rd2*px)*.28;
   vec3 sh=mix(vec3(.16,.03,.09),vec3(.0,.008,.01),NIGHT);
   col=mix(col,sh,ra); sh+=(L9+L6)*.10*smoothstep(-.016,.0,d); col=mix(col,sh,a);} }
 o=vec4(col,1);}`

export const LUMIERE = HEAD + `
uniform float SKY; // combinaison de couleurs, continue
const vec3 W=vec3(2.7,1.5,6.4);
vec3 pick(int i,int k){
 // pièce, ouverture haut, ouverture bas
 if(i==0)return k==0?vec3(.95,.16,.52):k==1?vec3(1.,.55,.12):vec3(1.,.36,.22);
 if(i==1)return k==0?vec3(.98,.50,.14):k==1?vec3(.10,.66,.93):vec3(.55,.85,.95);
 if(i==2)return k==0?vec3(.14,.62,.92):k==1?vec3(1.,.28,.72):vec3(1.,.52,.80);
 if(i==3)return k==0?vec3(.66,.36,.84):k==1?vec3(.05,.12,.92):vec3(.12,.34,1.);
 return k==0?vec3(.20,.58,.50):k==1?vec3(1.,.70,.62):vec3(1.,.48,.50);}
vec3 pal(int k){float s=mod(SKY,5.);int a=int(floor(s)),b=int(mod(float(a)+1.,5.));return mix(pick(a,k),pick(b,k),smoothstep(0.,1.,fract(s)));}
float open(vec2 p){ // du rectangle au cercle
 float k=smoothstep(.15,.85,P); vec2 b=mix(vec2(1.45,.78),vec2(.98),k); float r=mix(.03,.97,k);
 vec2 q=abs(p-vec2(0,.12))-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 n=view(); float fit=min(1.,AS*.8);
 vec3 ro=vec3(M.x*.5,M.y*.14-.1,-P*1.5+(1.-fit)*1.2),rd=normalize(vec3(n/fit,-1.55)); rd.xz=rot(-M.x*.09)*rd.xz;
 vec3 c0=pal(0),c1=pal(1),c2=pal(2);
 vec3 tt=(sign(rd)*vec3(W.xy,W.z)-ro)/rd; tt.z=(-W.z-ro.z)/rd.z; if(tt.z<0.)tt.z=1e3;
 float t=min(tt.x,min(tt.y,tt.z)); vec3 p=ro+rd*t,nn=t==tt.z?vec3(0,0,1):t==tt.x?vec3(-sign(rd.x),0,0):vec3(0,-sign(rd.y),0);
 // coins adoucis, la pièce perd ses arêtes
 vec3 d=vec3(W.x-abs(p.x),W.y-abs(p.y),p.z+W.z); float cor=smoothstep(0.,1.1,min(max(d.x,d.z),min(max(d.y,d.z),max(d.x,d.y))));
 float E=0.; for(int i=0;i<9;i++){vec3 l=vec3((float(i%3)-1.)*.9,.12+(float(i/3)-1.)*.52,-W.z)-p;float q=dot(l,l);vec3 l1=l/sqrt(q);E+=max(dot(nn,l1),0.)*max(l1.z*-1.,0.)/(q+.12);}
 float k=.5+.5*p.y/W.y, sd=open(p.xy), deep=smoothstep(1.,-W.z,p.z);
 vec3 col=c0*(.42+.40*deep+.10*k)*mix(.86,1.,cor);
 col+=mix(c1,c2,.5)*E*.34;
 vec3 fond=mix(c0*.98+mix(c1,c2,.5)*.32*exp(-max(sd,0.)*2.4),c0*.9,.12); col=mix(col,fond,exp(-max(p.z+W.z,0.)*mix(1.5,2.6,step(.5,nn.y)))); // l'arête se dissout
 if(nn.z>.5){
  float px=1.55*fit*PXH/t; vec3 in_=mix(c2,c1,smoothstep(-.9,1.1,p.y)); in_+=.05*sin(T*.25+p.x)*c2;
  col=fond;
  col+=c1*.35*exp(-max(sd,0.)*14.);
  col=mix(col,in_*(1.+.05*K),smoothstep(.8,-.8,sd*px)); }
 if(nn.y>.5){ // sol satiné
  vec3 r=vec3(rd.x,-rd.y,rd.z); vec2 q=(p+r*((-W.z-p.z)/r.z)).xy; float bl=.06+.05*length(p.z+W.z);
  float a=smoothstep(bl,-bl,open(vec2(q.x,q.y))); float f=.18+.5*pow(1.-abs(rd.y),4.);
  col=mix(col,mix(c2,c1,.4),a*f); }
 // visiteurs
 for(int i=0;i<3;i++){
  float z=i==0?-3.9:i==1?-5.:-5.15,x=i==0?-.95:i==1?.72:.98,s=i==0?1.18:i==1?1.2:1.1; vec3 q=ro+rd*((z-ro.z)/rd.z); vec2 c=vec2(q.x-x,q.y+W.y);
  float px=1.55*fit*s*PXH/(ro.z-z);
  float dd=person(c/s,float(i)+2.),dr=person(vec2(c.x,-c.y)/s,float(i)+2.);
  col=mix(col,c0*.22,smoothstep(3.,-3.,dr*px)*.42*smoothstep(-.9,0.,c.y));
  vec3 sh=c0*.07+mix(c1,c2,.5)*.20*smoothstep(-.014,.0,dd); col=mix(col,sh,smoothstep(.8,-.8,dd*px)); }
 o=vec4(col,1);}`

export const RIVAGE = HEAD + `
uniform float DAY,CALM,FLASH; // 0 midi, 1 soir, 2 nuit
vec3 tri(vec3 a,vec3 b,vec3 c){return DAY<1.?mix(a,b,smoothstep(0.,1.,DAY)):mix(b,c,smoothstep(0.,1.,DAY-1.));}
vec2 sun(){return vec2(.34,mix(.62,.12,smoothstep(0.,1.,DAY*.95))-.5*smoothstep(1.,1.7,DAY));}
vec3 sky(vec3 d){
 float y=max(d.y,0.);
 vec3 hz=tri(vec3(.86,.93,.93),vec3(1.,.66,.46),vec3(.10,.27,.46)), md=tri(vec3(.50,.76,.88),vec3(.90,.50,.56),vec3(.035,.12,.27)), tp=tri(vec3(.14,.50,.75),vec3(.28,.30,.60),vec3(.010,.032,.10));
 vec3 c=mix(hz,md,smoothstep(0.,.22,y)); c=mix(c,tp,smoothstep(.12,.75,y));
 vec2 q=d.xy/max(-d.z,.1); float s=length(q-sun());
 vec3 sc=tri(vec3(1.,.98,.90),vec3(1.,.44,.26),vec3(.8,.3,.3));
 c+=sc*(.16*exp(-s*3.)+.12*exp(-s*9.))*smoothstep(1.9,1.2,DAY);
 c=mix(c,sc*1.04,smoothstep(.1035,.1,s)*smoothstep(1.8,1.4,DAY));
 float st=h21(floor(q*180.));vec2 f=fract(q*180.)-.5; c+=vec3(.8,.9,1.)*step(.9965,st)*smoothstep(.3,.0,length(f))*smoothstep(1.2,1.9,DAY)*(.4+.6*sin(T*1.5+st*900.)*.5+.3)*smoothstep(.02,.3,y);
 return c;}
float swell(vec2 p){float a=mix(1.,.25,CALM);return a*(.5*sin(p.y*1.1+T*.7+sin(p.x*.23)*1.3)+.3*sin(p.y*2.3+p.x*.6-T*.9)+.5*noise(p*vec2(.8,2.2)+vec2(T*.25,T*.4))+.28*noise(p*vec2(2.4,6.)-vec2(T*.3,T*.5)));}
void main(){
 vec2 n=view(); float hz=.10;
 vec3 ro=vec3(M.x*.5,1.75,0),rd=normalize(vec3(n.x,n.y-hz,-1.7)); vec3 col;
 vec3 flash=vec3(1.,.72,.5)*FLASH*.16;
 if(rd.y>0.)col=sky(rd)+flash*exp(-rd.y*2.);
 else{
  float t=ro.y/-rd.y; vec3 p=ro+rd*t; p.z=-p.z; // profondeur positive
  float shore=11.+1.2*sin(p.x*.16+1.)+.35*sin(p.x*.7)+mix(.75,.2,CALM)*sin(T*.45+p.x*.06)+.22*noise(p.xx*vec2(1.7,0)+T*.1);
  float e=.06; vec2 g=vec2(swell(p.xz+vec2(e,0)),swell(p.xz+vec2(0,e)))-swell(p.xz); float fade=1./(1.+p.z*p.z*.0009);
  vec3 nn=normalize(vec3(-g.x*.9*fade,e*9.,-g.y*1.3*fade)); vec3 r=reflect(rd,nn); r.y=abs(r.y)+.015;
  float f=.05+.95*pow(1.-max(dot(nn,-rd),0.),5.);
  vec3 deep=tri(vec3(.03,.36,.50),vec3(.12,.20,.40),vec3(.004,.022,.06)), shal=tri(vec3(.36,.74,.76),vec3(.62,.44,.50),vec3(.02,.09,.16));
  vec3 sea=mix(mix(shal,deep,smoothstep(0.,16.,p.z-shore)),sky(normalize(r)),clamp(f,0.,.92));
  vec2 sq=sun(); float gx=abs(n.x-sq.x*1.7); float gl=pow(noise(vec2(p.x*3.,p.z*2.2)+vec2(0,T*1.1))*noise(vec2(p.x*5.,p.z*3.7)-vec2(T*.7,0)),2.2);
  sea+=tri(vec3(1.,.96,.85),vec3(1.,.50,.28),vec3(.25,.4,.7))*gl*exp(-gx*gx*mix(6.,22.,fade))*3.2*smoothstep(2.,1.,DAY);
  sea+=flash*1.2;
  float ds=p.z-shore;
  float fo=smoothstep(.55,.0,abs(ds-.18+.5*noise(p.xz*2.)-.25))*(.45+.55*noise(p.xz*vec2(5.,9.)+T*.2)); fo+=.5*smoothstep(.12,.0,abs(ds-1.8+noise(vec2(p.x*.8,T*.3))))*step(.42,noise(p.xz*vec2(3.,7.)));
  vec3 dry=tri(vec3(.83,.70,.52),vec3(.78,.50,.42),vec3(.085,.12,.19)); dry+=flash*1.6; dry*=.93+.12*noise(p.xz*14.)-.10*smoothstep(.5,.8,noise(p.xz*2.3));
  vec3 wet=mix(dry*.56,sky(normalize(vec3(rd.x,-rd.y,rd.z))),.42);
  float wl=smoothstep(-2.2,-.7,ds+.4*noise(p.xz*vec2(1.2,.6))); vec3 sand=mix(dry,wet,wl);
  col=mix(sand,sea,smoothstep(-.12,.10,ds)); col=mix(col,tri(vec3(1.),vec3(1.,.85,.78),vec3(.32,.46,.6)),clamp(fo,0.,1.)*.85);
  col=mix(col,sky(vec3(rd.x,.004,rd.z)),1.-exp(-p.z*p.z*.00003));
 }
 // deux silhouettes : le grand, le petit
 for(int i=0;i<2;i++){
  float z=i==0?8.4:8.25,x=(i==0?-1.9:-1.15)*min(1.,AS),s=i==0?1.72:1.12;
  vec3 q=ro+rd*(z/-rd.z); vec2 c=vec2(q.x-x,q.y)/s; float px=1.7*s/z*R.y*.5,d=person(c,float(i)*2.+1.);
  // ombre couchée sur le sable
  if(rd.y<0.){vec3 g=ro+rd*(ro.y/-rd.y);vec2 u=vec2(g.x-x+(-g.z-z)*.55,-(-g.z-z)*.9)/s; col*=1.-.34*smoothstep(3.,-3.,person(u,float(i)*2.+1.)*px)*smoothstep(1.9,1.,DAY);}
  vec3 dk=tri(vec3(.10,.13,.17),vec3(.10,.05,.09),vec3(.002,.006,.015)),shirt=tri(vec3(.86,.12,.13),vec3(.62,.07,.10),vec3(.30,.03,.06));
  shirt=mix(shirt,shirt+.5*dk.b+vec3(.4),step(.74,noise(c*30.+float(i)*9.))*.5*smoothstep(2.,.6,DAY));
  vec3 b=mix(dk,shirt,step(.47,c.y)*step(c.y,.845)); b=mix(b,tri(vec3(.66,.44,.33),vec3(.4,.2,.18),vec3(.02,.02,.03)),step(.845,c.y)*step(c.y,.93));
  b+=flash*smoothstep(-.03,0.,d); col=mix(col,b,smoothstep(.8,-.8,d*px)); }
 o=vec4(col,1);}`

// Feux d'artifice en points additifs
export const FEUX_V = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T,FLIP; uniform vec4 S[6]; uniform float HUE[6];
out vec3 c; out float a;
float h(float n){return fract(sin(n*91.7)*47453.5453);}
void main(){
 // 180 étincelles par bouquet, chacune suivie de 4 fantômes : la traînée
 int b=gl_VertexID/900,n=gl_VertexID%900; float i=float(n/5),g=float(n%5); vec4 s=S[b]; float t=T-s.z,asp=R.x/R.y;
 float y0=h(i+s.w)*2.-1.,an=h(i*1.7+s.w)*6.2832,ring=step(.64,h(i*3.1)); vec3 d=vec3(sqrt(1.-y0*y0)*vec2(cos(an),sin(an)),y0);
 float sp=mix(.60,.33,ring)*(.90+.2*h(i*5.)),rise=.95,te=t-rise; vec2 p; float l;
 vec3 k=HUE[b]<.33?vec3(1.,.30,.16):HUE[b]<.66?vec3(.34,.70,1.):vec3(1.,.74,.28);
 if(te<0.){ // la montée
  float q=clamp(t/rise-(i/36.)*.10-g*.01,0.,1.),e=1.-pow(1.-q,2.2); p=vec2(s.x+.008*sin(t*22.+i),mix(.1,s.y,e)); a=i<36.&&t>0.?.55*(1.-i/36.):0.; l=1.1; k=vec3(1.,.8,.55);
 }else{
  float tg=max(te-g*.055*(1.+te*.6),0.),dr=1.-exp(-tg*2.3); p=s.xy+d.xy*sp*dr; p.y-=tg*tg*.05;
  a=smoothstep(3.2,1.1,te)*(1.-g*.19)*(.7+.3*sin(te*34.+i*7.)*smoothstep(1.,2.2,te)); l=(1.9-g*.24)*(1.+.8*exp(-te*5.)); k=mix(vec3(1.),mix(k,vec3(1.,.93,.8),ring*.75),smoothstep(.0,.28,te)); }
 if(s.z<0.)a=0.;
 float hz=.10; if(FLIP>.5){ float up=p.y-hz; p.y=hz-up*.62; p.x+=.018*sin(p.y*70.+T*3.)+.01*sin(p.y*170.-T*4.); a*=.34*step(0.,up)*smoothstep(-.42,-.1,p.y); l*=1.5; }
 c=k*1.5; gl_Position=vec4(p.x/asp*min(1.,asp),p.y,0,1); gl_PointSize=l*max(R.y/540.,.8)*3.4;}`
export const FEUX_F = `#version 300 es
precision highp float; in vec3 c; in float a; out vec4 o;
void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(c*a*(exp(-d*d*5.)*1.25+exp(-d*d*26.))*step(d,1.),1);}`

export const REMBOBINE = HEAD + `
uniform sampler2D TRACE; uniform float REW;
float caus(vec2 p){float s=0.;vec2 q=p;for(int i=0;i<4;i++){float f=float(i);q=p+vec2(cos(T*.31+q.y*1.7+f),sin(T*.27+q.x*1.9-f*1.3))*.62;s+=1./(.18+14.*abs(sin(q.x*2.1+f*.7+T*.12)*.5+sin(q.y*2.3-f)*.5));}return s*.25;}
vec3 scene(vec2 q){
 float a=AS; vec2 p=(q-.5)*vec2(a,1.); float per=1./(1.35-q.y*.75); vec2 w=vec2(p.x*per*2.6,per*3.4);
 float c=caus(w*1.3),c2=caus(w*1.3+.03);
 vec3 deep=vec3(.0,.30,.40),shal=vec3(.10,.74,.74); vec3 col=mix(shal,deep,smoothstep(.0,1.,q.y));
 col=mix(col,vec3(.02,.10,.22),smoothstep(.35,1.05,q.y)*.9);
 // carrelage du bassin
 vec2 g=abs(fract(w*2.2+.05*vec2(c,c2))-.5); col*=1.-.16*smoothstep(.455,.49,max(g.x,g.y))*smoothstep(1.,.2,q.y);
 col+=vec3(.55,.95,.85)*pow(c,1.6)*.55*smoothstep(1.05,.15,q.y);
 vec2 off=.012*vec2(sin(q.y*23.+T*1.1),cos(q.x*19.-T))+.004*c; vec4 tr=texture(TRACE,q+off);
 col=mix(col,vec3(1.,.24,.08),smoothstep(.0,.5,tr.r)*clamp(tr.r*1.6,0.,1.)); col=mix(col,vec3(1.,.95,.82),tr.g); return col;}
void main(){
 float w=REW; vec2 q=uv; float ln=floor(q.y*240.);
 float band=smoothstep(.09,.0,abs(fract(q.y+T*.11*(1.+w*8.))-.5)-.02);
 q.x+=(h11(ln+floor(T*30.))-.5)*(.0016+.02*w*band+.006*w); q.x+=.018*w*sin(q.y*9.+T*20.)*band;
 float foot=smoothstep(.035,.0,uv.y); q.x+=foot*(.05*sin(T*3.)+(h11(ln)-.5)*.08);
 float ch=.0022+.010*w; vec3 c=scene(q),e=scene(q-vec2(ch+.0050,0)),f=scene(q-vec2(ch*2.+.0110,0));
 vec3 lw=vec3(.3,.59,.11); float g=dot(c,lw),ge=dot(e,lw); vec3 cr=(c-g)*.25+(e-ge)*.45+(f-dot(f,lw))*.45; g+=(g-ge)*.55; c=(g+cr*1.12)*vec3(1.05,1.,1.02)+.035; c=c/(1.+c*.22)*1.14; // la couleur traîne derrière la lumière
 float sn=h21(vec2(floor(q.x*R.x*.22)+floor(T*24.)*7.,ln)); c+=step(1.-.05*w-.03*band*w-.25*foot,sn)*(.25+.6*w);
 c*=.95+.05*sin(uv.y*R.y*PI*.5); c+=.025*sin(T*.9+uv.y*3.);
 o=vec4(c,1);}`

export const MUR = HEAD + `
uniform sampler2D ATLAS; uniform vec2 O,V; uniform float Z,HOT; uniform vec2 ROW[64]; uniform float DEEP;
void main(){
 vec2 n=view(); float r2=dot(n,n); n*=1.+.045*r2+.05*length(V)*r2; 
 vec2 w=n*Z+O; vec2 gx=dFdx(w)/8.,gy=dFdy(w)/8.;
 float c=floor(w.x),fx=w.x-c; float y=w.y+DEEP*sin(c*2.4)+c*.37; float k=mod(c,8.); float yy=fract(-y/8.);
 vec2 cell=vec2(0,1);float id=0.; for(int i=0;i<7;i++){vec2 q=ROW[int(k)*7+i];if(yy>=q.x&&yy<q.x+q.y){cell=q;id=k*7.+float(i);break;}}
 float ly=(yy-cell.x)*8.,lh=cell.y*8.; vec2 hb=vec2(.5,lh*.5)-.018; vec2 d=abs(vec2(fx,ly)-vec2(.5,lh*.5))-hb+.012; float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-.012; sd+=(noise(w*26.)-.5)*.022+(noise(w*90.)-.5)*.010;
 vec2 s=vec2((k+fx)/8.,1.-yy); vec2 cs=V*.010;
 vec3 col=vec3(textureGrad(ATLAS,s+cs,gx,gy).r,textureGrad(ATLAS,s,gx,gy).g,textureGrad(ATLAS,s-cs,gx,gy).b);
 bool hot=abs(HOT-id)<.5; float dim=HOT<0.?1.:hot?1.05:.58; col*=dim;
 float px=PXH/Z; vec3 pap=vec3(.95,.90,.80)*(.88+.14*noise(w*160.))*(HOT<0.?1.:hot?1.:.6); col=mix(col,pap,smoothstep(-.7,.7,(sd+.004+.012*noise(w*9.+4.))*px)); col*=smoothstep(.7,-.7,sd*px); col*=1.-.30*smoothstep(.5,2.4,r2);
 o=vec4(col,1);}`

export const SIXSTEP = HEAD + GLYPH + `
uniform sampler2D WORDS; uniform float ROT[6]; uniform float SPIN;
void main(){
 vec2 n=view(); float fit=min(1.,AS*1.05); n/=fit;
 float tilt=mix(1.02,.16,smoothstep(.05,.8,P)); vec3 ro=vec3(0,0,3.1),rd=normalize(vec3(n+vec2(0,mix(.05,0.,P)),-1.55));
 ro.yz=rot(tilt+M.y*.06)*ro.yz; rd.yz=rot(tilt+M.y*.06)*rd.yz; ro.xz=rot(M.x*.08)*ro.xz; rd.xz=rot(M.x*.08)*rd.xz;
 vec3 sol=vec3(.20,.90,.66),blk=vec3(.030,.026,.030),rose=vec3(1.,.31,.66),ora=vec3(1.,.48,.12),bone=vec3(.95,.91,.83);
 float t=-ro.z/rd.z; vec2 p=t<0.?vec2(99.,0.):(ro+rd*t).xy; float r=length(p),a=atan(p.y,p.x)/(2.*PI);
 vec3 col=sol*mix(1.,.72,smoothstep(1.8,5.,r)); 
 float sh=length(p-vec2(-.10,-.16))-2.02; col*=1.-.55*smoothstep(.35,-.1,sh);
 float px=PXH*fit*1.55/abs(t); float ex=1.+.05*min(abs(SPIN),3.); float rr=r/ex;
 float in0=.60,dr=.236; int ring=int(floor((rr-in0)/dr));
 float disc=smoothstep(.8,-.8,(r-2.02*ex)*px);
 vec3 dc=blk;
 float th=a*2.*PI; float sheen=pow(abs(cos(th-.9-M.x*.5)),18.)+.6*pow(abs(cos(th+.6+M.x*.3)),40.); dc+=vec3(.55,.75,1.)*sheen*.20; dc*=.86+.14*sin(rr*420.);
 if(ring>=0&&ring<6){
  float f=(rr-in0)/dr-float(ring); float rs=0.; for(int i=0;i<6;i++)if(i==ring)rs=ROT[i];
  float v=clamp((f-.10)/.80,0.,1.); float ink=0.; float bl=clamp(SPIN*.006,-.03,.03);
  for(int i=0;i<8;i++){float u=-(a+rs)+bl*(float(i)/7.-.5); ink+=textureLod(WORDS,vec2(u,(5.-float(ring)+v)/6.),max(log2(2048./(px*2.*PI*max(rr,.3))),0.)).r;} ink/=8.;
  ink*=step(.10,f)*step(f,.90);
  float pr=smoothstep(0.,1.,(P-.40)/.16*2.-float(ring)/6.); ink*=pr; // le disque s'imprime quand le titre s'en va
  bool inv=ring==1||ring==4; vec3 rg=inv?(ring==1?rose:ora):dc; if(inv)rg*=1.-.10*sheen; vec3 tx=inv?blk:(ring==3?sol:bone);
  float gap=smoothstep(0.,1.5/px/dr,f)*smoothstep(1.,1.-1.5/px/dr,f); dc=mix(mix(dc,rg,pr),tx,ink)*mix(.4,1.,gap);
 }
 col=mix(col,dc,disc);
 // le macaron central
 float lab=smoothstep(.8,-.8,(r-.56*ex)*px); vec2 g=rot(-ROT[0]*2.*PI)*p; float gl=sd96(g*4.6)/4.6;
 col=mix(col,mix(bone,blk,smoothstep(.8,-.8,gl*px)),lab);
 o=vec4(col,1);}`

export const ENCRE_SIM = HEAD + `
uniform sampler2D S,SRC; uniform vec4 SEG; uniform vec2 VEL; uniform float INK,DT,RAD;
vec2 curl(vec2 p){float e=.02;float a=fbm(p+vec2(0,e))-fbm(p-vec2(0,e)),b=fbm(p+vec2(e,0))-fbm(p-vec2(e,0));return vec2(a,-b)/(2.*e);}
void main(){
 float a=AS; vec2 q=uv; vec4 c=texture(S,q); vec2 v=(c.ba-.5)*2.;
 vec2 f=curl(q*vec2(a,1.)*2.6+vec2(0,T*.05))*.030+vec2(0,-.018);
 vec2 b=q-(v*.55+f)*DT/vec2(a,1.); vec4 s=texture(S,b); vec2 e=1./R;
 vec4 bl=(texture(S,b+vec2(e.x,0))+texture(S,b-vec2(e.x,0))+texture(S,b+vec2(0,e.y))+texture(S,b-vec2(0,e.y)))*.25;
 s=mix(s,bl,vec4(.05,.05,.3,.3)); vec2 nv=(s.ba-.5)*2.*exp(-DT*1.5); float ink=s.r*exp(-DT*.42);
 vec2 p=q*vec2(a,1.),A=SEG.xy*vec2(a,1.),B=SEG.zw*vec2(a,1.); float d=length(B-A)>1e-5?seg(p,A,B):length(p-A); d+=.018*(noise(p*26.+T)-.5);
 float k=exp(-d*d/(RAD*RAD)); ink=max(ink,k*INK); nv+=VEL*k*INK;
 float src=texture(SRC,q).r; ink=max(ink,src*mix(.44,.98,smoothstep(.34,.50,fbm(q*vec2(a,1.)*6.+vec2(0,T*.12)))));
 o=vec4(ink,mix(s.g,ink,.02),clamp(nv,-1.,1.)*.5+.5);}`
export const ENCRE = HEAD + `
uniform sampler2D S;
float I(vec2 q){return texture(S,q).r;}
void main(){
 float a=AS; vec2 p=uv*vec2(a,1.); vec2 e=1.6/vec2(textureSize(S,0)); float gr=(fbm(p*42.)-.5)*.16;
 float i=I(uv); vec2 g=vec2(I(uv+vec2(e.x,0))-I(uv-vec2(e.x,0)),I(uv+vec2(0,e.y))-I(uv-vec2(0,e.y)));
 float old=texture(S,uv).g; float n=i+gr; float aa=max(fwidth(n),.01);
 vec3 green=vec3(.68,1.,.08),pink=vec3(.66,.44,1.),blk=vec3(.02,.022,.018);
 // trame de fond, encre ancienne
 float sc=R.y/9.; sc=clamp(sc,60.,110.); vec2 h=rot(.45)*p*sc; vec2 c=fract(h)-.5; float halo=clamp(old*1.5+i*.9,0.,1.);
 float dots=smoothstep(.06,-.06,length(c)-.62*sqrt(halo)*.92); vec3 col=mix(blk,pink*(.55+.45*halo),dots);
 vec2 cel=floor(p*34.),cf=fract(p*34.)-.5; float rn=h21(cel); float near=I((cel+.5)/34./vec2(a,1.)); float sp=smoothstep(.02,-.02,length(cf+.25*vec2(h11(rn*91.)-.5,h11(rn*57.)-.5))-.30*rn*step(.86,rn));
 col=mix(col,green,sp*smoothstep(.10,.25,near));
 // tache
 float ed=smoothstep(.36-aa,.36+aa,n),fi=smoothstep(.46-aa,.46+aa,n); col=mix(col,blk,ed); 
 vec3 nn=normalize(vec3(-g*3.2,.55)); float li=max(dot(nn,normalize(vec3(-.45,.65,.6))),0.);
 float ha=sin((p.x+p.y*1.7)*R.y*.20); float shd=smoothstep(.56,.36,li); vec3 gc=mix(green,vec3(.10,.42,.04),shd*step(0.,ha)*.85); gc=mix(gc,vec3(.95,1.,.75),smoothstep(.93,.97,li)*smoothstep(.02,.1,length(g)));
 float cr=fbm(p*8.+vec2(old*.6,-T*.015)),ck=smoothstep(.013,.003,abs(cr-.47))+smoothstep(.009,.002,abs(fbm(p*17.+3.)-.5))*step(.5,cr); gc=mix(gc,blk,clamp(ck,0.,1.)*.92); // la crasse
 col=mix(col,gc,fi);
 o=vec4(col,1);}`

export const IMPACT = HEAD + `
uniform sampler2D NUM; uniform vec4 HIT[8]; uniform vec3 HOLD; // x,y,charge
void main(){
 float a=AS; vec2 n=(uv*2.-1.)*vec2(a,1); vec3 rd=normalize(vec3(n,-1.7)); float ti=mix(.62,.22,smoothstep(0.,.8,P)); vec3 ro=vec3(0,0,2.);
 ro.yz=rot(ti)*ro.yz;rd.yz=rot(ti)*rd.yz; float t=-ro.z/rd.z; vec2 p=(ro+rd*t).xy+vec2(M.x*.03,0); vec2 q=p; float en=0.;
 for(int i=0;i<8;i++){ if(HIT[i].w<=0.)continue; vec2 d=p-HIT[i].xy; float r=length(d)+1e-4,ag=HIT[i].z,s=HIT[i].w;
  float w=exp(-pow((r-ag*2.1)*5.5,2.))*exp(-ag*1.25)*s, dent=exp(-r*r*mix(16.,7.,s))*s*.19*smoothstep(0.,.12,ag);
  q-=d/r*(w*.24+dent); en+=w*1.4+dent*.6; }
 vec2 hd=p-HOLD.xy; float hr=length(hd); q+=hd*exp(-hr*hr*5.)*HOLD.z*(1.1+.12*sin(T*60.)); en+=HOLD.z*exp(-hr*hr*9.)*.8;
 float sc=max(1.,1.52/a); vec2 tu=q*sc/vec2(3.3,1.65)+.5; float num=(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.)?texture(NUM,tu).r:0.;
 num*=smoothstep(.40,.56,P); float fr=34.*min(sc,1.9); float ly=q.y*fr; float w=mix(.07,.40,num)+en*.05; float f=abs(fract(ly)-.5); float aa=clamp(fwidth(ly)*.8,.001,.45);
 float line=smoothstep(w+aa,w-aa,f); line=mix(line,2.*w,smoothstep(.35,.9,fwidth(ly)));
 vec3 navy=vec3(.012,.020,.060),green=vec3(.55,1.,.16),ice=vec3(.94,.97,1.);
 vec3 c=mix(navy,vec3(.03,.07,.26),smoothstep(1.6,.0,length(p)));
 // marquages du terrain
 float yd=abs(fract(q.x*sc*1.6+.5)-.5)/1.6; float hash=smoothstep(.008,.004,yd)*step(.86,abs(q.y)*sc); c=mix(c,ice*.65,hash*.9);
 vec3 lc=mix(vec3(.18,.38,1.),green,num); lc=mix(lc,ice,clamp(en*1.1,0.,1.)*mix(.55,1.,num)); c=mix(c,lc,line);
 c*=1.-.35*smoothstep(1.,2.6,length(p)); c+=.05*K*num*green;
 o=vec4(c,1);}`

export const AUBE = HEAD + `
void main(){
 vec2 p=view(); float f=fbm(p*5.),g=h21(floor(p*220.)); vec3 c=vec3(.93,.89,.80)*(.93+.10*f)-.05*step(.93,g);
 o=vec4(c,1);}`
export const GENS_V = `#version 300 es
precision highp float;
layout(location=0) in vec4 I; // x, y, phase, graine
uniform vec2 R; uniform float OMB,TA,AS,EX; out vec2 q; out float s,ph;
void main(){
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); q=vec2(c.x*.7-.35,c.y*1.12-.06); s=I.w; ph=I.z;
 float h=TA*(.88+.24*fract(I.w*7.13)); vec2 p=I.xy;
 if(OMB>.5) p+=vec2(q.x*h+q.y*h*-1.5,q.x*h*-.22+q.y*h*-.62); else p+=q*h;
 gl_Position=vec4(p/(EX>0.?vec2(EX):vec2(AS,1.)),0,1);}`
export const GENS_F = `#version 300 es
precision highp float; in vec2 q; in float s,ph; out vec4 o; uniform float OMB;
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
void main(){
 float w=sin(ph)*.11,d=length((q-vec2(0,.92))*vec2(1.1,.95))-.075; float b=seg(q,vec2(0,.76),vec2(0,.52))-.115;
 b=min(b,seg(q,vec2(-.12,.76),vec2(-.15-w*.6,.48))-.034); b=min(b,seg(q,vec2(.12,.76),vec2(.15-w*.6,.48))-.034);
 float l=min(seg(q,vec2(-.05,.5),vec2(-.05+w,.02))-.052,seg(q,vec2(.05,.5),vec2(.05-w,.02))-.052); float f=min(min(d,b),l); float aa=fwidth(f)+.004;
 float al=smoothstep(aa,-aa,f); if(al<.01)discard;
 if(OMB>.5){o=vec4(.10,.09,.09,al*.42*smoothstep(1.15,.0,q.y));return;}
 vec3 dk=vec3(.10,.07,.11),c=dk; float k=fract(s*3.77);
 if(b<=min(d,l)||q.y>.5&&d>0.){ float n=floor(fract(s*7.91)*8.); vec3 t=n<1.?vec3(1.,.31,.66):n<2.?vec3(.21,.76,1.):n<3.?vec3(1.,.48,.12):n<4.?vec3(.74,.55,1.):n<5.?vec3(.24,.94,.70):n<6.?vec3(.72,1.,.11):n<7.?vec3(.18,.36,1.):vec3(1.,.23,.13); c=k<.46?t:mix(dk,vec3(.24),k); }
 if(d<=0.) c=vec3(mix(.62,.24,fract(s*5.31))); if(d<=0.&&q.y>.93)c=mix(vec3(.08,.05,.06),vec3(.30),step(.8,fract(s*9.7)));
 c*=.80+.28*smoothstep(-.12,.14,q.x); o=vec4(c,al);}`

// Passage d'une pièce à l'autre : toujours par une ouverture
export const PASSE = HEAD + `
uniform sampler2D A,B; uniform float K0,KIND;
void main(){ // un trou déchiré dans la feuille
 float a=R.x/R.y; vec2 p=(uv*2.-1.)*vec2(a,1); float k=K0*K0*(3.-2.*K0); float s=k*length(vec2(a,1.))*1.12; float d;
 if(KIND<.5) d=length(p)-s;
 else if(KIND<1.5){vec2 q=abs(p)-vec2(1.25,.8)*s*1.35;d=length(max(q,0.))+min(max(q.x,q.y),0.);}
 else{vec2 q=p+vec2(0,s*.35);vec2 b=vec2(.72*s,.9*s)*1.25;d=q.y>0.?length(q)-b.x:max(abs(q.x)-b.x,-q.y-b.y*1.4);}
 float rough=(fbm(p*3.2+KIND*9.)-.47)*.34*min(s*1.6,1.)+(noise(p*42.)-.5)*.022+(noise(p*120.)-.5)*.010; d+=rough; float fib=.010+.030*noise(p*7.+3.)*min(s*3.,1.);
 float z=1.+.22*(1.-k); vec3 c0=texture(A,(uv-.5)/(1.+.30*k)+.5).rgb,c1=texture(B,(uv-.5)*z+.5).rgb; vec3 g=textureLod(B,(uv-.5)*.6+.5,6.).rgb;
 float ed=1.-k; c0=mix(c0,c0*.35,k*.8); c0*=1.-.55*exp(-max(d,0.)*16.)*ed;
 c1=mix(c1,c1*.55,exp((d+fib)*14.)*step(d,-fib)*ed); vec3 pap=vec3(.965,.93,.86)*(.86+.16*noise(p*90.)); vec3 c=mix(c1,pap,smoothstep(-fib-1.5/R.y,-fib+1.5/R.y,d));
 o=vec4(mix(c0,c,smoothstep(1.5/R.y,-1.5/R.y,d)),1);}`

// Finition : halo, grain, et le demi-tour de cassette
export const FIN = HEAD + `
uniform sampler2D A,B; uniform float ANG,MIXB,GR,LITE,SPI,CELL; uniform vec2 SA,SB; uniform vec3 MA,HA,MB,HB; // S : face, photocopie. M, H : les deux encres
const vec3 NOIR=vec3(.028,.024,.032);
float gr2(vec2 g){return h21(g+fract(floor(T*14.)*.0713)*vec2(97.,61.))+h21(g*.73+fract(floor(T*14.)*.137)*vec2(31.,83.))-1.;}
vec3 tk(sampler2D s,float an,float zo,vec2 m,vec2 S,vec3 I1,vec3 I2){ float a=R.x/R.y; vec2 p=rot(an)*m*zo; vec2 q=p/vec2(a,1.)*.5+.5;
 vec3 c=texture(s,q).rgb; vec3 b=textureLod(s,q,3.5).rgb*.5+textureLod(s,q,5.).rgb*.5; float l=dot(b,vec3(.3,.6,.1)); c+=max(b-.42,0.)*mix(.30,.10,LITE)*smoothstep(.2,.9,l);
 vec2 v=q-.5; c*=1.-dot(v,v)*.38*(1.-S.y);
 if(S.x>.0){ // la photocopieuse : contraste dur, deux encres
  float g=gr2(floor(gl_FragCoord.xy/CELL)),L=dot(c,vec3(.32,.56,.12));
  float t=clamp((L-.20)*2.3+g*.40+.03*(noise(vec2(q.x*R.x*.06,1.))-.5),0.,1.),h=clamp((L-.80)*5.+g*.30,0.,1.);
  vec3 d=mix(mix(NOIR,I1,t),I2,h); c=mix(c+g*.075,d,S.y); }
 return c;}
void main(){
 float a=R.x/R.y,s=sin(ANG); s*=s; float zo=1.-.30*s; vec2 p=(uv*2.-1.)*vec2(a,1),m=p; vec3 c; float fib=0.;
 // le demi-tour : deux spirales, comme deux bobines qui s'emballent
 vec2 ax=a>1.?vec2(a*.42,0):vec2(0,.46); float sp=s*SPI,near=9.;
 if(sp>.001)for(int i=0;i<2;i++){vec2 e=i==0?ax:-ax,d=m-e;float r=length(d);near=min(near,r);m=e+rot((i==0?1.:-1.)*sp*6.*exp(-r*1.55))*d;}
 if(MIXB<=0.)c=tk(A,ANG,zo,m,SA,MA,HA); else if(MIXB>=1.)c=tk(B,ANG-PI,zo,m,SB,MB,HB);
 else{ vec2 n=vec2(.94,.34); float L=dot(abs(vec2(a,1.)),n)+.35; float d=dot(p,n)-mix(-L,L,MIXB)+(fbm(p*2.1+4.)-.47)*.55+(noise(p*34.)-.5)*.030+(noise(p*110.)-.5)*.012,fb=.018+.05*noise(p*6.);
  if(d>0.){c=tk(A,ANG,zo,m,SA,MA,HA);c*=1.-.6*exp(-d*9.);}else c=tk(B,ANG-PI,zo,m,SB,MB,HB);
  fib=smoothstep(-1.5/R.y,1.5/R.y,d+fb)*step(d,0.); }
 if(sp>.001){ float l=dot(c,vec3(.3,.6,.1)); vec3 ne=mix(vec3(.02,.28,1.),vec3(1.,.04,.92),smoothstep(.30,.70,.5+.5*sin(l*5.+near*13.-T*3.))); ne=mix(ne,vec3(1.,.66,.55),smoothstep(.86,1.,sin(near*29.+l*9.))); c=mix(c,ne*(.30+.95*l+.35*smoothstep(.0,.5,near)),sp*.72); }
 c=mix(c,vec3(.965,.93,.86)*(.86+.16*noise(p*90.)),fib);
 float g=h21(gl_FragCoord.xy+fract(T*7.31)*vec2(97.,61.))+h21(gl_FragCoord.xy*.5+fract(T*3.7)*vec2(31.,83.))-1.; float lu=dot(c,vec3(.3,.6,.1)); c+=g*GR*(.55+.45*smoothstep(1.,.2,lu));
 o=vec4(c,1);}`
