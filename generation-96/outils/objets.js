// Seize objets sculptés en équations, photographiés en noir et blanc.
const PRE = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform vec2 J;
#define PI 3.14159265
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyz(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
float cyx(vec3 p,float r,float h,float k){return cyz(p.zyx,r,h,k);}
float cyy(vec3 p,float r,float h,float k){return cyz(p.xzy,r,h,k);}
float tor(vec3 p,float r,float t){return length(vec2(length(p.xy)-r,p.z))-t;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smx(float a,float b,float k){return -sm(-a,-b,k);}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
`
const POST = `
vec3 nrm(vec3 p){vec2 e=vec2(.0008,-.0008);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.035*float(i);s+=w*(h-map(p+n*h).x);w*=.7;}return clamp(1.-3.2*s,0.,1.);}
float sha(vec3 p,vec3 l){float t=.02,r=1.;for(int i=0;i<40;i++){float d=map(p+l*t).x;r=min(r,9.*d/t);t+=clamp(d,.02,.2);if(d<.0005||t>5.)break;}return clamp(r,0.,1.);}
float env(vec3 r){return .10+.75*smoothstep(.1,.9,r.y)+.9*smoothstep(.80,.88,dot(r,normalize(vec3(-.6,.55,.6))))+.55*smoothstep(.86,.90,dot(r,normalize(vec3(.8,.2,.55))));}
void main(){
 vec2 n=((gl_FragCoord.xy+J)/R*2.-1.); vec3 ro=vec3(0,0,CAM),rd=normalize(vec3(n,-2.6)); mat2 a=rot(YAW),b=rot(PIT); ro.yz=b*ro.yz;rd.yz=b*rd.yz;ro.xz=a*ro.xz;rd.xz=a*rd.xz;
 float t=0.;vec2 h=vec2(1,0);bool ok=false; for(int i=0;i<220;i++){h=map(ro+rd*t);if(h.x<.0007){ok=true;break;}t+=h.x*STEP;if(t>12.)break;}
 if(!ok){o=vec4(0);return;}
 vec3 p=ro+rd*t,q=nrm(p); vec3 l=normalize(vec3(-.65,.75,.60)),l2=normalize(vec3(.9,.15,.5)); l.yz=b*l.yz;l.xz=a*l.xz;l2.yz=b*l2.yz;l2.xz=a*l2.xz;
 vec2 m=mat(p,q,h.y); float A=ao(p,q),d=max(dot(q,l),0.)*sha(p+q*.004,l); vec3 r=reflect(rd,q); r.xz=rot(-YAW)*r.xz; r.yz=rot(-PIT)*r.yz;
 float fr=pow(1.-max(dot(q,-rd),0.),4.); float c=m.x*(.13*A+1.05*d+.30*max(dot(q,l2),0.)*A)+m.y*(.35+.65*fr)*env(r)*mix(.35,1.,A)+fr*.10*A;
 c=c/(c+.62)*1.62; o=vec4(vec3(pow(clamp(c,0.,1.),1./1.7)),1); }`
// mat() renvoie (clarté de la matière, brillance)
const S = {
 oeil: [4.6, -.18, -.05, .8, `
 float am(vec2 q){ float w=pow(clamp(1.-pow(abs(q.x)/1.0,2.),0.,1.),.62); return max(q.y-.47*w,-q.y-.33*w); }
 float sk(vec2 q){ return .80*sqrt(max(.01,1.-pow(q.x/1.34,2.)-pow(q.y/1.02,2.))); }
 vec2 map(vec3 p){ vec2 r=vec2(9,0); r=U(r,length(p+vec3(0,0,.08))-.80,1.);
  float a=am(p.xy); float s=el(p,vec3(1.34,1.02,.80)); s-=.05*exp(-pow((a-.10)*9.,2.)); s+=.030*exp(-pow((a-.22-.05*step(0.,p.y))*22.,2.)); s=max(s,-p.z+.05); s=smx(s,-a*.75,.07); r=U(r,s*.8,2.);
  for(int i=0;i<17;i++){float f=(float(i)-8.)/8.,x=f*.90,w=pow(max(0.,1.-x*x),.62); vec2 e=vec2(x,.47*w+.02); vec3 a0=vec3(e,sk(e)-.02),b=a0+vec3(f*.14,.05,.17),c=b+vec3(f*.13,.17,.08); r=U(r,min(cap(p,a0,b,.018),cap(p,b,c,.011)),3.);
   if((i&1)==0){vec2 g=vec2(x,-.33*w-.02);vec3 k=vec3(g,sk(g)-.02);r=U(r,cap(p,k,k+vec3(f*.10,-.09,.10),.009),3.);} }
  return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5){ vec3 q=p; float a=length(q.xy-vec2(.05,.06)); float th=atan(q.y-.06,q.x-.05); float ir=smoothstep(.40,.385,a); float v=.85-.25*fbm(q.xy*9.)*smoothstep(.45,.8,a); v=mix(v,.22+.55*fbm(vec2(th*9.,a*6.))+.25*smoothstep(.30,.18,a),ir); v*=1.-.8*smoothstep(.33,.40,a)*smoothstep(.43,.39,a); v=mix(v,.0,smoothstep(.175,.165,a)); return vec2(v,.75);} if(m<2.5)return vec2(.50+.18*fbm(p.xy*14.),.10); return vec2(.03,.12);}`],
 pasteque: [4.7, -.35, .22, .8, `
 vec2 map(vec3 p){ p.xy=rot(.28)*p.xy; p.y+=.42; float s=length(p)-1.18; float w=max(s,abs(p.z)-.30+.0*p.y); w=max(w,-p.y); float bite=length(p-vec3(.58,.98,.0))-.26; float b2=length(p-vec3(.30,1.16,.0))-.20; w=max(w,-min(bite,b2)); return vec2(w-.012,1.);}
 vec2 mat(vec3 p,vec3 n,float m){ p.xy=rot(.28)*p.xy; p.y+=.42; float r=length(p.xy),a=atan(p.y,p.x); float v=.52+.14*fbm(p.xy*13.); v=mix(v,.95,smoothstep(1.0,1.05,r)); v=mix(v,.10+.20*step(.5,noise(vec2(a*16.,p.z*3.))),smoothstep(1.105,1.12,r));
  if(r<.98)for(int i=0;i<3;i++){float R0=.45+.20*float(i),k=floor(a/PI*(4.+float(i)*2.)),c=(k+.5)*PI/(4.+float(i)*2.);vec2 q=p.xy-R0*vec2(cos(c),sin(c));q=rot(c+PI*.5)*q;v=mix(v,.015,smoothstep(.034,.026,length(q*vec2(1.9,1.))));} return vec2(v,.30);}`],
 tournesol: [4.9, .25, .12, .55, `
 vec2 map(vec3 p){ p.y-=.25; vec2 r=vec2(9,0); float d=el(p,vec3(.50,.50,.19)); d+=.018*sin(p.x*52.)*sin(p.y*52.); r=U(r,d,1.);
  for(int k=0;k<3;k++){float N=17.,a=atan(p.y,p.x)+float(k)*.17,s=2.*PI/N,id=floor(a/s+.5);a-=id*s;vec3 q=vec3(length(p.xy)*cos(a),length(p.xy)*sin(a),p.z+.06*float(k)); float L=.35+.06*sin(id*5.3+float(k)*2.); q.z-=.10*sin((q.x-.45)*4.)+.05*sin(id*3.); r=U(r,el(q-vec3(.50+L*.62,0,0),vec3(L,.115,.030)),2.);}
  r=U(r,cap(p,vec3(0,-.3,-.12),vec3(.10,-1.7,-.2),.050),3.); r=U(r,el((p-vec3(.36,-1.12,-.1)),vec3(.36,.15,.035)),3.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.05+.16*smoothstep(.2,.5,length(p.xy-vec2(0,.25))),.08); if(m<2.5)return vec2(.78+.2*fbm(p.xy*20.),.06); return vec2(.28,.10);}`],
 camescope: [5.2, .62, .20, .8, `
 vec2 map(vec3 p){ p.x+=.10; vec2 r=vec2(9,0); r=U(r,bx(p-vec3(.10,0,0),vec3(.82,.42,.30),.09),1.); r=U(r,bx(p-vec3(.30,.05,.31),vec3(.46,.28,.05),.03),2.); r=U(r,abs(bx(p-vec3(.30,.05,.345),vec3(.36,.19,.03),.01))-.004,3.);
  r=U(r,cyx(p-vec3(-.88,.04,.0),.30,.26,.03),3.); r=U(r,cyx(p-vec3(-1.10,.04,.0),.335,.12,.02),1.); r=U(r,max(cyx(p-vec3(-1.20,.04,.0),.27,.08,.01),-(length(p-vec3(-1.62,.04,0))-.42)),4.);
  r=U(r,bx(p-vec3(.62,.50,.0),vec3(.42,.12,.13),.05),1.); r=U(r,cyx(p-vec3(1.10,.50,0),.15,.12,.03),3.); r=U(r,bx(p-vec3(-.30,.52,0),vec3(.34,.055,.05),.03),3.); r=U(r,cap(p,vec3(-.58,.40,0),vec3(-.58,.52,0),.045),3.);
  r=U(r,cyx(p-vec3(-.70,.58,.0),.075,.20,.03),3.); r=U(r,bx(p-vec3(.86,-.08,0),vec3(.16,.30,.22),.04),3.); r=U(r,bx(p-vec3(.0,-.05,.40),vec3(.60,.12,.03),.02),3.);
  for(int i=0;i<4;i++)r=U(r,cyz(p-vec3(.06+.17*float(i),-.30,.31),.045,.03,.01),4.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.34+.05*noise(p.xy*70.),.35); if(m<2.5){vec2 q=p.xy-vec2(.20,.05);float l=step(abs(q.y+.0),.055)*step(abs(q.x),.30);return vec2(mix(.62,.05,step(abs(q.x-.0),.30)*step(abs(q.y),.14)*step(.4,fract(q.x*7.+.2))*step(.02,abs(q.y))),.2);} if(m<3.5)return vec2(.045,.22); return vec2(.02,1.);}`],
 cassette: [4.5, -.42, .30, .8, `
 vec2 map(vec3 p){ p.xy=rot(-.16)*p.xy; vec2 r=vec2(9,0); float b=bx(p,vec3(1.10,.70,.11),.05); for(float s=-1.;s<2.;s+=2.)b=max(b,-cyz(p-vec3(s*.44,.06,0),.155,.3,.0)); r=U(r,b,1.); r=U(r,bx(p-vec3(0,-.52,.06),vec3(.72,.17,.10),.02),1.);
  for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*.44,.06,0);float a=atan(q.y,q.x);r=U(r,max(abs(length(q.xy)-.135)-.018,abs(q.z)-.09),2.);float k=PI/3.,g=mod(a+k*.5,k)-k*.5;vec2 z=length(q.xy)*vec2(cos(g),sin(g));r=U(r,bx(vec3(z-vec2(.10,0),q.z),vec3(.035,.015,.09),.004),2.);}
  for(float s=-1.;s<2.;s+=2.)for(float t=-1.;t<2.;t+=2.)r=U(r,cyz(p-vec3(s*1.0,t*.60,.11),.04,.012,.004),3.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ p.xy=rot(-.16)*p.xy; if(m<1.5){ float v=.05; vec2 q=p.xy-vec2(0,.10); if(p.z>.09&&p.y>-.34){ float L=step(abs(q.x),.94)*step(abs(q.y),.42); v=mix(v,.90,L); v=mix(v,.10,L*step(abs(q.y-.30),.004)); v=mix(v,.10,L*step(abs(q.y-.20),.004)); v=mix(v,.30,L*step(q.y,-.24)); v=mix(v,.08,L*step(abs(q.y+.29),.012)); float w=step(abs(p.x),.66)*step(abs(p.y-.06),.20); v=mix(v,.05,w); v=mix(v,.55,step(abs(p.x),.20)*step(abs(p.y-.06),.11)); v=mix(v,.12,step(abs(p.x+.0),.20)*step(abs(p.y-.06),.11)*step(p.x+.35*0.,.03-pow(abs(p.y-.06)*3.,2.))); float hw=step(.52,noise(vec2(p.x*24.,p.y*9.)))*step(abs(q.y-.355),.035)*step(abs(q.x+.15),.62); v=mix(v,.05,L*hw);} return vec2(v,.28);} if(m<2.5)return vec2(.85,.2); return vec2(.3,.8);}`],
 tele: [5.4, .48, .14, .8, `
 vec2 map(vec3 p){ p.y+=.12; vec2 r=vec2(9,0); float b=bx(p,vec3(1.05,.80,.42),.08); b=max(b,-bx(p-vec3(-.22,.03,.46),vec3(.70,.60,.10),.10)); r=U(r,b,1.); r=U(r,bx(p-vec3(-.05,0,-.55),vec3(.75,.6,.35),.15),1.); r=U(r,max(length(p-vec3(-.22,.03,-2.70))-3.13,bx(p-vec3(-.22,.03,.3),vec3(.69,.59,.3),.10)),2.);
  for(int i=0;i<2;i++)r=U(r,cyz(p-vec3(.78,.48-.34*float(i),.44),.115,.06,.02),3.); for(int i=0;i<2;i++)r=U(r,bx(p-vec3(.78,.48-.34*float(i),.50),vec3(.018,.10,.03),.01),4.);
  r=U(r,cap(p,vec3(0,.8,-.1),vec3(-.75,1.65,-.2),.014),4.); r=U(r,cap(p,vec3(0,.8,-.1),vec3(.62,1.70,-.2),.014),4.); r=U(r,el(p-vec3(0,.82,-.1),vec3(.20,.10,.14)),3.); r=U(r,cap(p,vec3(-.7,-.75,.1),vec3(-.88,-1.12,.2),.035),3.); r=U(r,cap(p,vec3(.7,-.75,.1),vec3(.88,-1.12,.2),.035),3.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5){ float v=.42+.24*fbm(vec2(p.y*22.,p.x*2.)); if(p.x>.58&&p.z>.38)v=mix(.10,.75,step(.5,fract(p.y*22.))*step(p.y,-.20)); return vec2(v,.15);} if(m<2.5){vec2 q=p.xy-vec2(-.22,-.09);float s=.5+.5*sin(p.y*150.);float k=floor((q.x+.7)/.2);return vec2(mix(.15+.12*k,h21(floor(p.xy*70.)),.45)*s*1.6,.55);} if(m<3.5)return vec2(.06,.4); return vec2(.5,.9);}`],
 livres: [5.3, .52, .30, .8, `
 vec2 map(vec3 p){ vec2 r=vec2(9,0); float y=-.92; for(int i=0;i<6;i++){float f=float(i),h=.12+.055*fract(f*.618+.2),w=.92-.09*fract(f*.37+.1)-.02*f; vec3 q=p-vec3(.10*sin(f*2.3),y+h,0); q.xz=rot(.22*sin(f*4.1+1.))*q.xz; float c=bx(q,vec3(w,h,.62),.03); float in_=bx(q-vec3(.05,0,.05),vec3(w,h-.032,.62),.0); r=U(r,max(c,-in_),1.+f); r=U(r,bx(q-vec3(.0,0,.0),vec3(w-.05,h-.03,.58),.0),10.); y+=h*2.+.004;} return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m>9.)return vec2(.80-.35*step(.5,fract(p.y*70.)),.02); float k=fract(m*.618); float v=mix(.05,.80,step(.45,k)); if(abs(n.y)<.5&&step(.40,fract(p.x*4.+k))*step(.35,noise(vec2(p.x*22.,m*7.)))>.5&&abs(p.x)<.6)v=1.-v; return vec2(v,.18);}`],
 casque: [5.0, .55, .10, .8, `
 vec2 map(vec3 p){ p.y-=.05; vec2 r=vec2(9,0); vec3 q=p; float a=abs(length(q.xy)-1.0); float bd=max(bx(vec3(length(q.xy)-1.0,q.z,0.),vec3(.045,.13,1.),.03),-q.y-.05); r=U(r,bd,1.); r=U(r,max(bx(vec3(length(q.xy)-.93,q.z,0.),vec3(.04,.11,1.),.03),-q.y+.35),2.);
  for(float s=-1.;s<2.;s+=2.){vec3 c=p-vec3(s*1.0,-.30,0); c.xy=rot(-s*.12)*c.xy; r=U(r,cap(p,vec3(s*1.02,.0,0),vec3(s*1.05,-.28,0),.045),3.); r=U(r,cyx(c-vec3(s*.06,0,0),.40,.10,.05),1.); r=U(r,cyx(c-vec3(s*.17,0,0),.27,.03,.02),3.); float t=length(vec2(length(c.zy)-.29,c.x+s*.10))-.125; r=U(r,t+.006*sin(atan(c.y,c.z)*40.),2.); r=U(r,cyx(c+vec3(s*.06,0,0),.22,.05,.01),4.);}
  for(int i=0;i<26;i++){float f=float(i)/25.;vec3 c=vec3(-1.05-.28*sin(f*3.),-.72-f*.85,.25*sin(f*5.));r=U(r,length(p-c)-.038,2.);} return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.62,.45); if(m<2.5)return vec2(.045,.12); if(m<3.5)return vec2(.28,1.); return vec2(.12+.3*step(.5,fract(p.y*26.))*step(.5,fract(p.z*26.)),.1);}`],
 poste: [5.5, .42, .14, .8, `
 vec2 map(vec3 p){ p.y+=.12; vec2 r=vec2(9,0); r=U(r,bx(p,vec3(1.35,.68,.30),.06),1.); for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*.86,-.14,.30);r=U(r,tor(q,.43,.040),2.);r=U(r,max(cyz(q,.41,.03,.0),-(length(q-vec3(0,0,.55))-.62)),3.);r=U(r,length(q-vec3(0,0,-.06))-.14,2.);r=U(r,cap(p,vec3(s*1.05,.6,0),vec3(s*1.05,.95,0),.05),2.);}
  r=U(r,cap(p,vec3(-1.05,.97,0),vec3(1.05,.97,0),.065),4.); r=U(r,bx(p-vec3(0,-.20,.31),vec3(.36,.25,.04),.02),4.); r=U(r,abs(bx(p-vec3(0,-.20,.35),vec3(.36,.25,.02),.02))-.006,2.); for(int i=0;i<6;i++)r=U(r,bx(p-vec3(-.30+.12*float(i),.13,.31),vec3(.048,.045,.05),.01),2.); r=U(r,bx(p-vec3(0,.46,.30),vec3(1.12,.11,.02),.01),4.); for(int i=0;i<3;i++)r=U(r,cyz(p-vec3(-.30+.30*float(i),.29,.32),.055,.05,.01),2.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.40,.35); if(m<2.5)return vec2(.35,1.); if(m<3.5){vec2 q=mod(p.xy,.045)-.0225;return vec2(.12*step(.012,length(q)),.1);} float v=.04; if(p.y+.12>.3+.12*0.&&p.y>.2)v=mix(.75,.05,step(.86,fract(p.x*14.))+step(abs(p.y-.36),.006)); else for(float s=-1.;s<2.;s+=2.){float d=length(p.xy-vec2(s*.15,-.30));v=mix(v,.8,smoothstep(.085,.08,d)*smoothstep(.045,.05,d));} return vec2(v,.35);}`],
 masque: [5.0, -.38, .05, .7, `
 vec2 map(vec3 p){ vec2 r=vec2(9,0); p.y-=.10; float h=el(p-vec3(0,.10,-.10),vec3(.86,1.02,.80)); h=sm(h,el(p-vec3(0,-.55,.25),vec3(.50,.46,.50)),.35); h=max(h,-(p.z+.55)); r=U(r,h+.010*sin(p.y*30.)*smoothstep(.4,.9,p.y),1.);
  for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*.40,.22,.60);q.xz=rot(-s*.42)*q.xz;r=U(r,tor(q,.30,.055),2.);r=U(r,max(length(q-vec3(0,0,-.34))-.46,-q.z-.02),3.);for(int i=0;i<8;i++){float a=float(i)*PI/4.;r=U(r,length(q-vec3(cos(a)*.30,sin(a)*.30,.05))-.022,2.);}
   vec3 f=p-vec3(s*.52,-.66,.52);f.xz=rot(-s*.75)*f.xz;f.yz=rot(.25)*f.yz;r=U(r,cyz(f,.29,.17,.03),2.);r=U(r,cyz(f-vec3(0,0,.17),.24,.05,.01),4.);r=U(r,cyz(f+vec3(0,0,.20),.17,.12,.02),1.);r=U(r,cap(p,vec3(s*.70,.30,.10),vec3(s*.86,.48,-.5),.045),4.);}
  vec3 v=p-vec3(0,-.58,.78);r=U(r,cyz(v,.17,.08,.02),2.);r=U(r,cyz(v-vec3(0,0,.07),.12,.03,.01),4.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.17+.18*fbm(p.xy*7.),.32); if(m<2.5)return vec2(.42,.80); if(m<3.5)return vec2(.02,1.15); vec2 q=mod(p.xy,.06)-.03;return vec2(.10+.0*q.x+.35*step(length(q),.014),.2);}`],
 marqueur: [4.8, .35, .15, .8, `
 vec2 map(vec3 p){ p.xy=rot(.85)*p.xy; vec2 r=vec2(9,0); r=U(r,cyx(p-vec3(.25,0,0),.24,.85,.04),1.); r=U(r,cyx(p-vec3(1.14,0,0),.21,.06,.03),2.); float c=length(p.yz)-mix(.10,.22,clamp((p.x+1.0)/.42,0.,1.)); r=U(r,max(max(c,p.x+.58),-p.x-1.02)*.8,2.); vec3 q=p-vec3(-1.13,0,0); r=U(r,max(bx(q,vec3(.16,.085,.075),.01),dot(q,normalize(vec3(-1.,-.9,0)))-.09),3.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ p.xy=rot(.85)*p.xy; if(m<1.5){float v=.80; float a=atan(p.y,p.z); v=mix(v,.05,step(abs(p.x-.62),.24)); v=mix(v,.05,step(abs(p.x+.40),.03)); v=mix(v,.05,step(abs(p.x-.05),.24)*step(.5,noise(vec2(p.x*22.,a*5.)))*step(abs(a-.4),.55)); return vec2(v,.38);} if(m<2.5)return vec2(.05,.35); return vec2(.10+.1*noise(p.xy*60.),.05);}`],
 heaume: [5.0, .72, .06, .75, `
 vec2 map(vec3 p){ p.y-=.10; vec2 r=vec2(9,0); float s=el(p-vec3(-.05,.06,0),vec3(1.06,.98,.80)); s=sm(s,el(p-vec3(-.25,-.45,0),vec3(.72,.55,.70)),.3); float in_=s+.07; float cut=bx(p-vec3(1.05,-.52,0),vec3(.72,.56,1.2),.18); s=max(max(s,-in_),-cut); s=max(s,-p.y-.86); r=U(r,s,1.); r=U(r,max(in_+.01,-(in_+.10)),3.).x<r.x&&false?r:r;
  for(float k=-1.;k<2.;k+=2.){r=U(r,cyz(p-vec3(-.12,-.30,k*.76),.075,.06,.02),3.);
   vec3 a=vec3(.36,-.18,k*.74),b=vec3(1.18,-.28,k*.30),c=vec3(.18,-.72,k*.66),d=vec3(1.20,-.62,k*.28),e=vec3(1.06,-.92,k*.24); r=U(r,min(cap(p,a,b,.036),cap(p,c,d,.036)),2.); r=U(r,min(cap(p,b,d,.036),cap(p,d,e,.036)),2.); r=U(r,cap(p,vec3(.70,-.22,k*.55),vec3(.66,-.67,k*.50),.034),2.); r=U(r,cap(p,c,e,.034),2.);}
  r=U(r,cap(p,vec3(1.18,-.28,-.3),vec3(1.18,-.28,.3),.036),2.); r=U(r,cap(p,vec3(1.20,-.62,-.28),vec3(1.20,-.62,.28),.036),2.); r=U(r,cap(p,vec3(1.06,-.92,-.24),vec3(1.06,-.92,.24),.036),2.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5){ float v=.10; if(p.z>0.||true){ float st=abs(p.z); v=mix(v,.80,step(st,.055)); v=mix(v,.80,step(abs(st-.13),.018)); vec2 q=p.xy-vec2(-.18,.34); for(int i=0;i<4;i++){float f=float(i);vec2 w=q-vec2(-.05-.10*f,-.13*f);float d=abs(w.y-.10*w.x+.05*sin(w.x*3.))-.038*(1.-smoothstep(.0,.65-.08*f,abs(w.x)));v=mix(v,.88,smoothstep(.004,-.004,max(d,abs(w.x)-.60+.08*f))*step(.3,st));} } return vec2(v,.65);} if(m<2.5)return vec2(.62,.8); return vec2(.3,.8);}`],
 ballon: [4.6, .35, .15, .7, `
 vec2 map(vec3 p){ p.xy=rot(-.5)*p.xy; vec2 r=vec2(9,0); float a=length(p.yz),R0=.66*pow(max(1.-pow(abs(p.x)/1.22,2.),0.),.78); r=U(r,(a-R0)*.62+.004*noise(vec2(p.x*60.,atan(p.y,p.z)*40.)),1.); vec3 q=p; q.yz=rot(-.62)*q.yz; float Z=.66*pow(max(1.-pow(abs(q.x)/1.22,2.),0.),.78); r=U(r,bx(q-vec3(0,Z,0),vec3(.36,.022,.022),.01),2.); for(int i=0;i<7;i++)r=U(r,bx(q-vec3(-.30+.10*float(i),Z+.004,0),vec3(.018,.024,.12),.01),2.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ p.xy=rot(-.5)*p.xy; if(m>1.5)return vec2(.95,.1); float v=.26+.10*noise(p.xy*90.)+.10*fbm(p.xy*5.); v=mix(v,.92,step(abs(abs(p.x)-.80),.045)); vec3 q=p; q.yz=rot(-.62)*q.yz; float a=atan(q.z,q.y); v*=1.-.8*smoothstep(.02,.008,abs(sin(a*2.)*.5*length(q.yz))); return vec2(v,.22);}`],
 chaises: [6.0, .52, .24, .8, `
 float ch(vec3 p){ float d=bx(p-vec3(0,0,0),vec3(.42,.032,.40),.03); d=min(d,bx(p-vec3(0,.72,-.42),vec3(.42,.20,.025),.03)); for(float s=-1.;s<2.;s+=2.){d=min(d,cap(p,vec3(s*.44,.95,-.46),vec3(s*.44,-.95,.42),.030));d=min(d,cap(p,vec3(s*.40,.02,.36),vec3(s*.40,-.95,-.44),.030));} d=min(d,cap(p,vec3(-.44,-.66,.28),vec3(.44,-.66,.28),.022)); d=min(d,cap(p,vec3(-.40,-.66,-.24),vec3(.40,-.66,-.24),.022)); return d;}
 vec2 map(vec3 p){ vec2 r=vec2(9,0); vec3 a=p-vec3(-.62,.0,.35); a.xz=rot(-.35)*a.xz; r=U(r,ch(a),1.); vec3 b=p-vec3(.62,.05,-.25); b.xz=rot(.42)*b.xz; r=U(r,ch(b),2.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ return m<1.5?vec2(.66,.30):vec2(.09,.45);}`],
 megaphone: [5.0, .62, .10, .7, `
 vec2 map(vec3 p){ p.xy=rot(-.22)*p.xy; vec2 r=vec2(9,0); float R0=.17+.66*pow(clamp((-p.x+.35)/1.55,0.,1.),1.9); float c=abs(length(p.yz)-R0)-.022; r=U(r,max(max(c,p.x-.45),-p.x-1.18)*.72,1.); vec3 q=p-vec3(-1.18,0,0); r=U(r,length(vec2(length(q.yz)-.815,q.x))-.050,2.); r=U(r,cyx(p-vec3(.72,0,0),.25,.30,.05),2.); r=U(r,cyx(p-vec3(1.05,0,0),.19,.06,.02),1.); r=U(r,cap(p,vec3(.55,-.2,0),vec3(.66,-.85,0),.085),2.); r=U(r,cap(p,vec3(.82,-.2,0),vec3(.72,-.80,0),.030),2.); r=U(r,length(vec2(length(p.yz)-.10,p.x+.55))-.05,2.); r=U(r,cyx(p-vec3(-.35,0,0),.11,.35,.03),2.);return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5)return vec2(.82,.22); return vec2(.07,.35);}`],
 voiture: [5.0, .66, .30, .75, `
 vec2 map(vec3 p){ p.y+=.05; vec2 r=vec2(9,0); float b=bx(p-vec3(0,-.10,0),vec3(1.18,.20,.50),.12); float c=bx(p-vec3(-.12,.24,0),vec3(.62,.26,.42),.14); vec3 k=p-vec3(-.12,.24,0); c=max(c,dot(k,normalize(vec3(.75,.66,0)))-.50); c=max(c,dot(k,normalize(vec3(-.62,.78,0)))-.47); float s=sm(b,c,.10); for(float i=-1.;i<2.;i+=2.)s=max(s,-cyz(p-vec3(i*.70,-.28,0),.27,1.,.02)); r=U(r,s,1.);
  for(float i=-1.;i<2.;i+=2.)for(float j=-1.;j<2.;j+=2.){vec3 q=p-vec3(i*.70,-.28,j*.44);r=U(r,cyz(q,.225,.085,.03),2.);r=U(r,cyz(q-vec3(0,0,j*.075),.13,.02,.01),3.);} r=U(r,bx(p-vec3(-1.08,.24,0),vec3(.13,.02,.48),.01),1.); for(float j=-1.;j<2.;j+=2.){r=U(r,bx(p-vec3(-1.05,.16,j*.34),vec3(.06,.08,.02),.01),1.);r=U(r,el(p-vec3(1.16,-.05,j*.34),vec3(.05,.07,.10)),3.);} r=U(r,bx(p-vec3(1.18,-.22,0),vec3(.05,.05,.50),.03),3.); return r;}
 vec2 mat(vec3 p,vec3 n,float m){ if(m<1.5){ vec3 k=p-vec3(-.12,.19,0); float v=.72; float w=step(.06,k.y)*step(k.y,.235); if(abs(n.z)>.6&&w>.5&&abs(k.x)<.46-.5*max(k.y-.05,0.)&&abs(k.x+.02)>.03)v=.03; if(abs(n.z)<.7&&n.y<.93&&k.y>.05&&k.y<.24&&abs(p.z)<.36)v=.03; if(v>.5&&p.y<-.02&&p.y>-.10)v=.06; if(v>.5&&abs(p.z)<.10)v=.06; return vec2(v,v<.05?1.:.40);} if(m<2.5)return vec2(.035,.10); return vec2(.5,1.);}`],
}
const { chromium } = require('playwright'), fs = require('fs'), N = +process.argv[2] || 900, want = process.argv.slice(3)
;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage()
  p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)))
  for (const [k, [cam, yaw, pit, st, src]] of Object.entries(S)) {
    if (want.length && !want.includes(k)) continue
    const f = PRE + `#define CAM ${cam.toFixed(2)}\n#define YAW ${yaw.toFixed(3)}\n#define PIT ${pit.toFixed(3)}\n#define STEP ${st.toFixed(2)}\n` + src + POST
    const d = await p.evaluate(([f, N]) => {
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true }), s = (t, x) => { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); return h }
      const P = g.createProgram(); g.attachShader(P, s(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(v*4.-1.,0,1);}')); g.attachShader(P, s(g.FRAGMENT_SHADER, f)); g.linkProgram(P); g.useProgram(P); g.viewport(0, 0, N, N); g.uniform2f(g.getUniformLocation(P, 'R'), N, N); g.uniform2f(g.getUniformLocation(P, 'J'), 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); return c.toDataURL('image/png').split(',')[1]
    }, [f, N])
    fs.writeFileSync(`${__dirname}/${k}.png`, Buffer.from(d, 'base64'))
  }
  await b.close()
})()
